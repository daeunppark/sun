import urllib.request
import csv
import io
import os
import time
import math
import concurrent.futures
from collections import defaultdict

STATIONS = {
    # Pair Archetype 1 candidates: Maritime vs Continental
    '72494023234': 'San Francisco Intl, CA',
    '72594524283': 'Arcata / Eureka, CA',
    '72546014933': 'Des Moines Intl, IA',
    '72530094846': "Chicago O'Hare, IL",
    
    # Pair Archetype 2 candidates: High-Altitude Highland vs Mid-Latitude Temperate
    '63450099999': 'Addis Ababa Bole Intl, Ethiopia',
    '76680099999': 'Mexico City Central, Mexico',
    '72434013994': 'St Louis Lambert, MO',
    '72365023050': 'Albuquerque Sunport, NM',
    '03772099999': 'London Heathrow, UK',
    
    # Pair Archetype 3 candidates: Arid Desert vs Humid Maritime/Tropical
    '72274023160': 'Tucson Intl, AZ',
    '72270023044': 'El Paso Intl, TX',
    '72202012839': 'Miami Intl, FL',
    '72211012842': 'Tampa Intl, FL',
    '91182022521': 'Honolulu Intl, HI',
    
    # Pair Archetype 4 candidates: Northern vs Southern Hemisphere Seasonal Inversion
    '72793024233': 'Seattle-Tacoma Intl, WA',
    '93780099999': 'Christchurch Intl, New Zealand',
    '94866099999': 'Melbourne Intl, Australia',
    '94970099999': 'Hobart, Tasmania',
    
    # Pair Archetype 5 candidates: Subpolar Maritime vs Subarctic Continental
    '04030099999': 'Reykjavik, Iceland',
    '70261026411': 'Fairbanks Intl, AK',
    '70273026451': 'Anchorage Intl, AK',
    '71964099999': 'Whitehorse, Canada',
    '87938099999': 'Ushuaia, Argentina',
    
    # Bonus Archetype 6: Mediterranean Dry-Summer vs Humid Subtropical
    '72290023188': 'San Diego Intl, CA',
    '72219013874': 'Atlanta Hartsfield, GA',
}

def fetch_station_year(args):
    sid, year = args
    url = f"https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/{year}/{sid}.csv"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return sid, year, resp.read().decode('utf-8', errors='ignore')
    except Exception as e:
        return sid, year, None

def analyze_station(sid, year_data):
    # Parse CSV records
    records = []
    month_temps = defaultdict(list)
    freezing_days = 0
    hot_days = 0
    dtr_sum = 0
    dtr_count = 0
    prcp_sum = 0
    prcp_count = 0
    
    for yr in range(1973, 2026):
        text = year_data.get(yr)
        if not text:
            continue
        reader = csv.DictReader(io.StringIO(text))
        for row in reader:
            try:
                temp_str = row.get('TEMP', '').strip()
                if not temp_str or temp_str == '9999.9':
                    continue
                temp = float(temp_str)
                date = row.get('DATE', '')
                month = int(date.split('-')[1])
                records.append((date, temp))
                month_temps[month].append(temp)
                
                # Max / Min
                max_str = row.get('MAX', '').strip().rstrip('*')
                min_str = row.get('MIN', '').strip().rstrip('*')
                if max_str and max_str != '9999.9' and min_str and min_str != '9999.9':
                    mx = float(max_str)
                    mn = float(min_str)
                    dtr_sum += (mx - mn)
                    dtr_count += 1
                    if mn <= 32.0:
                        freezing_days += 1
                    if mx >= 90.0:
                        hot_days += 1
                
                # Precipitation
                prcp_str = row.get('PRCP', '').strip().rstrip('ABCDEFGHI')
                if prcp_str and prcp_str != '99.99':
                    prcp_sum += float(prcp_str)
                    prcp_count += 1
            except Exception:
                continue

    if not records:
        return None

    temps = [t for _, t in records]
    n = len(temps)
    mean_temp = sum(temps) / n
    var_temp = sum((t - mean_temp)**2 for t in temps) / n
    sd_temp = math.sqrt(var_temp)
    min_temp = min(temps)
    max_temp = max(temps)
    
    # Monthly averages
    monthly_means = {}
    for m in range(1, 13):
        m_list = month_temps.get(m, [])
        monthly_means[m] = sum(m_list) / len(m_list) if m_list else mean_temp
    
    warmest_month_temp = max(monthly_means.values())
    coldest_month_temp = min(monthly_means.values())
    seasonal_range = warmest_month_temp - coldest_month_temp
    
    mean_dtr = (dtr_sum / dtr_count) if dtr_count > 0 else 0
    years_present = len([y for y in range(1973, 2026) if y in year_data and year_data[y]])
    annual_prcp = (prcp_sum / years_present) if years_present > 0 else 0
    
    return {
        'sid': sid,
        'name': STATIONS[sid],
        'valid_days': n,
        'years_count': years_present,
        'mean_temp': mean_temp,
        'sd_temp': sd_temp,
        'min_temp': min_temp,
        'max_temp': max_temp,
        'warmest_month': warmest_month_temp,
        'coldest_month': coldest_month_temp,
        'seasonal_range': seasonal_range,
        'mean_dtr': mean_dtr,
        'freezing_days_per_year': freezing_days / years_present if years_present else 0,
        'hot_days_per_year': hot_days / years_present if years_present else 0,
        'annual_prcp': annual_prcp,
        'monthly_means': monthly_means
    }

if __name__ == '__main__':
    tasks = []
    for sid in STATIONS:
        for yr in range(1973, 2026):
            tasks.append((sid, yr))
            
    print(f"Fetching {len(tasks)} station-year files across {len(STATIONS)} stations...")
    t0 = time.time()
    raw_data = defaultdict(dict)
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
        for sid, yr, content in executor.map(fetch_station_year, tasks):
            if content:
                raw_data[sid][yr] = content
    t1 = time.time()
    print(f"Downloaded all data in {t1 - t0:.2f} seconds.")
    
    stats = []
    for sid in STATIONS:
        st = analyze_station(sid, raw_data[sid])
        if st:
            stats.append(st)
            
    # Sort by mean temperature
    stats.sort(key=lambda x: x['mean_temp'])
    print("\n" + "="*105)
    print(f"{'Station ID':<13} {'Station Name':<32} {'Mean':<6} {'SD':<6} {'Range':<7} {'DTR':<6} {'Freeze':<7} {'Hot90':<6} {'Prcp(in)':<8} {'Days':<6}")
    print("="*105)
    for s in stats:
        print(f"{s['sid']:<13} {s['name'][:31]:<32} {s['mean_temp']:<6.1f} {s['sd_temp']:<6.1f} {s['seasonal_range']:<7.1f} {s['mean_dtr']:<6.1f} {s['freezing_days_per_year']:<7.1f} {s['hot_days_per_year']:<6.1f} {s['annual_prcp']:<8.1f} {s['valid_days']:<6}")
    print("="*105)

