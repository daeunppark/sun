# Sun

Team 7 · Daeun Park, Abrar Zaki, Steven Tin Sui Luo

An Observable Framework app comparing daily and seasonal temperatures for six station pairs using NOAA GSOD observations.

> **Anchor question** — *Do similar average temperatures hide different weather extremes?*

## Project Links

[Project homepage](https://daeunppark.github.io/sun/)

Milestones:

- [Milestone 1](https://daeunppark.github.io/sun/milestone-1) · [M1 tag](https://github.com/daeunppark/sun/tree/M1)
- [Milestone 2](https://daeunppark.github.io/sun/milestone-2) · [M2 tag](https://github.com/daeunppark/sun/tree/M2)
- [Milestone 3](https://daeunppark.github.io/sun/milestone-3) · [M3 tag](https://github.com/daeunppark/sun/tree/M3)
- [Milestone 4](https://daeunppark.github.io/sun/milestone-4/intro) · [M4 tag](https://github.com/daeunppark/sun/tree/M4)
- [Milestone 5](https://daeunppark.github.io/sun/milestone-5/intro) · M5 tag (TODO)

M1 and M2 tags preserve the repository snapshots before their respective deadlines. Their reports and website pages were added to the cumulative repository in commit [`0230aab`](https://github.com/daeunppark/sun/commit/0230aabb96682aad0c9a271bbf8443def6daf778).

## Run locally

With Node.js 22.22.2 (22.x) or Node.js 24.15.0 or later:

```sh
npm ci
npm run dev
```

## Dataset

This project uses daily observations from NOAA’s [Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/), organized by year. More information about the dataset is available on [Data.gov](https://catalog.data.gov/dataset/global-surface-summary-of-the-day-gsod).

[Data & Methods](https://daeunppark.github.io/sun/milestone-5/data-methods) documents how we compiled the 12-station dataset, matched stations by long-term mean temperature, and checked daily coverage from 1973 through 2024. It also explains how we handled missing observations and defined extreme temperatures.

[Question Methods & Data Tables](https://daeunppark.github.io/sun/milestone-5/data-methods#question-methods-and-data-tables) describes how we calculated each result and provides summary tables and CSV files for Q1–Q6.

## Data processing pipeline

See [Data & Methods](https://daeunppark.github.io/sun/milestone-5/data-methods) for detailed preparation methods, missing-data rules, and calculations for Q1–Q6.

1. **Prepare the raw data.** The GSOD collection and collation pipeline lives under [scripts](src/data/gsod/scripts/) (see [README.md](src/data/gsod/README.md) for details):
   - [screen_stations.py](src/data/gsod/scripts/screen_stations.py) screens NOAA’s [`isd-history.csv`](src/data/gsod/isd-history.csv) catalog for continuous-coverage candidate stations.
   - [download_all_pairs.py](src/data/gsod/scripts/download_all_pairs.py) downloads the annual NOAA GSOD CSVs for the 12 selected stations and combines each station’s files.
   - [collate_all_csvs.py](src/data/gsod/scripts/collate_all_csvs.py) harmonizes columns, preserves original units and missing-value flags (`999.9` / `9999.9`), and prepends `PAIR_ID`, `PAIR_THEME`, and `STATION_ROLE` into the collated dataset ([gsod_all_12_stations_1973_2025.csv](src/data/gsod/gsod_all_12_stations_1973_2025.csv)).

   Both the [raw 1973–2024 station files](src/files/noaa-gsod-12-stations-1973-2024.zip) and the [1973–2024 merged dataset](src/data/gsod_all_12_stations_1973_2024.csv) used by the Q1–Q6 dashboard scripts are included in the repository; use the merged 1973–2024 dataset for the steps below.

2. **Install dependencies.** Install Python 3 and Node.js 22.22.2 (22.x) or Node.js 24.15.0 or later. No additional Python packages are required. From the repository root, run:

   ```sh
   npm ci
   ```

3. **Generate Q1–Q2 summaries and Q5–Q6 daily tables.**

   ```sh
   python3 scripts/summarize-temperatures.py src/data/gsod_all_12_stations_1973_2024.csv
   ```

4. **Generate Q3 extreme-temperature counts and percentages.**

   ```sh
   npm run export:q3
   ```

5. **Generate Q4 extreme spells, summaries, and timeline data.**

   ```sh
   npm run export:q4
   ```

6. **Run the visualizations.** The processing scripts overwrite nine generated CSV files in `src/data/`. The chart code calculates Q5 yearly statistics and Q6 yearly largest deviations from the daily tables. Start the preview and open the URL printed in the terminal:

   ```sh
   npm run dev
   ```

   To generate the production site in `dist/`, run:

   ```sh
   npm run build
   ```

## Report (TODO)

[Download report (PDF)](https://github.com/daeunppark/sun/raw/refs/heads/main/milestone-4-report.pdf)

## AI Disclosure

**Daeun Park** created the visualization sketches and supplied the chart specifications and project materials for Q1–Q2, guiding the presentation of temperature distributions and seasonal patterns. She directed the Framework site’s implementation and revisions, including milestone navigation, the landing page, legend placement, and Milestone 5’s click-to-enlarge charts, popup controls, and viewing instructions. OpenAI Codex (GPT-6.1 Sol) assisted with implementation, documentation drafts, site revisions, and build checks.

**Abrar Zaki** directed the Q3–Q4 work on extreme-temperature frequency and duration, identified the data-preparation and interaction tasks requiring support, and directed the integration of Q3’s station-pair selector and Q4’s timeline controls and spell shading into Observable Framework. OpenAI ChatGPT (GPT-6.1 Sol) provided targeted help with data preparation, interactive features, and integration.

**Steven Tin Sui Luo** supplied the detailed processing and chart specifications for Q5–Q6 and wrote their analyses himself, explaining the observed extreme-trend and temperature-fluctuation patterns. His specifications guided the processing requirements and chart behavior. Anthropic Claude Code (Claude Opus 5.5) assisted with processing and D3 implementation and helped structure the report from notebook content.

See [AI Disclosure](https://daeunppark.github.io/sun/milestone-5/ai-use) on the project website.
