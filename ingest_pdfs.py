"""
Haryana Roadways — PDF to PostgreSQL Ingestion Script
======================================================
Handles all 23 PDFs in Data-Pdfs folder.
- Detects Format A (Sr.No. / Bus Stand / Route) vs Format B (Depot / From / To)
- Fixes header-bleeding across page breaks
- Normalizes time strings, operator names, service days
- Forward-fills empty Depot values
- Idempotent: uses MD5 row_hash with ON CONFLICT DO NOTHING
- Stages first, promotes to production after validation
"""

import os
import re
import hashlib
import logging
import pdfplumber
import pandas as pd
from sqlalchemy import create_engine, text
from datetime import datetime

# ─────────────────────────────────────────────
# CONFIG — edit these
# ─────────────────────────────────────────────
DB_URL   = "postgresql://postgres:password@localhost:5432/hr_db"
PDF_DIR  = r"g:\Desktop\HR\Data-Pdfs"
LOG_FILE = r"g:\Desktop\HR\ingest_log.txt"

# ─────────────────────────────────────────────
# LOGGING
# ─────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler(LOG_FILE, encoding="utf-8"),
        logging.StreamHandler()
    ]
)
log = logging.getLogger(__name__)

# ─────────────────────────────────────────────
# CANONICAL COLUMN SETS
# ─────────────────────────────────────────────
FORMAT_A_HEADERS = ["sr_no", "bus_stand_name", "route_name", "from_stop", "via", "to_stop",
                    "departure_raw", "service_type", "operator", "service_days"]

FORMAT_B_HEADERS = ["depot", "from_stop", "to_stop", "via",
                    "departure_raw", "service_type", "operator", "service_days"]

# Format C: 11-col ISBT timetable — Sr.No | Stand | Route | From | Via | To | Time | Depot | Service | Operator | Days
FORMAT_C_HEADERS = ["sr_no", "bus_stand_name", "route_name", "from_stop", "via", "to_stop",
                    "departure_raw", "depot", "service_type", "operator", "service_days"]

# Format D: 9-col depotless — Sr.No | from | to | via | time | service | operator | days
FORMAT_D_HEADERS = ["sr_no", "from_stop", "to_stop", "via",
                    "departure_raw", "service_type", "operator", "service_days"]

def detect_format(raw_headers: list) -> str:
    """Detect schema format based on column count and first column content."""
    first = str(raw_headers[0]).strip().lower().replace(".", "").replace("\n", "").replace(" ", "_")
    col_count = len(raw_headers)
    has_sr = "sr_no" in first or first in ("srno", "no", "sr")
    if has_sr:
        if col_count >= 11:
            return "C"   # ISBT 11-col with Depot mid-table
        elif col_count <= 9:
            return "D"   # 9-col depotless
        else:
            return "A"   # standard 10-col
    return "B"           # Depot-centric 8-col

def first_cell_is_data(headers: list) -> bool:
    """Return True if headers[0] looks like a data row (numeric = page-bleed)."""
    return bool(re.match(r"^\d+$", str(headers[0]).strip()))

HEADER_MAP_COMMON = {
    "sr.no.": "sr_no", "sr.\nno.": "sr_no", "sr no": "sr_no", "sr.\nno": "sr_no",
    "bus stand name": "bus_stand_name", "bus stand\nname": "bus_stand_name",
    "bus\nstand\nname": "bus_stand_name",
    "route name": "route_name",
    "from": "from_stop",
    "to": "to_stop",
    "via": "via",
    "depot": "depot",
    "departure\ntime": "departure_raw", "departure time": "departure_raw",
    "departur\ne time": "departure_raw",
    "type of\nservice": "service_type", "type of service": "service_type",
    "operat\nor": "operator", "operator": "operator",
    "service\ndays": "service_days", "service days": "service_days",
    "service\ndays": "service_days",
}

def normalize_headers(raw: list) -> list:
    result = []
    for h in raw:
        key = str(h).strip().lower() if h else ""
        result.append(HEADER_MAP_COMMON.get(key, key.replace(" ", "_").replace("\n", "_")))
    return result

def normalize_headers_a(raw): return normalize_headers(raw)
def normalize_headers_b(raw): return normalize_headers(raw)

# ─────────────────────────────────────────────
# CLEANING FUNCTIONS
# ─────────────────────────────────────────────
def clean_time(raw: str) -> str | None:
    """Strip parentheticals and normalize to HH:MM.
    Handles: '03:45', '00:05 (Volvo)', '5-40', '8.20', 'H.V.A.C.'
    """
    if not raw or pd.isna(raw):
        return None
    s = str(raw).strip()
    # Remove parenthetical suffixes like (Volvo), (HVAC)
    s = re.sub(r"\s*\(.*?\)", "", s).strip()
    # Normalize separators: dash or dot between hour and minute → colon
    # e.g. '5-40' → '5:40', '8.20' → '8:20'
    s = re.sub(r"^(\d{1,2})[\-\.](\d{2})$", r"\1:\2", s)
    # Now strip everything except digits and colon
    cleaned = re.sub(r"[^0-9:]", "", s)
    if not cleaned or ":" not in cleaned:
        return None
    parts = cleaned.split(":")
    try:
        h, m = int(parts[0]), int(parts[1])
        if 0 <= h <= 23 and 0 <= m <= 59:
            return f"{h:02d}:{m:02d}"
    except Exception:
        pass
    return None

def normalize_operator(val: str) -> str:
    if not val or pd.isna(val):
        return None
    return str(val).strip().upper()

def normalize_service_days(val: str) -> str:
    if not val or pd.isna(val):
        return None
    v = str(val).strip()
    return "All Days" if v.lower() in ("everyday", "all days", "alldays") else v

def row_hash(row: dict) -> str:
    """MD5 hash of the meaningful data fields — used for dedup."""
    key_fields = ["from_stop", "to_stop", "via", "departure_raw", "service_type",
                  "operator", "service_days", "source_file", "depot", "route_name"]
    s = "|".join(str(row.get(f, "") or "") for f in key_fields)
    return hashlib.md5(s.encode("utf-8")).hexdigest()

# ─────────────────────────────────────────────
# CORE EXTRACTION
# ─────────────────────────────────────────────
def extract_pdf(pdf_path: str) -> pd.DataFrame:
    fname = os.path.basename(pdf_path)
    all_rows = []

    with pdfplumber.open(pdf_path) as pdf:
        for page_num, page in enumerate(pdf.pages, 1):
            tables = page.extract_tables()
            for table in tables:
                if not table or len(table) < 2:
                    continue

                raw_headers = table[0]
                data_rows   = table[1:]

                # ── Skip title/section-header rows within the table ──────────────
                # Some PDFs embed title rows (e.g. 'Inter State Route Online...') as
                # row[0]/row[1] inside the table before the real column header row.
                # Detect: a row where only [0] is non-null and it looks like free text.
                def is_title_row(r):
                    non_null = [c for c in r if c and str(c).strip()]
                    if len(non_null) == 1 and len(str(non_null[0])) > 20:
                        return True
                    return False

                # Advance past any leading title rows to find the real header
                while data_rows and is_title_row(raw_headers):
                    raw_headers = data_rows[0]
                    data_rows   = data_rows[1:]

                if not data_rows:
                    continue

                # Also skip title rows mixed into data_rows
                # (e.g. 'BOOTH NO. 01 KATRA HARIDWAR...' separator lines)
                cleaned_data_rows = []
                for r in data_rows:
                    non_null = [c for c in r if c and str(c).strip()]
                    # Skip if only first cell has content and it's long free text
                    if len(non_null) == 1 and len(str(non_null[0])) > 15:
                        log.debug(f"Skipping section-header row: {r[0]}")
                        continue
                    cleaned_data_rows.append(r)
                data_rows = cleaned_data_rows

                fmt = detect_format(raw_headers)

                # ── Fix header bleeding ──────────────────────────────────────────
                # If first header cell is numeric, this is a data row misread as header
                if first_cell_is_data(raw_headers):
                    data_rows = [raw_headers] + data_rows
                    col_count = len(raw_headers)
                    if col_count >= 11:
                        fmt = "C"
                        raw_headers = FORMAT_C_HEADERS
                    elif col_count <= 9 and col_count > 4:
                        fmt = "D"
                        raw_headers = FORMAT_D_HEADERS
                    elif col_count >= 10:
                        fmt = "A"
                        raw_headers = FORMAT_A_HEADERS
                    else:
                        fmt = "B"
                        raw_headers = FORMAT_B_HEADERS

                # ── Normalize header names ───────────────────────────────────────
                norm_headers = normalize_headers(raw_headers)

                for row in data_rows:
                    if not row:
                        continue
                    # Pad/trim row to match header length
                    row = list(row) + [None] * max(0, len(norm_headers) - len(row))
                    row = row[:len(norm_headers)]
                    record = dict(zip(norm_headers, row))

                    # Skip completely blank rows
                    vals = [v for v in record.values() if v and str(v).strip()]
                    if not vals:
                        continue

                    record["source_file"] = fname
                    record["source_page"] = page_num
                    record["format"]      = fmt
                    all_rows.append(record)

    if not all_rows:
        log.warning(f"No rows extracted from {fname}")
        return pd.DataFrame()

    df = pd.DataFrame(all_rows)

    # ── Forward-fill depot within a file ────────────────────────
    if "depot" in df.columns:
        df["depot"] = df["depot"].replace("", None)
        df["depot"] = df["depot"].ffill()

    # ── Ensure all unified columns exist ────────────────────────
    for col in ["sr_no", "bus_stand_name", "route_name", "depot",
                "from_stop", "to_stop", "via", "departure_raw",
                "service_type", "operator", "service_days"]:
        if col not in df.columns:
            df[col] = None

    # ── Clean values ─────────────────────────────────────────────
    df["departure_time"] = df["departure_raw"].apply(clean_time)
    df["operator"]       = df["operator"].apply(normalize_operator)
    df["service_days"]   = df["service_days"].apply(normalize_service_days)

    # ── Normalize text ───────────────────────────────────────────
    for col in ["from_stop", "to_stop", "via", "depot", "route_name", "bus_stand_name"]:
        df[col] = df[col].apply(lambda x: str(x).strip() if x and not pd.isna(x) else None)

    # ── Row hash for dedup ───────────────────────────────────────
    df["row_hash"] = df.apply(lambda r: row_hash(r.to_dict()), axis=1)

    # ── Validation flag ──────────────────────────────────────────
    df["is_valid"] = df["from_stop"].notna() & df["to_stop"].notna()
    df["validation_note"] = df.apply(
        lambda r: "Missing from_stop or to_stop" if not r["is_valid"] else None, axis=1
    )

    log.info(f"{fname}: {len(df)} rows extracted, {df['is_valid'].sum()} valid")
    return df

# ─────────────────────────────────────────────
# DATABASE SETUP
# ─────────────────────────────────────────────
CREATE_STAGING = """
CREATE TABLE IF NOT EXISTS staging_bus_schedules (
    id              SERIAL PRIMARY KEY,
    source_file     TEXT NOT NULL,
    source_page     INTEGER,
    sr_no           TEXT,
    bus_stand_name  TEXT,
    route_name      TEXT,
    depot           TEXT,
    from_stop       TEXT,
    to_stop         TEXT,
    via             TEXT,
    departure_raw   TEXT,
    departure_time  TIME,
    service_type    TEXT,
    operator        TEXT,
    service_days    TEXT,
    row_hash        TEXT UNIQUE,
    is_valid        BOOLEAN DEFAULT TRUE,
    validation_note TEXT,
    loaded_at       TIMESTAMPTZ DEFAULT NOW()
);
"""

CREATE_PRODUCTION = """
CREATE TABLE IF NOT EXISTS bus_schedules (
    id              SERIAL PRIMARY KEY,
    depot           TEXT,
    from_stop       TEXT NOT NULL,
    to_stop         TEXT NOT NULL,
    via             TEXT,
    departure_time  TIME,
    service_type    TEXT,
    operator        TEXT,
    service_days    TEXT,
    route_name      TEXT,
    bus_stand_name  TEXT,
    source_file     TEXT,
    row_hash        TEXT UNIQUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
"""

STAGING_COLS = [
    "source_file", "source_page", "sr_no", "bus_stand_name", "route_name",
    "depot", "from_stop", "to_stop", "via", "departure_raw", "departure_time",
    "service_type", "operator", "service_days", "row_hash", "is_valid", "validation_note"
]

def load_to_staging(df: pd.DataFrame, engine):
    cols = [c for c in STAGING_COLS if c in df.columns]
    chunk = df[cols].copy()

    # Convert departure_time to string for SQLAlchemy (handles TIME type)
    if "departure_time" in chunk.columns:
        chunk["departure_time"] = chunk["departure_time"].where(chunk["departure_time"].notna(), other=None)

    # Insert row by row to use ON CONFLICT per row (or use temp table strategy)
    inserted = 0
    skipped  = 0
    with engine.begin() as conn:
        for _, row in chunk.iterrows():
            d = {k: (None if pd.isna(v) else v) for k, v in row.items()}
            try:
                conn.execute(text(f"""
                    INSERT INTO staging_bus_schedules ({", ".join(d.keys())})
                    VALUES ({", ".join(":" + k for k in d.keys())})
                    ON CONFLICT (row_hash) DO NOTHING
                """), d)
                inserted += 1
            except Exception as e:
                log.error(f"Row insert error: {e} | row: {d}")
                skipped += 1

    log.info(f"Staging: {inserted} inserted, {skipped} skipped/errors")

def promote_to_production(engine):
    with engine.begin() as conn:
        result = conn.execute(text("""
            INSERT INTO bus_schedules
                (depot, from_stop, to_stop, via, departure_time, service_type,
                 operator, service_days, route_name, bus_stand_name, source_file, row_hash)
            SELECT
                depot, from_stop, to_stop, via, departure_time, service_type,
                operator, service_days, route_name, bus_stand_name, source_file, row_hash
            FROM staging_bus_schedules
            WHERE is_valid = TRUE
            ON CONFLICT (row_hash) DO NOTHING
        """))
        log.info(f"Production promotion complete")

def validate_staging(engine) -> bool:
    with engine.connect() as conn:
        total   = conn.execute(text("SELECT COUNT(*) FROM staging_bus_schedules")).scalar()
        valid   = conn.execute(text("SELECT COUNT(*) FROM staging_bus_schedules WHERE is_valid = TRUE")).scalar()
        invalid = conn.execute(text("SELECT COUNT(*) FROM staging_bus_schedules WHERE is_valid = FALSE")).scalar()
        log.info(f"Staging validation: {total} total | {valid} valid | {invalid} invalid")
        if invalid > 0:
            rows = conn.execute(text("""
                SELECT source_file, source_page, from_stop, to_stop, validation_note
                FROM staging_bus_schedules WHERE is_valid = FALSE LIMIT 20
            """)).fetchall()
            for r in rows:
                log.warning(f"  INVALID: {r}")
    return True  # Always promote valid rows; invalid remain in staging for review

# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────
def main():
    log.info("=" * 60)
    log.info(f"Starting PDF ingestion — {datetime.now()}")

    engine = create_engine(DB_URL)

    with engine.begin() as conn:
        conn.execute(text(CREATE_STAGING))
        conn.execute(text(CREATE_PRODUCTION))
    log.info("Tables created/verified")

    pdf_files = sorted([
        os.path.join(PDF_DIR, f)
        for f in os.listdir(PDF_DIR)
        if f.endswith(".pdf")
    ])
    log.info(f"Found {len(pdf_files)} PDFs")

    all_dfs = []
    for pdf_path in pdf_files:
        log.info(f"Processing: {os.path.basename(pdf_path)}")
        try:
            df = extract_pdf(pdf_path)
            if not df.empty:
                all_dfs.append(df)
                load_to_staging(df, engine)
        except Exception as e:
            log.error(f"FAILED {os.path.basename(pdf_path)}: {e}", exc_info=True)

    log.info(f"All PDFs processed. Running validation...")
    validate_staging(engine)

    log.info("Promoting to production...")
    promote_to_production(engine)

    log.info("✅ Done! Check bus_schedules table.")

if __name__ == "__main__":
    main()
