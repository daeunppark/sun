import urllib.request
import csv
import io
import os
import json
import math
import time
import concurrent.futures
from collections import defaultdict

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUTPUT_DIR = os.path.join(BASE_DIR, 'station_pairs')

PAIRS = [
    {
        'pair_id': 1,
        'pair_name': 'pair_1_pacific_fog_belt_vs_continental_extremes',
        'theme': 'Temperate Coastal Maritime Fog Belt vs. Continental Severe Seasons',
        'station_a': {
            'sid': '72594524283',
            'name': 'Arcata / Eureka Airport, CA',
            'folder': '72594524283_ARCATA_EUREKA_CA',
            'country': 'USA',
            'state': 'CA',
            'lat': 40.978,
            'lon': -124.105,
            'elev_m': 64.5,
            'climate_desc': 'Marine West Coast / Redwood Fog Belt: Heavily moderated by the Pacific cold upwelling, narrow diurnal and seasonal temperature swings, cool summers and mild winters, zero days >= 90°F.'
        },
        'station_b': {
            'sid': '72546014933',
            'name': 'Des Moines International Airport, IA',
            'folder': '72546014933_DES_MOINES_IA',
            'country': 'USA',
            'state': 'IA',
            'lat': 41.534,
            'lon': -93.653,
            'elev_m': 286.3,
            'climate_desc': 'Humid Continental: Massive seasonal range (>54°F), over 135 freezing days per year, severe blizzards and polar vortexes in winter, and hot humid thunderstorm-prone summers with over 33 days >= 90°F.'
        }
    },
    {
        'pair_id': 2,
        'pair_name': 'pair_2_coastal_mediterranean_vs_midwest_extremes',
        'theme': 'Coastal California Maritime vs. Midwestern Four-Season Extremes',
        'station_a': {
            'sid': '72494023234',
            'name': 'San Francisco International Airport, CA',
            'folder': '72494023234_SAN_FRANCISCO_CA',
            'country': 'USA',
            'state': 'CA',
            'lat': 37.620,
            'lon': -122.366,
            'elev_m': 3.2,
            'climate_desc': 'Coastal Mediterranean: Strong marine inversion layer, frequent marine fog, virtually frost-free (less than 1 freezing day/year), very mild and stable temperatures throughout the year.'
        },
        'station_b': {
            'sid': '72434013994',
            'name': 'St. Louis Lambert International Airport, MO',
            'folder': '72434013994_ST_LOUIS_MO',
            'country': 'USA',
            'state': 'MO',
            'lat': 38.752,
            'lon': -90.373,
            'elev_m': 162.0,
            'climate_desc': 'Humid Continental / Humid Subtropical Transition: Dynamic four seasons with arctic cold fronts bringing ice/snow (94 freezing days/year) and sultry summer heat waves (58 days >= 90°F).'
        }
    },
    {
        'pair_id': 3,
        'pair_name': 'pair_3_seasonal_inversion_north_vs_south',
        'theme': 'Northern vs. Southern Hemisphere Seasonal Phase Inversion',
        'station_a': {
            'sid': '72793024233',
            'name': 'Seattle-Tacoma International Airport, WA',
            'folder': '72793024233_SEATTLE_WA',
            'country': 'USA',
            'state': 'WA',
            'lat': 47.445,
            'lon': -122.314,
            'elev_m': 112.5,
            'climate_desc': 'Northern Hemisphere Marine Temperate: Warmest period centered in July/August (~66°F), coldest period in December/January (~40°F), wet winters and mild dry summers.'
        },
        'station_b': {
            'sid': '93780099999',
            'name': 'Christchurch International Airport, New Zealand',
            'folder': '93780099999_CHRISTCHURCH_NZ',
            'country': 'New Zealand',
            'state': 'Canterbury',
            'lat': -43.489,
            'lon': 172.532,
            'elev_m': 37.5,
            'climate_desc': 'Southern Hemisphere Marine Temperate: Exactly 180° inverted seasonal cycle. Warmest period in January/February (~62°F), coldest period in July (~43°F).'
        }
    },
    {
        'pair_id': 4,
        'pair_name': 'pair_4_tropical_highland_vs_subtropical_four_seasons',
        'theme': 'Equatorial Highland "Eternal Spring" vs. Subtropical Four Seasons',
        'station_a': {
            'sid': '63450099999',
            'name': 'Addis Ababa Bole International Airport, Ethiopia',
            'folder': '63450099999_ADDIS_ABABA_ETHIOPIA',
            'country': 'Ethiopia',
            'state': '',
            'lat': 8.978,
            'lon': 38.799,
            'elev_m': 2325.6,
            'climate_desc': 'Subtropical Highland / "Eternal Spring": Situated at 7,630 ft altitude near the equator; every month has nearly the same mean temperature (~60-65°F), annual range is only 5.3°F, zero freezes and zero 90°F days.'
        },
        'station_b': {
            'sid': '72219013874',
            'name': 'Hartsfield-Jackson Atlanta International Airport, GA',
            'folder': '72219013874_ATLANTA_GA',
            'country': 'USA',
            'state': 'GA',
            'lat': 33.630,
            'lon': -84.442,
            'elev_m': 308.3,
            'climate_desc': 'Humid Subtropical: Pronounced seasonal thermal amplitude (36.3°F), experiencing regular winter freezes (48 days/year) and prolonged summer heatwaves (54 days >= 90°F), 53.4 inches of rain.'
        }
    },
    {
        'pair_id': 5,
        'pair_name': 'pair_5_subpolar_oceanic_vs_subarctic_continental',
        'theme': 'Subpolar Oceanic Moderation vs. Continental Subarctic Severe Winter',
        'station_a': {
            'sid': '04030099999',
            'name': 'Reykjavik, Iceland',
            'folder': '04030099999_REYKJAVIK_ICELAND',
            'country': 'Iceland',
            'state': 'Capital Region',
            'lat': 64.130,
            'lon': -21.941,
            'elev_m': 14.6,
            'climate_desc': 'Subpolar Oceanic: Heavily buffered by the Irminger Current; winters hover around freezing (~32°F, record low only -2.9°F) and summers remain cool (~52°F, record high 78.8°F), small diurnal swing (10°F).'
        },
        'station_b': {
            'sid': '72712014607',
            'name': 'Caribou Municipal Airport, ME',
            'folder': '72712014607_CARIBOU_ME',
            'country': 'USA',
            'state': 'ME',
            'lat': 46.872,
            'lon': -68.017,
            'elev_m': 190.2,
            'climate_desc': 'Warm-Summer Continental / Subarctic Border: Severe continental winters plunging to -37°F with 185 freezing days/year and huge snowpack, transitioning to warm sunny summers reaching 96°F (133°F extreme spread).'
        }
    },
    {
        'pair_id': 6,
        'pair_name': 'pair_6_sonoran_desert_vs_gulf_delta',
        'theme': 'Arid Subtropical Desert vs. Humid Subtropical Gulf Delta',
        'station_a': {
            'sid': '72274023160',
            'name': 'Tucson International Airport, AZ',
            'folder': '72274023160_TUCSON_AZ',
            'country': 'USA',
            'state': 'AZ',
            'lat': 32.132,
            'lon': -110.956,
            'elev_m': 777.6,
            'climate_desc': 'Hot Arid Desert (Sonoran): Extreme Diurnal Temperature Range (30.6°F), severe summer heat with 164 days >= 90°F, low humidity, annual precipitation only 13.8 inches.'
        },
        'station_b': {
            'sid': '72231012916',
            'name': 'New Orleans International Airport, LA',
            'folder': '72231012916_NEW_ORLEANS_LA',
            'country': 'USA',
            'state': 'LA',
            'lat': 29.993,
            'lon': -90.258,
            'elev_m': 1.0,
            'climate_desc': 'Humid Subtropical Delta: Constant maritime humidity, narrow diurnal range (20.0°F), tropical downpours and hurricane influence with 68.4 inches of rain (nearly 5x Tucson).'
        }
    }
]

def fetch_single_station_year(args):
    sid, year = args
    url = f"https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/{year}/{sid}.csv"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = resp.read()
                return sid, year, data.decode('utf-8', errors='ignore')
        except Exception:
            time.sleep(0.5 * (attempt + 1))
    return sid, year, None

def process_and_save_pair(pair_info, raw_downloads):
    pair_folder = os.path.join(OUTPUT_DIR, pair_info['pair_name'])
    os.makedirs(pair_folder, exist_ok=True)
    
    pair_stats = {}
    for key in ['station_a', 'station_b']:
        st_meta = pair_info[key]
        sid = st_meta['sid']
        st_folder = os.path.join(pair_folder, st_meta['folder'])
        raw_yearly_dir = os.path.join(st_folder, 'raw_yearly')
        os.makedirs(raw_yearly_dir, exist_ok=True)
        
        combined_file = os.path.join(st_folder, f"{sid}_1973_2025_combined.csv")
        
        header_written = False
        all_rows = []
        month_temps = defaultdict(list)
        all_temps = []
        dtr_sum, dtr_cnt = 0, 0
        freezing_days, hot_days = 0, 0
        prcp_sum = 0
        abs_min, abs_max = 999.0, -999.0
        years_present = 0
        
        with open(combined_file, 'w', newline='', encoding='utf-8') as f_out:
            writer = csv.writer(f_out)
            for yr in range(1973, 2026):
                content = raw_downloads.get((sid, yr))
                if not content:
                    continue
                years_present += 1
                # Save yearly file
                yearly_path = os.path.join(raw_yearly_dir, f"{yr}.csv")
                with open(yearly_path, 'w', encoding='utf-8') as yf:
                    yf.write(content)
                    
                reader = csv.reader(io.StringIO(content))
                rows = list(reader)
                if not rows:
                    continue
                if not header_written:
                    writer.writerow(rows[0])
                    header_row = rows[0]
                    header_written = True
                    # Find indices
                    temp_idx = header_row.index('TEMP') if 'TEMP' in header_row else -1
                    date_idx = header_row.index('DATE') if 'DATE' in header_row else -1
                    max_idx = header_row.index('MAX') if 'MAX' in header_row else -1
                    min_idx = header_row.index('MIN') if 'MIN' in header_row else -1
                    prcp_idx = header_row.index('PRCP') if 'PRCP' in header_row else -1
                
                for r in rows[1:]:
                    writer.writerow(r)
                    if temp_idx >= 0 and len(r) > temp_idx:
                        t_str = r[temp_idx].strip()
                        if t_str and t_str != '9999.9':
                            try:
                                t_val = float(t_str)
                                all_temps.append(t_val)
                                m = int(r[date_idx].split('-')[1])
                                month_temps[m].append(t_val)
                            except:
                                pass
                    if max_idx >= 0 and min_idx >= 0 and len(r) > max(max_idx, min_idx):
                        mx_s = r[max_idx].strip().rstrip('*')
                        mn_s = r[min_idx].strip().rstrip('*')
                        if mx_s and mx_s != '9999.9' and mn_s and mn_s != '9999.9':
                            try:
                                mx_val = float(mx_s)
                                mn_val = float(mn_s)
                                dtr_sum += (mx_val - mn_val)
                                dtr_cnt += 1
                                abs_min = min(abs_min, mn_val)
                                abs_max = max(abs_max, mx_val)
                                if mn_val <= 32.0:
                                    freezing_days += 1
                                if mx_val >= 90.0:
                                    hot_days += 1
                            except:
                                pass
                    if prcp_idx >= 0 and len(r) > prcp_idx:
                        p_s = r[prcp_idx].strip().rstrip('ABCDEFGHI')
                        if p_s and p_s != '99.99':
                            try:
                                prcp_sum += float(p_s)
                            except:
                                pass
        
        # Calculate statistics
        n_obs = len(all_temps)
        mean_temp_f = sum(all_temps) / n_obs if n_obs else 0.0
        mean_temp_c = (mean_temp_f - 32.0) * 5.0 / 9.0
        var_temp = sum((t - mean_temp_f)**2 for t in all_temps) / n_obs if n_obs else 0.0
        sd_temp_f = math.sqrt(var_temp)
        
        monthly_means_f = {}
        for m in range(1, 13):
            m_vals = month_temps.get(m, [])
            monthly_means_f[m] = sum(m_vals) / len(m_vals) if m_vals else mean_temp_f
            
        warmest_m = max(monthly_means_f.values())
        coldest_m = min(monthly_means_f.values())
        seasonal_range_f = warmest_m - coldest_m
        
        mean_dtr_f = (dtr_sum / dtr_cnt) if dtr_cnt else 0.0
        annual_prcp_in = (prcp_sum / years_present) if years_present else 0.0
        freezing_per_yr = (freezing_days / years_present) if years_present else 0.0
        hot_per_yr = (hot_days / years_present) if years_present else 0.0
        
        pair_stats[key] = {
            'sid': sid,
            'name': st_meta['name'],
            'country': st_meta['country'],
            'state': st_meta['state'],
            'lat': st_meta['lat'],
            'lon': st_meta['lon'],
            'elev_m': st_meta['elev_m'],
            'climate_desc': st_meta['climate_desc'],
            'combined_file': os.path.relpath(combined_file, BASE_DIR),
            'raw_yearly_dir': os.path.relpath(raw_yearly_dir, BASE_DIR),
            'years_count': years_present,
            'valid_days': n_obs,
            'mean_temp_f': round(mean_temp_f, 2),
            'mean_temp_c': round(mean_temp_c, 2),
            'sd_temp_f': round(sd_temp_f, 2),
            'seasonal_range_f': round(seasonal_range_f, 2),
            'abs_min_f': round(abs_min, 1),
            'abs_max_f': round(abs_max, 1),
            'extreme_range_f': round(abs_max - abs_min, 1),
            'mean_dtr_f': round(mean_dtr_f, 2),
            'annual_freezing_days': round(freezing_per_yr, 1),
            'annual_hot_days_90f': round(hot_per_yr, 1),
            'annual_precipitation_in': round(annual_prcp_in, 2),
            'monthly_means_f': [round(monthly_means_f[m], 1) for m in range(1, 13)]
        }
        
    # Compute correlation between monthly vectors
    v_a = pair_stats['station_a']['monthly_means_f']
    v_b = pair_stats['station_b']['monthly_means_f']
    m_a = sum(v_a)/12.0
    m_b = sum(v_b)/12.0
    cov = sum((v_a[i] - m_a)*(v_b[i] - m_b) for i in range(12))
    var_a = sum((x - m_a)**2 for x in v_a)
    var_b = sum((x - m_b)**2 for x in v_b)
    corr = cov / math.sqrt(var_a * var_b) if var_a > 0 and var_b > 0 else 0.0
    
    pair_summary = {
        'pair_id': pair_info['pair_id'],
        'pair_name': pair_info['pair_name'],
        'theme': pair_info['theme'],
        'mean_temp_diff_f': round(abs(pair_stats['station_a']['mean_temp_f'] - pair_stats['station_b']['mean_temp_f']), 2),
        'sd_ratio': round(max(pair_stats['station_a']['sd_temp_f'], pair_stats['station_b']['sd_temp_f']) / 
                          min(pair_stats['station_a']['sd_temp_f'], pair_stats['station_b']['sd_temp_f']), 2),
        'seasonal_range_diff_f': round(abs(pair_stats['station_a']['seasonal_range_f'] - pair_stats['station_b']['seasonal_range_f']), 2),
        'monthly_correlation': round(corr, 3),
        'station_a': pair_stats['station_a'],
        'station_b': pair_stats['station_b']
    }
    
    return pair_summary

def main():
    print("=" * 80)
    print("NOAA GSOD 1973-2025: Downloading and Processing 6 Selected Station Pairs")
    print("=" * 80)
    
    all_tasks = []
    for p in PAIRS:
        for sid in [p['station_a']['sid'], p['station_b']['sid']]:
            for yr in range(1973, 2026):
                all_tasks.append((sid, yr))
                
    print(f"Total download tasks: {len(all_tasks)} files (12 stations x 53 years)")
    t0 = time.time()
    raw_downloads = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
        for sid, yr, content in executor.map(fetch_single_station_year, all_tasks):
            if content:
                raw_downloads[(sid, yr)] = content
    t1 = time.time()
    print(f"Downloaded {len(raw_downloads)} files in {t1 - t0:.2f} seconds.")
    
    print("\nProcessing station records and writing organized directories...")
    pair_results = []
    for p in PAIRS:
        res = process_and_save_pair(p, raw_downloads)
        pair_results.append(res)
        print(f"  Processed Pair {res['pair_id']}: {res['station_a']['name']} vs. {res['station_b']['name']}")
        print(f"    Means: {res['station_a']['mean_temp_f']}°F vs. {res['station_b']['mean_temp_f']}°F (Diff: {res['mean_temp_diff_f']}°F)")
        print(f"    Standard Deviations: {res['station_a']['sd_temp_f']}°F vs. {res['station_b']['sd_temp_f']}°F (SD Ratio: {res['sd_ratio']}x)")
        print(f"    Seasonal Range: {res['station_a']['seasonal_range_f']}°F vs. {res['station_b']['seasonal_range_f']}°F")
        print(f"    Monthly Correlation (r): {res['monthly_correlation']}")
        
    # Write metadata JSON
    meta_path = os.path.join(OUTPUT_DIR, 'pairs_metadata.json')
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(pair_results, f, indent=2)
    print(f"\nWrote metadata to: {meta_path}")
    
    # Write summary CSV
    summary_csv_path = os.path.join(OUTPUT_DIR, 'summary_statistics.csv')
    with open(summary_csv_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Pair_ID', 'Pair_Theme', 'Station_Role', 'Station_ID', 'Station_Name', 
            'Country', 'State', 'Latitude', 'Longitude', 'Elevation_m',
            'Valid_Days_1973_2025', 'Mean_Temp_F', 'Mean_Temp_C', 'SD_Temp_F', 
            'Seasonal_Range_F', 'Abs_Min_F', 'Abs_Max_F', 'Extreme_Spread_F',
            'Mean_DTR_F', 'Annual_Freeze_Days', 'Annual_Hot_Days_90F', 'Annual_Precip_In'
        ])
        for p in pair_results:
            pid = p['pair_id']
            theme = p['theme']
            for role in ['station_a', 'station_b']:
                st = p[role]
                writer.writerow([
                    pid, theme, 'Station A' if role == 'station_a' else 'Station B',
                    st['sid'], st['name'], st['country'], st['state'],
                    st['lat'], st['lon'], st['elev_m'], st['valid_days'],
                    st['mean_temp_f'], st['mean_temp_c'], st['sd_temp_f'],
                    st['seasonal_range_f'], st['abs_min_f'], st['abs_max_f'], st['extreme_range_f'],
                    st['mean_dtr_f'], st['annual_freezing_days'], st['annual_hot_days_90f'], st['annual_precipitation_in']
                ])
    print(f"Wrote summary CSV to: {summary_csv_path}")
    
    # Also write a copy to root directory for immediate user access
    root_summary_path = os.path.join(BASE_DIR, 'summary_statistics.csv')
    with open(root_summary_path, 'w', newline='', encoding='utf-8') as f:
        with open(summary_csv_path, 'r', encoding='utf-8') as sf:
            f.write(sf.read())
            
    print("\nAll downloads and processing completed successfully!")

if __name__ == '__main__':
    main()
