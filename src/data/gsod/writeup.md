# GSOD Climate Dataset Summary Writeup

### Station Selection & Rationale
The stations were specifically chosen to investigate the limitations of using long-term mean temperature as a standalone climate metric. The core goal was to illustrate how two locations can share virtually identical 53-year daily mean temperatures (differing by merely 0.12°F to 0.42°F) while experiencing radically different weather extremes, seasonal amplitudes, and daily variability.

Candidate stations were screened from over 9,000 worldwide stations in NOAA's station master directory (`isd-history.csv`) based on three strict criteria: unbroken daily records from January 1973 through August 2025, high data completeness (>98% valid daily observations), and high-reliability synoptic observatories or international airport stations. Pairs were then curated around distinct climatological contrasts:
* **Maritime Moderation vs. Continental Extremes:** Arcata, CA vs. Des Moines, IA (Pacific upwelling fog belt with almost no seasonal swing vs. a Midwest continental basin enduring sub-zero freezes and 100°F heatwaves, both averaging ~51°F).
* **Coastal Mediterranean vs. Mid-Latitude Swings:** San Francisco, CA vs. St. Louis, MO (ocean-buffered consistency vs. four distinct continental seasons, both averaging ~57°F).
* **Hemispheric Seasonal Inversion:** Seattle, WA vs. Christchurch, NZ (comparable maritime baselines with opposite seasonal cycles, both averaging ~52°F).
* **Equatorial Highland vs. Subtropical Four Seasons:** Addis Ababa, Ethiopia vs. Atlanta, GA (elevation-driven year-round "eternal spring" at 2,300m vs. hot humid summers and winter freezes, both averaging ~62°F).
* **Subpolar Oceanic vs. Subarctic Continental:** Reykjavik, Iceland vs. Caribou, ME (marine insulation from the Irminger Current vs. deep inland freeze-and-thaw extremes, both averaging ~41°F).
* **Arid Desert vs. Humid Delta (Bonus):** Tucson, AZ vs. New Orleans, LA (dry high-elevation diurnal swings vs. Gulf tropical moisture and heavy rainfall, both averaging ~70°F).

### Data Collection
Daily weather summaries were collected directly from the National Oceanic and Atmospheric Administration (NOAA) National Centers for Environmental Information (NCEI) Global Summary of the Day (GSOD) archive. For each of the selected stations, individual annual daily summary CSV files spanning 1973 through 2025 were fetched via HTTP requests from NOAA's public repository (`https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/{year}/{station_id}.csv`) and saved to dedicated station directories.

### Data Collation
Once the yearly files were downloaded, each station's 53 annual files were concatenated chronologically into a consolidated station-level CSV file. These individual datasets were then merged into three primary deliverables:

1. `gsod_10_stations_1973_2025.csv`: Collates all records from the primary 10 stations (Pairs 1 to 5), totaling 186,275 rows.
2. `gsod_10_stations_1973_2025_standard_schema.csv`: Contains the same 186,275 rows for the primary 10 stations formatted strictly to NOAA's native 28-column GSOD layout.
3. `gsod_all_12_stations_1973_2025.csv`: An extended master collation of 224,732 rows covering all 12 stations, including Pair 6.

### Transformations Applied
To maintain archival integrity, the observational weather data was not modified: all measurements (temperatures, dew point, pressure, wind speed, visibility, precipitation, snow depth, and weather type indicators) remain in their original NOAA units and retain original missing-data sentinels (such as `999.9`).

The transformations performed were entirely structural:
* Merging individual annual files into continuous multi-decade sequences.
* Harmonizing column headers across stations and years.
* Prepending three descriptive research tags (`PAIR_ID`, `PAIR_THEME`, and `STATION_ROLE`) to `gsod_10_stations_1973_2025.csv` and `gsod_all_12_stations_1973_2025.csv`, allowing immediate comparative filtering without requiring external reference tables.

### Sample File (`gsod_all_12_stations_sample.csv`)
To provide a concise, readable sample of the processed master data, `gsod_all_12_stations_sample.csv` was created from the 12-station dataset. Rather than slicing consecutive rows from the beginning of the file, a stratified sample of five rows per station was extracted across the 53-year period (at the 5%, 25%, 50%, 75%, and 95% points of each station's timeline). This produced a balanced, 60-row file that represents all 12 stations, captures conditions from the 1970s through the 2020s, and retains the complete 31-column enriched schema.
