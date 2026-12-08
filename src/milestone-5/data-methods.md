# Data & Methods

<style>
  #observablehq-main :not(pre) > code {
    background-color: color-mix(in srgb, currentColor 10%, transparent);
    border-radius: 3px;
    padding: 0.1em 0.3em;
  }
</style>

## Dataset

This project uses daily observations from [NOAA Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/), organized by year. More information about the dataset is available on [Data.gov](https://catalog.data.gov/dataset/global-surface-summary-of-the-day-gsod).

We use daily NOAA Global Surface Summary of the Day (GSOD) observations for 12 stations grouped into six pairs. The analysis covers January 1, 1973 through December 31, 2024. ${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`} uses the same calendar window for every station.

### Raw Data Compilation & Augmentation

To construct our unified 12-station dataset (${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`}, comprising 221,878 daily observations spanning 1973 through 2024), we extracted and processed station records from [NOAA's Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/) through the following steps:

1. **Candidate Station Selection (${html`<a href="${await FileAttachment("../data/gsod/scripts/screen_stations.py").url()}">screen_stations.py</a>`})**: We screened NOAA's global station directory ([isd-history.csv](https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv), containing over 9,000 worldwide stations) to isolate candidate observatories with near-unbroken daily observation histories from January 1973 onward, focusing on high-reliability airport weather stations and national observatories. From these candidates, we paired stations that share nearly identical long-term annual mean temperatures (differing by at most 2 °F) but exhibit distinct climate drivers (such as coastal maritime moderation vs. continental extremes, seasonal phase inversion, elevation buffers, and desert aridity).
2. **Chronological Consolidation (${html`<a href="${await FileAttachment("../data/gsod/scripts/download_all_pairs.py").url()}">download_all_pairs.py</a>`})**: For each of the 12 selected stations, the ${html`<a download="noaa-gsod-12-stations-1973-2024.zip" href="${await FileAttachment("../files/noaa-gsod-12-stations-1973-2024.zip").url()}">available annual GSOD files, 1973–2024 (ZIP)</a>`} were downloaded via parallel HTTP requests and concatenated chronologically into single station-level CSV records, which were then merged into one multi-station dataset (${html`<a href="${await FileAttachment("../data/gsod/scripts/collate_all_csvs.py").url()}">collate_all_csvs.py</a>`}).
3. **Schema Harmonization (${html`<a href="${await FileAttachment("../data/gsod/scripts/collate_all_csvs.py").url()}">collate_all_csvs.py</a>`})**: Column headers and data fields were aligned and standardized across all 12 stations and calendar years. The original NOAA measurement units (Fahrenheit for temperatures) and sentinel missing-data flags (`999.9` and `9999.9`) were preserved intact so that downstream analyses could explicitly handle missing measurements without distortion.
4. **Structural Augmentation (Pair Metadata Tags)**: To streamline paired comparisons and filtering across research questions without requiring recurring lookup joins, ${html`<a href="${await FileAttachment("../data/gsod/scripts/collate_all_csvs.py").url()}">collate_all_csvs.py</a>`} prepended three metadata columns directly onto every daily record (see ${html`<a href="${await FileAttachment("../data/gsod/README.md").url()}">README.md</a>`} for full pipeline details):
   - `PAIR_ID`: Numeric identifier indicating which of the six matched pairs the station belongs to (`1` through `6`).
   - `PAIR_THEME`: Descriptive label for the climate contrast being evaluated (e.g., *Temperate Coastal Maritime Fog Belt vs. Continental Severe Seasons*).
   - `STATION_ROLE`: Categorical assignment (`Station A` vs. `Station B`) to consistently differentiate the baseline/maritime station from the comparison/continental station across visual encodings.

Download ${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`}

## Station pairs and coverage

**Observation period: January 1, 1973 – December 31, 2024.**

For each station, we weighted each valid daily mean temperature (`TEMP`) equally from January 1, 1973, through December 31, 2024. A pair met the matching rule if its two long-term means differed by at most **2 °F**. All six pairs met the rule, with gaps from **0.1101 to 0.4656 °F**. The gap is shown on both rows for each pair.

Coverage is recorded days divided by the **18,993 calendar days** in the common period. Six stations had complete daily records. Bole International (Addis Ababa) had the lowest coverage, with **13,114 recorded days (69.0%)** and **5,879 days without a record**. Its paired Atlanta station had records on all 18,993 days. Each mean uses the valid observations available for that station within the common period.

```js
const baselines = await FileAttachment("../data/q2-pair-baselines.csv").csv();
```

```js
Inputs.table(baselines.map(station => ({
  ...station,
  coverage: Number(station.recorded_days) / Number(station.calendar_days)
})), {
  columns: ["pair_id", "station_name", "station_id", "annual_baseline_f", "baseline_gap_f",
    "recorded_days", "valid_temp_days", "absent_days", "coverage"],
  header: {pair_id: "Pair", station_name: "Station", station_id: "GSOD ID",
    annual_baseline_f: "Mean (°F)", baseline_gap_f: "Pair gap (°F)",
    recorded_days: "Recorded days", valid_temp_days: "Valid TEMP days",
    absent_days: "Absent days", coverage: "Coverage"},
  format: {coverage: d3.format(".2%")},
  rows: 12,
})
```

## Missing observations and aggregation

**Observation period: January 1, 1973 – December 31, 2024.**

Blank or non-finite values and the NOAA missing-value codes `999.9` and `9999.9` are excluded independently for daily maximum (`MAX`), daily minimum (`MIN`), and daily mean temperature (`TEMP`). A date can contribute to one measure even if another field is missing. Absent days count dates with no station record.

| Measure | Valid-day denominator |
| --- | --- |
| Daily highs and hot-day rates | Days with a valid `MAX` |
| Daily lows and freezing-night rates | Days with a valid `MIN` |
| Daily temperature range | Days with valid `MAX` and `MIN` and `MAX ≥ MIN` |
| Monthly and yearly mean-temperature statistics | Days with a valid `TEMP` in the month or year |
| Yearly temperature fluctuations | Days in the year with both a valid `TEMP` and a valid centered 15-day mean |

The analysis stops on December 31, 2024. Annual comparisons use the same calendar window for all stations. Q5 and Q6 each require at least 300 usable days for a station-year to appear in the chart.

Q3 uses `MAX > 90 °F` and `MIN < 32 °F` to count individual hot days and freezing nights. Q4 includes `MAX = 90 °F` and uses the stricter cold threshold `MIN ≤ −10 °F` to measure the duration of severe episodes. A missing date or a missing value in the field that defines the spell ends that spell. Q4 uses `TEMP` for recovery measurements.

### Measures of temperature contrast

The matching rule above uses the long-term mean. We compare how temperatures vary within each matched pair using the following measures. Each question links to its own summary table and CSV below.

- [Q1](#q1) compares medians and interquartile ranges (`Q3 − Q1`) for daily highs and lows separately. Daily ranges use the same day's `MAX` minus `MIN` when both are valid and `MAX` is at least `MIN`.
- [Q2](#q2) compares peak timing and seasonal span, the warmest minus the coldest monthly mean. Monthly means pool valid `TEMP` observations for each calendar month.
- [Q3](#q3-extreme-temperature-frequency) aggregates counts and percentages of extreme heat days (`MAX > 90°F`) and freezing nights (`MIN < 32°F`) across all valid records.
- [Q4](#q4-extreme-temperature-duration-and-spells) identifies consecutive-day spells of extreme heat (`MAX ≥ 90°F`) and extreme cold (`MIN ≤ -10°F`), computing spell duration, peak temperature, mean/total severity, and post-spell thermal recovery time.
- [Q5](#q5) takes the highest, average, and lowest daily `TEMP` for each station and calendar year. A station-year with fewer than 300 valid `TEMP` days is treated as missing.
- [Q6](#q6) takes, for each station and calendar year, the largest absolute difference between a day's `TEMP` and its centered 15-day average. A station-year with fewer than 300 usable days is treated as missing.

### Chart scales

- **Q1 and Q2** use a fixed Fahrenheit scale across all six pairs. Q2 keeps January through December in calendar order for both hemispheres.
- **Q3** uses one shared day-count scale across all pairs and both thresholds.
- **Q4** uses the same date window and Fahrenheit scale across all six pairs; its time-window and averaging controls update every subplot together. **Q5 and Q6** use common calendar-year axes and shared vertical scales across pairs.
- Each question offers an **All pairs** view and individual-pair views. Q1–Q6 retain the shared scales when switching between these views. The separate Visualization Overview displays one selected pair across questions.

See [Milestone 2](../milestone-2) for the original dataset documentation. The sections below describe how each question’s summary tables were generated.

---

## Question Methods & Data Tables

<span id="q1"></span>

### Q1: Temperature Distributions

We started with ${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`}, which has one row per station per day. We used `STATION` and `DATE` to group records by station and identify each observation day. For each station, we excluded blank values and NOAA missing-value codes (`999.9` and `9999.9`) separately for daily highs (`MAX`) and lows (`MIN`). We calculated the daily range as `MAX − MIN` on dates when both values were valid and the high was at least as large as the low.

For each station, we counted the valid days and calculated the 25th percentile, median, and 75th percentile for daily highs, daily lows, and daily ranges. We wrote one row per station and measure to ${html`<a download="q1-temperature-distributions.csv" href="${await FileAttachment("../data/q1-temperature-distributions.csv").url()}">q1-temperature-distributions.csv</a>`}, for 36 rows in total.

[Python script for Q1](https://github.com/daeunppark/sun/blob/main/scripts/summarize-temperatures.py#L77-L95)

#### Final table

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const q1Data = await FileAttachment("../data/q1-temperature-distributions.csv").csv({typed: true});
const q1Headers = {
  pair_id: "Pair",
  station_name: "Station",
  metric: "Measure",
  valid_days: "Valid days",
  q1_f: "25th percentile (°F)",
  median_f: "Median (°F)",
  q3_f: "75th percentile (°F)"
};
const q1Columns = Object.keys(q1Headers);
const q1Csv = d3.csvFormatRows([
  Object.values(q1Headers),
  ...q1Data.map(row => q1Columns.map(column => row[column]))
]);
const q1DownloadUrl = "data:text/csv;charset=utf-8," + encodeURIComponent(q1Csv);

display(Inputs.table(q1Data, {
  columns: q1Columns,
  header: q1Headers,
  rows: 6
}));
```

Download ${html`<a download="q1-temperature-distributions.csv" href="${q1DownloadUrl}">q1-temperature-distributions.csv</a>`}

<span id="q2"></span>

### Q2: Seasonal Patterns

We started with ${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`} and kept daily records from 1973 through 2024. We excluded blank and missing-value codes from daily mean temperatures before grouping valid observations (`TEMP`) by station and calendar month. Each monthly mean uses all valid daily observations for that month across the period. We also calculated each station’s long-term mean from all valid daily observations, the difference between its warmest and coldest monthly means, and the difference between long-term means within each pair. We saved 144 station-month rows to ${html`<a download="q2-monthly-temperatures.csv" href="${await FileAttachment("../data/q2-monthly-temperatures.csv").url()}">q2-monthly-temperatures.csv</a>`} and 12 station summary rows to ${html`<a download="q2-pair-baselines.csv" href="${await FileAttachment("../data/q2-pair-baselines.csv").url()}">q2-pair-baselines.csv</a>`}.

[Python script for Q2](https://github.com/daeunppark/sun/blob/main/scripts/summarize-temperatures.py#L97-L125)

#### Final tables

**Observation period: January 1, 1973 – December 31, 2024.**

##### Monthly temperatures

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const q2Monthly = await FileAttachment("../data/q2-monthly-temperatures.csv").csv({typed: true});
const q2MonthlyHeaders = {pair_id: "Pair", station_name: "Station", month: "Month", mean_temp_f: "Mean (°F)",
    valid_temp_days: "Valid days", calendar_days: "Calendar days"};
const q2MonthlyColumns = Object.keys(q2MonthlyHeaders);
const q2MonthlyCsv = d3.csvFormatRows([
  Object.values(q2MonthlyHeaders),
  ...q2Monthly.map(row => q2MonthlyColumns.map(column => row[column]))
]);
const q2MonthlyDownloadUrl = "data:text/csv;charset=utf-8," + encodeURIComponent(q2MonthlyCsv);

display(Inputs.table(q2Monthly, {
  columns: q2MonthlyColumns,
  header: q2MonthlyHeaders,
  rows: 6
}));
```

Download ${html`<a download="q2-monthly-temperatures.csv" href="${q2MonthlyDownloadUrl}">q2-monthly-temperatures.csv</a>`}

##### Station and pair summary

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const q2Baselines = await FileAttachment("../data/q2-pair-baselines.csv").csv({typed: true});
const q2BaselinesHeaders = {pair_id: "Pair", station_name: "Station", annual_baseline_f: "Long-term mean (°F)",
    baseline_gap_f: "Pair mean difference (°F)", seasonal_span_f: "Seasonal span (°F)",
    valid_temp_days: "Valid days", calendar_days: "Calendar days"};
const q2BaselinesColumns = Object.keys(q2BaselinesHeaders);
const q2BaselinesCsv = d3.csvFormatRows([
  Object.values(q2BaselinesHeaders),
  ...q2Baselines.map(row => q2BaselinesColumns.map(column => row[column]))
]);
const q2BaselinesDownloadUrl = "data:text/csv;charset=utf-8," + encodeURIComponent(q2BaselinesCsv);

display(Inputs.table(q2Baselines, {
  columns: q2BaselinesColumns,
  header: q2BaselinesHeaders,
  rows: 6
}));
```

Download ${html`<a download="q2-pair-baselines.csv" href="${q2BaselinesDownloadUrl}">q2-pair-baselines.csv</a>`}

### Q3: Extreme Temperature Frequency

#### Methodology & Data Transformations

**Observation period: January 1, 1973 – December 31, 2024.**

To evaluate how frequently each location experiences severe thermal stress, we analyzed daily temperature bounds from the merged 12-station NOAA GSOD dataset spanning 1973 through 2024 (${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`}). Regenerate the table with `npm run export:q3`.

The transformation pipeline performs the following steps:

1. **Streaming Data Ingestion & Field Mapping**: Reads ${html`<a download="gsod_all_12_stations_1973_2024.csv" href="${await FileAttachment("../data/gsod_all_12_stations_1973_2024.csv").url()}">gsod_all_12_stations_1973_2024.csv</a>`} line-by-line using a Node.js streaming interface (`readline`), mapping column headers for station identifiers (`PAIR_ID`, `STATION_ROLE`, `NAME`, `PAIR_THEME`) and daily extreme temperature readings (`MAX`, `MIN`).
2. **Missing-Value Filtering**: Identifies and excludes invalid, non-finite, and NOAA sentinel missing-value codes (`999.9` and `9999.9`). Valid daily record counters (`VALID_MAX_DAYS` and `VALID_MIN_DAYS`) track usable measurements per station.
3. **Threshold Classification**:
   - **Extremely Hot Days (`HOT_DAYS`)**: Counted for each day where daily maximum temperature strictly exceeds 90 °F (`MAX > 90°F`).
   - **Freezing Nights (`COLD_NIGHTS`)**: Counted for each day where daily minimum temperature strictly drops below 32 °F (`MIN < 32°F`).
4. **Coverage-Adjusted Percentage Normalization**: Because stations have differing numbers of operational recording days across the multi-decade window (e.g., Addis Ababa Bole International has 13,114 valid observation days compared to 18,993 days for most US stations), the script computes normalized percentages:
   - `HOT_DAY_PERCENT` = `100 * HOT_DAYS / VALID_MAX_DAYS` (rounded to 2 decimal places)
   - `COLD_NIGHT_PERCENT` = `100 * COLD_NIGHTS / VALID_MIN_DAYS` (rounded to 2 decimal places)
5. **Output Generation**: Exports the summarized station table to ${html`<a download="q3-extreme-temperatures.csv" href="${await FileAttachment("../data/q3-extreme-temperatures.csv").url()}">q3-extreme-temperatures.csv</a>`}, sorted by station pair and role.

[JavaScript for extreme temperature counts](https://github.com/daeunppark/sun/blob/main/scripts/export-q3-extremes.js)

#### Sample data table

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const extremes = await FileAttachment("../data/q3-extreme-temperatures.csv").csv({typed: true});
```

```js
display(Inputs.table(extremes, {
  columns: [
    "PAIR_ID",
    "STATION_ROLE",
    "STATION",
    "HOT_DAYS",
    "COLD_NIGHTS",
    "VALID_MAX_DAYS",
    "VALID_MIN_DAYS",
    "HOT_DAY_PERCENT",
    "COLD_NIGHT_PERCENT"
  ],
  header: {
    PAIR_ID: "Pair",
    STATION_ROLE: "Station Role",
    STATION: "Location",
    HOT_DAYS: "Hot Days (>90°F)",
    COLD_NIGHTS: "Freezing Nights (<32°F)",
    VALID_MAX_DAYS: "Valid MAX Records",
    VALID_MIN_DAYS: "Valid MIN Records",
    HOT_DAY_PERCENT: "Hot Days (%)",
    COLD_NIGHT_PERCENT: "Freezing Nights (%)"
  },
  format: {
    HOT_DAY_PERCENT: d => `${d}%`,
    COLD_NIGHT_PERCENT: d => `${d}%`
  },
  rows: 12,
}))
```

Download ${html`<a download="q3-extreme-temperatures.csv" href="${await FileAttachment("../data/q3-extreme-temperatures.csv").url()}">q3-extreme-temperatures.csv</a>`}

Extremely hot days are defined as days where daily maximum temperature exceeds 90 °F (`MAX > 90°F`). Freezing nights are defined as days where daily minimum temperature drops below 32 °F (`MIN < 32°F`). Blank, non-finite, and sentinel values (`999.9` and `9999.9`) are excluded.

### Q4: Extreme Temperature Duration & Spells

#### Methodology & Data Transformations

**Observation period: January 1, 1973 – December 31, 2024.**

To assess the duration, persistence, and recovery characteristics of extreme events, we analyzed multi-day spells of extreme temperatures across stations. Regenerate the tables with `npm run export:q4`.

The transformation pipeline performs the following steps:

1. **Cleaning and Chronological Ordering**: Parses daily dates into standardized UTC timestamps, filters missing and sentinel values (`999.9`, `9999.9`, non-numeric, or ≥ 200) for daily mean (`TEMP`), maximum (`MAX`), and minimum (`MIN`) temperatures, and sorts records chronologically per station.
2. **Consecutive Run / Spell Detection**:
   - **Extreme Heat Spell**: An unbroken sequence of consecutive calendar days where daily maximum temperature reaches or exceeds 90 °F (`MAX ≥ 90°F`).
   - **Extreme Cold Spell**: An unbroken sequence of consecutive calendar days where daily minimum temperature drops to or below -10 °F (`MIN ≤ -10°F`).
   - A spell continues only if adjacent extreme observations occur on consecutive calendar days (a 1-day step: 24 hours). Any missing day or temperature falling within normal bounds terminates the spell.
3. **Spell Intensity & Severity Quantification**:
   - **Peak Temperature (`PEAK_TEMP`)**: The maximum `MAX` recorded during a heat spell, or the minimum `MIN` recorded during a cold snap.
   - **Average Severity (`AVG_SEVERITY`)**: The average daily degrees beyond the extreme threshold: `MAX - 90°F` for heat spells, and `-10°F - MIN` for cold snaps.
   - **Total Severity (`TOTAL_SEVERITY`)**: Cumulative degree-days over the entire spell duration (the sum of daily severities).
4. **Thermal Recovery Measurement (`RECOVERY_DAYS`)**:
   - For each identified spell, the script establishes a pre-event baseline temperature using the 7-day trailing mean of `TEMP` immediately preceding the spell start date.
   - It searches up to 30 days after the spell's end date for the first day where the station's daily mean temperature returns within 2 °F of that pre-spell baseline (`|TEMP - baseline| ≤ 2°F`).
   - The elapsed calendar days from the spell end date to this return date are recorded as `RECOVERY_DAYS`.
5. **Station-Level Aggregation & Time Series Export**:
   - Computes station summary statistics by extreme event type (spell count, total extreme days, average duration, longest spell, average severity, and average recovery days).
   - Exports three distinct data artifacts:
     - ${html`<a download="q4-spell-summary.csv" href="${await FileAttachment("../data/q4-spell-summary.csv").url()}">q4-spell-summary.csv</a>`}: Summary metrics per station and extreme event type (24 rows).
     - ${html`<a download="q4-extreme-spells.csv" href="${await FileAttachment("../data/q4-extreme-spells.csv").url()}">q4-extreme-spells.csv</a>`}: Detailed event-level records for all 3,495 identified spells.
     - ${html`<a download="q4-daily-temperatures.csv" href="${await FileAttachment("../data/q4-daily-temperatures.csv").url()}">q4-daily-temperatures.csv</a>`}: Cleaned daily mean temperatures formatted for the interactive timeline visualization's multi-scale temporal windowing (day, week, month, season, year).

[JavaScript for extreme spell detection and summaries](https://github.com/daeunppark/sun/blob/main/scripts/export-q4-spells.js)

#### Sample data tables

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const spellSummary = await FileAttachment("../data/q4-spell-summary.csv").csv({typed: true});
const extremeSpells = await FileAttachment("../data/q4-extreme-spells.csv").csv({typed: true});
```

##### Station Spell Summary

**Observation period: January 1, 1973 – December 31, 2024.**

```js
display(Inputs.table(spellSummary, {
  columns: [
    "PAIR_ID",
    "STATION",
    "EXTREME_TYPE",
    "SPELL_COUNT",
    "TOTAL_EXTREME_DAYS",
    "AVG_DURATION",
    "LONGEST_SPELL",
    "AVG_SEVERITY",
    "AVG_RECOVERY"
  ],
  header: {
    PAIR_ID: "Pair",
    STATION: "Location",
    EXTREME_TYPE: "Extreme Type",
    SPELL_COUNT: "Spells",
    TOTAL_EXTREME_DAYS: "Total Days",
    AVG_DURATION: "Avg Duration (Days)",
    LONGEST_SPELL: "Longest Spell (Days)",
    AVG_SEVERITY: "Avg Severity (°F)",
    AVG_RECOVERY: "Avg Recovery (Days)"
  },
  rows: 12
}))
```

Download ${html`<a download="q4-spell-summary.csv" href="${await FileAttachment("../data/q4-spell-summary.csv").url()}">q4-spell-summary.csv</a>`}

An extreme heat spell is defined as consecutive days with daily maximum temperature reaching or exceeding 90 °F (`MAX ≥ 90°F`). An extreme cold spell is defined as consecutive days with daily minimum temperature falling to or below -10 °F (`MIN ≤ -10°F`). Recovery measures the days until daily temperature returns to within 2 °F of the pre-spell 7-day baseline.

##### Individual Extreme Spells

**Observation period: January 1, 1973 – December 31, 2024.**

```js
display(Inputs.table(extremeSpells, {
  columns: [
    "PAIR_ID",
    "STATION",
    "EXTREME_TYPE",
    "START_DATE",
    "END_DATE",
    "DURATION_DAYS",
    "PEAK_TEMP",
    "AVG_SEVERITY",
    "TOTAL_SEVERITY",
    "RECOVERY_DAYS"
  ],
  header: {
    PAIR_ID: "Pair",
    STATION: "Location",
    EXTREME_TYPE: "Extreme Type",
    START_DATE: "Start Date",
    END_DATE: "End Date",
    DURATION_DAYS: "Duration (Days)",
    PEAK_TEMP: "Peak (°F)",
    AVG_SEVERITY: "Avg Severity (°F)",
    TOTAL_SEVERITY: "Total Severity (°F-days)",
    RECOVERY_DAYS: "Recovery (Days)"
  },
  rows: 6
}))
```

Download ${html`<a download="q4-extreme-spells.csv" href="${await FileAttachment("../data/q4-extreme-spells.csv").url()}">q4-extreme-spells.csv</a>`}

```js
import {yearlyExtremes} from "./components/yearly-extremes-figure.js";
import {yearlyFluctuation} from "./components/fluctuation-figure.js";
const stationList = await FileAttachment("../data/q2-pair-baselines.csv").csv();
const daily = await FileAttachment("../data/daily-temperatures.csv").csv();
const smoothed = await FileAttachment("../data/q6-15day-average-temperatures.csv").csv();
const round2 = value => value === null ? null : +value.toFixed(2);
function tableDownload(name, headers, rows) {
  const columns = Object.keys(headers);
  const csv = d3.csvFormatRows([Object.values(headers), ...rows.map(row => columns.map(column => row[column] ?? ""))]);
  return html`<a download="${name}" href="${"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}">${name}</a>`;
}
```

<span id="q5"></span>

### Q5: Extreme Trends

We started from the same filtered records as [Q1](#q1). For each station and each day from January 1, 1973 through December 31, 2024, we took the daily mean temperature (`TEMP`), leaving the value blank when the station has no record that day or its `TEMP` is missing. We wrote one row per day and one column per station, named by its GSOD ID, to ${html`<a download="daily-temperatures.csv" href="${await FileAttachment("../data/daily-temperatures.csv").url()}">daily-temperatures.csv</a>`}, for 18,993 rows in total.

The Q5 page groups these daily values by station and calendar year. For each station-year, it counts the valid days and takes the highest, average, and lowest daily `TEMP`. A station-year with fewer than 300 valid days is treated as missing: its maximum, average, and minimum are left blank, and the chart shows a gap. This affects 30 of the 624 station-years, all at Bole International (Addis Ababa).

[Python script for the daily table](https://github.com/daeunppark/sun/blob/main/scripts/summarize-temperatures.py#L59-L65) · [JavaScript for the yearly values](https://github.com/daeunppark/sun/blob/main/src/milestone-5/components/yearly-extremes-figure.js#L15-L39)

#### Final table

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const q5Headers = {
  pair_id: "Pair",
  station_name: "Station",
  year: "Year",
  valid_days: "Valid days",
  max_f: "Maximum (°F)",
  mean_f: "Average (°F)",
  min_f: "Minimum (°F)"
};
const q5Rows = stationList.flatMap(station => yearlyExtremes(daily, [{...station, station: station.station_name}])
  .map(d => ({pair_id: station.pair_id, station_name: station.station_name, year: d.year,
    valid_days: d.valid_days, max_f: round2(d.max_f), mean_f: round2(d.mean_f), min_f: round2(d.min_f)})));

display(Inputs.table(q5Rows, {
  columns: Object.keys(q5Headers),
  header: q5Headers,
  format: {year: String},
  rows: 6
}));
```

Download ${tableDownload("q5-yearly-temperatures.csv", q5Headers, q5Rows)}

Download ${html`<a download="daily-temperatures.csv" href="${await FileAttachment("../data/daily-temperatures.csv").url()}">daily-temperatures.csv</a>`}

<span id="q6"></span>

### Q6: Temperature Fluctuations

How has day-to-day temperature fluctuation changed over time at locations with similar average temperatures?

We started from ${html`<a download="daily-temperatures.csv" href="${await FileAttachment("../data/daily-temperatures.csv").url()}">daily-temperatures.csv</a>`} (see [Q5](#q5)). For each station and day, we averaged the valid `TEMP` values in a centered 15-day window: the day itself and the 7 days on each side. Near January 1, 1973 and December 31, 2024, the window is cut off at the edge of the period. If fewer than 8 days in the window have a valid `TEMP`, the average is left blank. We wrote the averages, rounded to four decimals, to ${html`<a download="q6-15day-average-temperatures.csv" href="${await FileAttachment("../data/q6-15day-average-temperatures.csv").url()}">q6-15day-average-temperatures.csv</a>`}, which has the same layout as the daily table.

The Q6 page compares the two tables. For each station and day where both values exist, it takes the absolute difference between the daily `TEMP` and its 15-day average. For each station-year, it keeps the largest of these differences. A station-year with fewer than 300 days where both values exist is treated as missing and shown as a gap. As in Q5, this affects 30 station-years, all at Bole International. Three of them have no such days at all and do not appear in the table; the other 27 appear with a blank deviation.

[Python script for the 15-day averages](https://github.com/daeunppark/sun/blob/main/scripts/summarize-temperatures.py#L67-L74) · [JavaScript for the yearly values](https://github.com/daeunppark/sun/blob/main/src/milestone-5/components/fluctuation-figure.js#L18-L40)

#### Final table

**Observation period: January 1, 1973 – December 31, 2024.**

```js
const q6Headers = {
  pair_id: "Pair",
  station_name: "Station",
  year: "Year",
  days: "Days with both values",
  value: "Largest deviation (°F)"
};
const q6Rows = stationList.flatMap(station => yearlyFluctuation(daily, smoothed, [station])[0]
  .map(([year, d]) => ({pair_id: station.pair_id, station_name: station.station_name, year,
    days: d.days, value: round2(d.value)})));

display(Inputs.table(q6Rows, {
  columns: Object.keys(q6Headers),
  header: q6Headers,
  format: {year: String},
  rows: 6
}));
```

Download ${tableDownload("q6-yearly-largest-deviation.csv", q6Headers, q6Rows)}

Download ${html`<a download="q6-15day-average-temperatures.csv" href="${await FileAttachment("../data/q6-15day-average-temperatures.csv").url()}">q6-15day-average-temperatures.csv</a>`}
