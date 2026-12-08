import csv
import os
import json

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PAIRS_METADATA_PATH = os.path.join(BASE_DIR, 'station_pairs', 'pairs_metadata.json')

def collate_stations():
    with open(PAIRS_METADATA_PATH, 'r', encoding='utf-8') as f:
        pairs = json.load(f)
        
    # We focus on the 5 primary pairs (10 stations)
    target_pairs = [p for p in pairs if p['pair_id'] <= 5]
    all_pairs = pairs  # includes Pair 6
    
    # 1. Output file 1: Enriched schema (PAIR_ID, PAIR_THEME, STATION_ROLE + 28 NOAA GSOD columns)
    enriched_output_path = os.path.join(BASE_DIR, 'gsod_10_stations_1973_2025.csv')
    
    # 2. Output file 2: Standard pure 28 NOAA GSOD columns
    standard_output_path = os.path.join(BASE_DIR, 'gsod_10_stations_1973_2025_standard_schema.csv')
    
    # 3. Output file 3: All 12 stations (including bonus pair) enriched
    all_12_output_path = os.path.join(BASE_DIR, 'gsod_all_12_stations_1973_2025.csv')
    
    print("Collating data across the 10 stations (Pairs 1 to 5)...")
    
    noaa_header = None
    enriched_header = None
    
    total_rows_10 = 0
    total_rows_12 = 0
    
    station_counts = {}
    
    # Open writers for 10-station files
    with open(enriched_output_path, 'w', newline='', encoding='utf-8') as f_enr, \
         open(standard_output_path, 'w', newline='', encoding='utf-8') as f_std, \
         open(all_12_output_path, 'w', newline='', encoding='utf-8') as f_all:
         
        w_enr = csv.writer(f_enr)
        w_std = csv.writer(f_std)
        w_all = csv.writer(f_all)
        
        for p in all_pairs:
            pid = p['pair_id']
            theme = p['theme']
            is_in_10 = (pid <= 5)
            
            for role_key in ['station_a', 'station_b']:
                role_label = 'Station A' if role_key == 'station_a' else 'Station B'
                st = p[role_key]
                sid = st['sid']
                comb_path = os.path.join(BASE_DIR, st['combined_file'])
                
                if not os.path.exists(comb_path):
                    print(f"Warning: combined file not found: {comb_path}")
                    continue
                    
                st_rows = 0
                with open(comb_path, 'r', encoding='utf-8') as sf:
                    reader = csv.reader(sf)
                    header = next(reader)
                    
                    if noaa_header is None:
                        noaa_header = header
                        enriched_header = ['PAIR_ID', 'PAIR_THEME', 'STATION_ROLE'] + header
                        w_enr.writerow(enriched_header)
                        w_std.writerow(noaa_header)
                        w_all.writerow(enriched_header)
                        
                    for row in reader:
                        enr_row = [pid, theme, role_label] + row
                        
                        # Write to all 12 stations file
                        w_all.writerow(enr_row)
                        total_rows_12 += 1
                        
                        # Write to 10 stations files
                        if is_in_10:
                            w_enr.writerow(enr_row)
                            w_std.writerow(row)
                            total_rows_10 += 1
                            
                        st_rows += 1
                        
                station_counts[f"Pair {pid} ({role_label}): {st['name']} [{sid}]"] = st_rows
                
    print("\nCollation Summary:")
    print("=" * 75)
    for st_name, count in station_counts.items():
        print(f"  {st_name:<60} : {count:>6} rows")
    print("=" * 75)
    print(f"Total rows in 10-station CSV: {total_rows_10:,} data records")
    print(f"Total rows in 12-station CSV: {total_rows_12:,} data records")
    print(f"\nFiles generated:")
    print(f"1. {enriched_output_path} ({os.path.getsize(enriched_output_path) / (1024*1024):.2f} MB)")
    print(f"2. {standard_output_path} ({os.path.getsize(standard_output_path) / (1024*1024):.2f} MB)")
    print(f"3. {all_12_output_path} ({os.path.getsize(all_12_output_path) / (1024*1024):.2f} MB)")

if __name__ == '__main__':
    collate_stations()

