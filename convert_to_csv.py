"""
Haryana Roadways Timetable - Text to CSV Converter
Parses "Pasted text.txt" and writes structured records to "timetable.csv"
"""

import csv
import re
import os

INPUT_FILE  = os.path.join(os.path.dirname(__file__), "Pasted text.txt")
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "timetable.csv")

FIELDNAMES = [
    "Bus_Stand",
    "Route_Name",
    "From",
    "Via",
    "To",
    "Departure_Time",
    "Operator",
    "Type_of_Service",
    "Service_Days",
]

# Time pattern  e.g. 05:00  or  09:l5 (OCR artefact → keep as-is)
TIME_RE = re.compile(r"\b\d{2}:[0-9l]{2}\b")

# Known operators (can appear alone on a token)
OPERATORS = {"HR", "PVT", "RJ", "RSRTC", "RSTC", "PRTC", "CTU", "UP"}

# Known service types
SERVICE_TYPES = {"Ordinary", "HVAC", "Express", "Volvo"}

# Prefixes that mark a bus-stand token inside a line
STAND_PREFIXES = ("Bus Stand,", "Bus stand")


def clean(s: str) -> str:
    """Strip extra whitespace."""
    return " ".join(s.split())


def is_header_or_blank(line: str) -> bool:
    stripped = line.strip()
    if not stripped:
        return True
    # The very first 7 lines are header meta-data
    header_keywords = {
        "Time Table",
        "Route Name",
        "Departure",
        "Time",
        "Operater",
        "Type of",
        "Service",
        "Days",
        "Bus Stand,",
    }
    for kw in header_keywords:
        if stripped.startswith(kw) and len(stripped) < 30:
            return True
    return False


def parse_record_line(line: str) -> dict | None:
    """
    Try to parse a single fully-concatenated record line.

    Expected token order (space-separated after the bus-stand prefix):
        <bus_stand>  <route_name>  <from>  <via>  <to>  <time>  [operator(s)]  <service_type>  <days>

    Many records have *two* operator tokens (e.g. "PVT RJ") before service type.
    """
    line = clean(line)

    # Must start with a bus-stand marker
    if not any(line.startswith(p) for p in STAND_PREFIXES):
        return None

    # Split into tokens
    tokens = line.split()

    # ---- Identify Bus Stand ----
    # "Bus Stand, Bhiwani"  →  tokens[0]="Bus"  [1]="Stand,"  [2]="Bhiwani"
    # "Bus stand Tosham"    →  tokens[0]="Bus"  [1]="stand"   [2]="Tosham"
    if tokens[1].lower().startswith("stand"):
        # Bus Stand, <city>  or  Bus stand <city>
        bus_stand = "Bus Stand, " + tokens[2]
        rest = tokens[3:]
    else:
        return None

    # ---- Find the departure time index ----
    time_idx = None
    for i, tok in enumerate(rest):
        if TIME_RE.fullmatch(tok):
            time_idx = i
            break
    if time_idx is None:
        return None

    # ---- Fields before the time ----
    before_time = rest[:time_idx]
    dep_time    = rest[time_idx]
    after_time  = rest[time_idx + 1:]

    # before_time should be:  route_name  from  via  to
    # The route_name may contain hyphens; "from", "via", "to" are single words.
    # Minimum 4 tokens: [route] [from] [via] [to]
    if len(before_time) < 4:
        return None

    # Last 3 before time → to, via, from (reversed)
    to_city   = before_time[-1]
    via_city  = before_time[-2]
    from_city = before_time[-3]
    route_name = " ".join(before_time[:-3])

    # ---- Fields after the time: operator(s), service type, days ----
    # Collect operators (may be 1 or 2 tokens), then service type, then days
    operators_found = []
    service_type    = ""
    service_days    = ""

    i = 0
    # Collect operator tokens
    while i < len(after_time):
        tok = after_time[i]
        if tok in OPERATORS:
            operators_found.append(tok)
            i += 1
        else:
            break
    # Next token → service type
    if i < len(after_time):
        service_type = after_time[i]
        i += 1
    # Remaining → service days
    service_days = " ".join(after_time[i:])

    operator = " ".join(operators_found) if operators_found else ""

    return {
        "Bus_Stand":       bus_stand,
        "Route_Name":      route_name,
        "From":            from_city,
        "Via":             via_city,
        "To":              to_city,
        "Departure_Time":  dep_time,
        "Operator":        operator,
        "Type_of_Service": service_type,
        "Service_Days":    service_days,
    }


def merge_multiline_records(raw_lines: list[str]) -> list[str]:
    """
    Some records are split across 3-4 lines (no Via/To on first line,
    time on second, operator/type/days on subsequent lines).
    Strategy: if a line starts with a bus-stand marker but does NOT contain
    a time pattern, buffer it and append the following lines until we get
    a complete record.
    """
    merged = []
    buffer = ""

    for raw in raw_lines:
        line = raw.strip()
        if not line:
            if buffer:
                merged.append(buffer)
                buffer = ""
            continue

        starts_with_stand = any(line.startswith(p) for p in STAND_PREFIXES)

        if starts_with_stand:
            if buffer:
                merged.append(buffer)
            buffer = line
        else:
            if buffer:
                buffer = buffer + " " + line
            # else: skip orphan lines (header / section titles)

    if buffer:
        merged.append(buffer)

    return merged


def main():
    print(f"Reading: {INPUT_FILE}")
    with open(INPUT_FILE, encoding="utf-8", errors="replace") as fh:
        raw_lines = fh.readlines()

    print(f"Total raw lines: {len(raw_lines)}")

    # Drop the first 7 header lines
    raw_lines = raw_lines[7:]

    merged_lines = merge_multiline_records(raw_lines)
    print(f"Merged into candidate records: {len(merged_lines)}")

    records = []
    skipped = 0
    for line in merged_lines:
        rec = parse_record_line(line)
        if rec:
            records.append(rec)
        else:
            skipped += 1
            # Uncomment to debug skipped lines:
            # print("  SKIP:", line[:120])

    print(f"Successfully parsed: {len(records)} records")
    print(f"Skipped (unrecognised): {skipped} lines")

    with open(OUTPUT_FILE, "w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.DictWriter(fh, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(records)

    print(f"\n✅ CSV saved to: {OUTPUT_FILE}")
    print(f"   Rows written: {len(records)}")


if __name__ == "__main__":
    main()
