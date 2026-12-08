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
- [Milestone 5](https://daeunppark.github.io/sun/milestone-5/intro) · [M5 tag](https://github.com/daeunppark/sun/tree/M5)

M1 and M2 tags preserve the repository snapshots before their respective deadlines. Their reports and website pages were added to the cumulative repository in commit [`0230aab`](https://github.com/daeunppark/sun/commit/0230aabb96682aad0c9a271bbf8443def6daf778).

## Poster

[Download poster (PDF)](https://github.com/daeunppark/sun/raw/refs/heads/main/poster.pdf)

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

See [Data & Methods](https://daeunppark.github.io/sun/milestone-5/data-methods) for calculations and [README.md](src/data/gsod/README.md) for the raw-data workflow. Script links open source code; data links below download files.

1. **Install dependencies.** Use Python 3 and Node.js 22.22.2 (22.x) or Node.js 24.15.0 or later. No additional Python packages are required. Run commands from the repository root:

   ```sh
   npm ci
   ```

2. **Prepare the input data.** The collection [scripts](src/data/gsod/scripts/) cover 1973–2025:

   | Script | Purpose |
   | --- | --- |
   | [screen_stations.py](src/data/gsod/scripts/screen_stations.py) | Evaluate candidate stations. The station catalog is provided as `isd-history.csv`. |
   | [download_all_pairs.py](src/data/gsod/scripts/download_all_pairs.py) | Download annual NOAA files for the selected 12 stations and combine each station’s records. |
   | [collate_all_csvs.py](src/data/gsod/scripts/collate_all_csvs.py) | Merge station records and add `PAIR_ID`, `PAIR_THEME`, and `STATION_ROLE`, preserving original units and missing-value flags. |

   Available data downloads:

   - [isd-history.csv](https://github.com/daeunppark/sun/raw/refs/heads/main/src/data/gsod/isd-history.csv) — station catalog.
   - [gsod_all_12_stations_1973_2025.csv](https://github.com/daeunppark/sun/raw/refs/heads/main/src/data/gsod/gsod_all_12_stations_1973_2025.csv) — original collection output.
   - [noaa-gsod-12-stations-1973-2024.zip](https://github.com/daeunppark/sun/raw/refs/heads/main/src/files/noaa-gsod-12-stations-1973-2024.zip) — raw annual files for the dashboard period.
   - [gsod_all_12_stations_1973_2024.csv](https://github.com/daeunppark/sun/raw/refs/heads/main/src/data/gsod_all_12_stations_1973_2024.csv) — merged input used in the following steps; keep it in `src/data/`.

   The dashboard uses the included 1973–2024 input, not the original 1973–2025 collection output.

3. **Generate chart data.** These scripts overwrite nine generated CSV files in `src/data/`:

   | Script | Output used by |
   | --- | --- |
   | [summarize-temperatures.py](scripts/summarize-temperatures.py) | Q1–Q2 summaries and Q5–Q6 daily tables |
   | [export-q3-extremes.js](scripts/export-q3-extremes.js) | Q3 counts and percentages |
   | [export-q4-spells.js](scripts/export-q4-spells.js) | Q4 spells, summaries, and timeline data |

   ```sh
   python3 scripts/summarize-temperatures.py src/data/gsod_all_12_stations_1973_2024.csv
   npm run export:q3
   npm run export:q4
   ```

4. **Preview or build the visualizations.**

   ```sh
   npm run dev
   ```

   Open the URL printed in the terminal. For a production build in `dist/`, run `npm run build`.

## Report

[Download final report (PDF)](https://github.com/daeunppark/sun/raw/refs/heads/main/final-report.pdf)

Earlier version: [Milestone 4 report (PDF)](https://github.com/daeunppark/sun/raw/refs/heads/main/milestone-4-report.pdf)

## AI Disclosure

**Daeun Park** created the visualization sketches and supplied the chart specifications and project materials for Q1–Q2, guiding the presentation of temperature distributions and seasonal patterns. She directed the Framework site’s implementation and revisions, including milestone navigation, the landing page, legend placement, and Milestone 5’s click-to-enlarge charts, popup controls, and viewing instructions. OpenAI Codex (GPT-6.1 Sol) assisted with implementation, documentation drafts, site revisions, and build checks.

**Abrar Zaki** directed the Q3–Q4 work on extreme-temperature frequency and duration, identified the data-preparation and interaction tasks requiring support, and directed the integration of Q3’s station-pair selector and Q4’s timeline controls and spell shading into Observable Framework. OpenAI ChatGPT (GPT-6.1 Sol) provided targeted help with data preparation, interactive features, and integration.

**Steven Tin Sui Luo** supplied the detailed processing and chart specifications for Q5–Q6 and wrote their analyses himself, explaining the observed extreme-trend and temperature-fluctuation patterns. His specifications guided the processing requirements and chart behavior. Anthropic Claude Code (Claude Opus 5.5) assisted with processing and D3 implementation and helped structure the report from notebook content. He proposed the “Key Figures” views, which render concise versions of the charts for the poster, and specified their highlighted pairs and note cards; Claude Code implemented them and, at his direction, added the year ranges and values to the Q5–Q6 findings. He designed the poster’s structure manually from a PowerPoint template, and Claude Code transferred the content from the site onto the poster. He synthesized the final report, with Claude Code helping to update it from the Milestone 4 report.

See [AI Disclosure](https://daeunppark.github.io/sun/milestone-5/ai-use) on the project website.
