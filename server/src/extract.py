import pypdf
import sys
import os

pdf_dir = r"g:\Desktop\HR\data pdf"
output_path = "extracted_text_bulk.txt"

try:
    all_text = ""
    files = [f for f in os.listdir(pdf_dir) if f.lower().endswith('.pdf')]
    print(f"🔍 Found {len(files)} PDF files. Starting extraction...")

    for filename in files:
        file_path = os.path.join(pdf_dir, filename)
        try:
            reader = pypdf.PdfReader(file_path)
            text = f"--- FILE: {filename} ---\n"
            for page in reader.pages:
                text += page.extract_text() + "\n"
            all_text += text + "\n"
            print(f"✅ Extracted: {filename}")
        except Exception as e:
            print(f"❌ Error extracting {filename}: {e}", file=sys.stderr)
    
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(all_text)
    print(f"\n✨ Successfully extracted bulk text to {output_path}")
except Exception as e:
    print(f"💥 Fatal Error: {e}", file=sys.stderr)
    sys.exit(1)
