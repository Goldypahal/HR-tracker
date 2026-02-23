import pandas as pd
import os

def clean_column_name(col):
    if isinstance(col, str):
        return col.replace('\n', ' ').strip()
    return col

def is_valid_time(val):
    if pd.isna(val):
        return False
    s = str(val).strip()
    # Check if it has at least one digit and reasonable length
    if not any(char.isdigit() for char in s) or len(s) > 20:
        return False
    return True

def process_and_save_file(filename, header_idx):
    try:
        print(f"Processing {filename}...")
        df = pd.read_csv(filename, header=header_idx)
    except Exception as e:
        print(f"Error reading {filename}: {e}")
        return None

    # Clean header names
    df.columns = [clean_column_name(c) for c in df.columns]

    # Map columns to standard names
    rename_map = {}
    for col in df.columns:
        c_lower = str(col).lower()
        if 'unnamed' in c_lower: continue
        if 'depot' in c_lower or 'bus stand' in c_lower: rename_map[col] = 'Name of Depot'
        elif c_lower == 'from': rename_map[col] = 'From'
        elif c_lower == 'to': rename_map[col] = 'To'
        elif 'via' in c_lower: rename_map[col] = 'via'
        elif 'departure' in c_lower and 'time' in c_lower: rename_map[col] = 'Departure Time'
        elif 'type' in c_lower and 'service' in c_lower: rename_map[col] = 'Type of Service'
        elif 'operator' in c_lower: rename_map[col] = 'Operator'
        elif 'service' in c_lower and ('day' in c_lower or 'days' in c_lower): rename_map[col] = 'Service Days'
        elif c_lower == 'service': rename_map[col] = 'Service Days'

    df = df.rename(columns=rename_map)
    
    # Keep only relevant columns
    req_cols = ['Name of Depot', 'From', 'To', 'via', 'Departure Time', 'Type of Service', 'Operator', 'Service Days']
    cols_to_keep = [c for c in df.columns if c in req_cols]
    df = df[cols_to_keep]
    
    if 'Departure Time' not in df.columns: 
        print(f"Skipping {filename}: 'Departure Time' not found.")
        return None
        
    # Drop rows where Departure Time is missing or invalid
    df = df.dropna(subset=['Departure Time'])
    df = df[df['Departure Time'].apply(is_valid_time)]
    
    # Forward Fill missing values
    df = df.ffill()
    
    # Drop duplicates
    df = df.drop_duplicates()

    # Regenerate Sr.No.
    df = df.reset_index(drop=True)
    df.insert(0, 'Sr.No.', df.index + 1)
    
    # Add missing columns as empty to ensure standard format
    for col in ['Sr.No.'] + req_cols:
        if col not in df.columns:
            df[col] = None
    
    # Reorder
    df = df[['Sr.No.'] + req_cols]

    # Save
    base, ext = os.path.splitext(filename)
    output_filename = f"processed_{base}.csv"
    df.to_csv(output_filename, index=False)
    print(f"Saved {output_filename}")
    return output_filename

# List of files and their header indices
files_config = [
    ('ilovepdf_merged (1)_cleaned.csv', 1),
    ('ilovepdf_merged_cleaned.csv', 0),
    ('ilovepdf_merged (2)_cleaned.csv', 1),
    ('20250130363346608_merged (1).xlsx_cleaned.csv', 1),
    ('202501301180378513_merged_cleaned.csv', 1)
]

processed_files = []
for f, h in files_config:
    out = process_and_save_file(f, h)
    if out:
        processed_files.append(out)

print("All processed files:", processed_files)