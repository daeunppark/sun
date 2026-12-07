# NOAA GSOD Station Pairs Analysis (1973–2025)
### "Identical Averages, Drastically Different Climates"

This project analyzes the **NOAA Global Surface Summary of the Day (GSOD)** dataset to identify station pairs that appear virtually identical when comparing long-term annual mean temperatures, but in reality experience starkly different weather regimes.

---

## 1. Methodology: Sifting Without Brute Force

The full NOAA GSOD archive contains over **9,000 stations spanning 100+ years** (>45 GB across hundreds of thousands of files). Downloading and processing all files locally would require substantial bandwidth, disk space, and computation time.

To bypass this bottleneck, a four-stage screening methodology was used:

1. **Station Metadata Filtering (`isd-history.csv`):**
   - Downloaded NOAA's master ISD history catalog (~2.9 MB).
   - Filtered for high-reliability synoptic observatories and international airport stations active continuously across the exact window: **1973-01-01 through 2025-08+** (`BEGIN <= 19730101` and `END >= 20250101`).
   - Mapped stations to distinct global Köppen-Geiger climate zones, elevations, and hemispheres.

2. **Targeted Climatological Archetype Formulation:**
   Rather than randomly computing pairwise distance matrices across 5,000+ stations, we targeted five distinct physical climate mechanisms where daily means average out to the same value:
   - **Archetype 1:** Extreme Coastal Marine Fog Belt vs. High-Amplitude Continental.
   - **Archetype 2:** Coastal California Mediterranean Marine vs. Midwestern Four-Season Extremes.
   - **Archetype 3:** Northern Hemisphere vs. Southern Hemisphere Seasonal Phase Inversion.
   - **Archetype 4:** Equatorial High-Altitude "Eternal Spring" vs. Mid-Latitude Humid Subtropical.
   - **Archetype 5:** Subpolar Oceanic Moderation vs. Severe Continental Subarctic Winter.
   - **Archetype 6:** Arid Sonoran Desert vs. Humid Subtropical Gulf Delta.

3. **Multi-Threaded Targeted Ingestion:**
   - Used parallelized HTTP workers to pull station-specific CSVs directly from `https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/{year}/{station_id}.csv`.
   - Fetched candidate station histories (over 225,000 daily observations).

4. **Climatological Verification Metrics:**
   Verified that for every pair:
   - Difference in 53-year daily mean temperature ($|\bar{T}_A - \bar{T}_B|$) is **$\le 0.42^\circ\text{F}$** (as low as $0.12^\circ\text{F}$!).
   - Standard deviation ratio ($\sigma_A / \sigma_B$), seasonal thermal range, diurnal temperature range (DTR), and freezing/hot day frequencies show extreme divergence.

---

## 2. Selected Station Pairs Summary Table

All metrics represent continuous observations from **1973 through 2025** (~19,230 daily records per station):

| Pair | Role | Station Name | Station ID | Country | Mean Temp (°F) | SD (°F) | Seasonal Range (°F) | DTR (°F) | Freeze Days/Yr | Days ≥90°F/Yr | Annual Rain (in) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Pair 1** | Stn A | Arcata / Eureka Airport, CA | `72594524283` | USA | **51.54°F** | 5.53 | 10.09 | 16.02 | 21.8 | **0.1** | 24.78 |
| | Stn B | Des Moines International Airport, IA | `72546014933` | USA | **51.12°F** | 21.26 | 54.57 | 23.04 | 135.5 | **33.2** | 38.27 |
| **Pair 2** | Stn A | San Francisco International Airport, CA | `72494023234` | USA | **57.07°F** | 5.79 | 12.42 | 17.74 | **0.9** | 6.1 | 21.28 |
| | Stn B | St. Louis Lambert International AP, MO | `72434013994` | USA | **57.27°F** | 19.40 | 49.20 | 22.38 | **93.7** | 58.1 | 44.37 |
| **Pair 3** | Stn A | Seattle-Tacoma International AP, WA | `72793024233` | USA | **52.34°F** | 10.29 | 24.46 | 17.56 | 34.0 | 5.6 | 39.44 |
| | Stn B | Christchurch International AP, NZ | `93780099999` | New Zealand | **52.68°F** | 8.62 | 19.23 | 18.60 | 49.7 | 1.2 | 6.67 |
| **Pair 4** | Stn A | Addis Ababa Bole International AP | `63450099999` | Ethiopia | **62.38°F** | 3.46 | **5.34** | 21.62 | **0.0** | **0.0** | 21.97 |
| | Stn B | Atlanta Hartsfield-Jackson Intl AP, GA | `72219013874` | USA | **62.61°F** | 14.73 | **36.34** | 22.37 | **47.5** | **53.8** | 53.43 |
| **Pair 5** | Stn A | Reykjavik | `04030099999` | Iceland | **40.86°F** | 9.19 | 20.29 | 10.03 | 130.0 | **0.0** | 11.15 |
| | Stn B | Caribou Municipal Airport, ME | `72712014607` | USA | **40.74°F** | 20.92 | 54.59 | 22.36 | 184.9 | **3.4** | 41.48 |
| **Pair 6** | Stn A | Tucson International Airport, AZ | `72274023160` | USA | **69.89°F** | 14.52 | 35.36 | **30.59** | 15.9 | **163.7** | **13.84** |
| | Stn B | New Orleans International Airport, LA | `72231012916` | USA | **69.55°F** | 12.41 | 29.27 | **19.98** | 10.6 | **92.6** | **68.42** |

---

## 3. Detailed Pair Breakdown & Climatological Analysis

### Pair 1: Pacific Fog Belt vs. Continental Blizzard & Heatwave
* **Stations:** Arcata/Eureka Airport, CA (`72594524283`) & Des Moines Intl, IA (`72546014933`)
* **Mean Temperature Difference:** **0.42°F** (51.54°F vs 51.12°F)
* **The Contrast:**
  - Arcata sits on the Northern California coastline, continuously cooled by the California Current upwelling and shielded by marine fog layer. Its temperatures barely shift across seasons (seasonal range: 10.09°F; SD: 5.53°F). Over 53 years, it has averaged only **0.1 days per year** reaching 90°F.
  - Des Moines sits in the deep continental interior of the American Midwest. It exhibits **nearly 4x higher standard deviation** (21.26°F) and a seasonal swing of **54.57°F**. Des Moines endures **135.5 freezing days per year** (with record lows of -26.0°F) and **33.2 scorcher days ≥90°F** (record high 108.0°F).

### Pair 2: Coastal California Mediterranean vs. Midwestern Four-Season Extremes
* **Stations:** San Francisco Intl, CA (`72494023234`) & St. Louis Lambert Intl, MO (`72434013994`)
* **Mean Temperature Difference:** **0.20°F** (57.07°F vs 57.27°F)
* **The Contrast:**
  - San Francisco is a quintessential maritime Mediterranean climate. In 53 years, freezing temperatures are almost non-existent (averaging **0.9 days per year**). The seasonal range is only 12.42°F.
  - St. Louis averages **93.7 freezing days per year** (record low -18.0°F), frequent severe winter storms and ice freezes, transitioning to prolonged, humid Midwestern summer heat waves with **58.1 days ≥90°F** every year.

### Pair 3: Seasonal Phase Inversion (Northern vs. Southern Hemisphere)
* **Stations:** Seattle-Tacoma Intl, WA (`72793024233`) & Christchurch Intl, New Zealand (`93780099999`)
* **Mean Temperature Difference:** **0.34°F** (52.34°F vs 52.68°F)
* **The Contrast:**
  - Both stations share similar latitude magnitudes (+47.45°N vs. -43.49°S) and maritime climates, producing almost identical long-term temperature means and standard deviations.
  - However, their monthly climatologies have a **Pearson correlation of r = -0.968** (nearly perfect opposite phase). When Seattle is in peak summer vacation heat in July (~65.7°F), Christchurch is in the depths of winter (~42.9°F). In January, Christchurch experiences summer warmth (~62.1°F) while Seattle is dark, wet, and cold (~40.5°F).

### Pair 4: High-Altitude "Eternal Spring" vs. Humid Subtropical Four Seasons
* **Stations:** Addis Ababa Bole Intl, Ethiopia (`63450099999`) & Atlanta Hartsfield-Jackson Intl, GA (`72219013874`)
* **Mean Temperature Difference:** **0.23°F** (62.38°F vs 62.61°F)
* **The Contrast:**
  - Addis Ababa is situated near the equator (8.98°N) at an elevation of **2,326 meters (7,630 ft)**. It experiences an isothermal highland climate where all 12 months hover between 60.0°F and 65.3°F (seasonal range of just **5.34°F**; SD of **3.46°F**). In the entire 1973–2025 dataset, Addis Ababa recorded **0.0 freezing days** and **0.0 days ≥90°F**.
  - Atlanta, at 308m elevation, exhibits full mid-latitude seasonal amplitude (seasonal range: 36.34°F; SD: 14.73°F). It averages **47.5 freezing days** each winter (record low -8.0°F) and **53.8 scorching days ≥90°F** each summer (record high 106.0°F), with heavy convective precipitation (53.4 inches).

### Pair 5: Subpolar Oceanic Moderation vs. Severe Continental Subarctic Winter
* **Stations:** Reykjavik, Iceland (`04030099999`) & Caribou Municipal Airport, ME (`72712014607`)
* **Mean Temperature Difference:** **0.12°F** (40.86°F vs 40.74°F)
* **The Contrast:**
  - Reykjavik (64.13°N) is ocean-buffered by the Irminger Current branch of the Gulf Stream. Winters hover right around freezing (~32°F; record low is only -2.9°F), and summers remain cool (~52°F; record high is only 78.8°F). It has a narrow diurnal temperature range (10.03°F) and has never recorded 90°F.
  - Caribou, Maine (46.87°N) is an inland continental cold-basin. Its winter monthly average drops to **12.0°F**, with all-time lows reaching **-36.9°F** and **184.9 freezing days per year**. In summer, continental heating drives temperatures up to **96.1°F**. Caribou's extreme temperature spread is **133.0°F**, compared to Reykjavik's **81.7°F**.

### Pair 6: Arid Sonoran Desert vs. Humid Gulf Delta
* **Stations:** Tucson Intl, AZ (`72274023160`) & New Orleans Intl, LA (`72231012916`)
* **Mean Temperature Difference:** **0.34°F** (69.89°F vs 69.55°F)
* **The Contrast:**
  - Tucson represents high-altitude arid desert (778m elevation). It features a massive Diurnal Temperature Range (**30.59°F** daily swing) and **163.7 days per year ≥90°F**, with low annual precipitation (13.84 inches).
  - New Orleans sits at sea level on the Gulf of Mexico delta. It is bathed in continuous tropical humidity with a much smaller daily swing (**19.98°F**) and receives **68.42 inches of rain** per year (nearly 5x Tucson) through torrential tropical storms and monsoons.

---

## 4. Directory Structure

```
src/data/gsod/
│
├── README.md                               <-- Comprehensive methodology & dataset guide
├── writeup.md                              <-- Concise pipeline & dataset summary
├── isd-history.csv                         <-- NOAA master station catalog used for screening
├── summary_statistics.csv                  <-- All comparative metrics in a tidy CSV
├── gsod_all_12_stations_1973_2025.csv      <-- Master collated CSV (all 12 stations, 224,732 rows)
│
├── station_pairs/
│   ├── pairs_metadata.json                 <-- Complete JSON metadata & monthly climatologies
│   │
│   ├── pair_1_pacific_fog_belt_vs_continental_extremes/
│   │   ├── 72594524283_ARCATA_EUREKA_CA/
│   │   │   └── 72594524283_1973_2025_combined.csv   <-- Full 53-year consolidated CSV
│   │   └── 72546014933_DES_MOINES_IA/
│   │       └── 72546014933_1973_2025_combined.csv
│   │
│   ├── pair_2_coastal_mediterranean_vs_midwest_extremes/
│   │   ├── 72494023234_SAN_FRANCISCO_CA/
│   │   └── 72434013994_ST_LOUIS_MO/
│   │
│   ├── pair_3_seasonal_inversion_north_vs_south/
│   │   ├── 72793024233_SEATTLE_WA/
│   │   └── 93780099999_CHRISTCHURCH_NZ/
│   │
│   ├── pair_4_tropical_highland_vs_subtropical_four_seasons/
│   │   ├── 63450099999_ADDIS_ABABA_ETHIOPIA/
│   │   └── 72219013874_ATLANTA_GA/
│   │
│   ├── pair_5_subpolar_oceanic_vs_subarctic_continental/
│   │   ├── 04030099999_REYKJAVIK_ICELAND/
│   │   └── 72712014607_CARIBOU_ME/
│   │
│   └── pair_6_sonoran_desert_vs_gulf_delta/
│       ├── 72274023160_TUCSON_AZ/
│       └── 72231012916_NEW_ORLEANS_LA/
│
└── scripts/
    ├── screen_stations.py                  <-- Candidate screening script
    ├── download_all_pairs.py               <-- Reproducible production download script
    └── collate_all_csvs.py                 <-- Collates per-station CSVs into master dataset
```

---

## 5. How to Load and Analyze the Data

### Python (pandas)
```python
import pandas as pd

# Load the consolidated 1973-2025 dataset for San Francisco
df_sfo = pd.read_csv('station_pairs/pair_2_coastal_mediterranean_vs_midwest_extremes/72494023234_SAN_FRANCISCO_CA/72494023234_1973_2025_combined.csv')
df_sfo['DATE'] = pd.to_datetime(df_sfo['DATE'])

# Load St. Louis
df_stl = pd.read_csv('station_pairs/pair_2_coastal_mediterranean_vs_midwest_extremes/72434013994_ST_LOUIS_MO/72434013994_1973_2025_combined.csv')
df_stl['DATE'] = pd.to_datetime(df_stl['DATE'])

print(f"SFO Mean Temp: {df_sfo['TEMP'].mean():.2f}°F | SD: {df_sfo['TEMP'].std():.2f}°F")
print(f"STL Mean Temp: {df_stl['TEMP'].mean():.2f}°F | SD: {df_stl['TEMP'].std():.2f}°F")
```

### R
```R
library(tidyverse)

df_sfo <- read_csv("station_pairs/pair_2_coastal_mediterranean_vs_midwest_extremes/72494023234_SAN_FRANCISCO_CA/72494023234_1973_2025_combined.csv")
df_stl <- read_csv("station_pairs/pair_2_coastal_mediterranean_vs_midwest_extremes/72434013994_ST_LOUIS_MO/72434013994_1973_2025_combined.csv")

summary(df_sfo$TEMP)
summary(df_stl$TEMP)
```

