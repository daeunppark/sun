# Sun

Team 7 · Daeun Park, Abrar Zaki, Steven Tin Sui Luo

An Observable Framework app comparing daily and seasonal temperatures for six station pairs using NOAA GSOD observations.

> **Anchor question** — *Do similar average temperatures hide different weather extremes?*

## Project Links

[Project homepage](https://daeunppark.github.io/sun/)

- [Milestone 1](https://daeunppark.github.io/sun/milestone-1)
- [Milestone 2](https://daeunppark.github.io/sun/milestone-2)
- [Milestone 3](https://daeunppark.github.io/sun/milestone-3)

## Run locally

To preview this Observable Framework app locally, use Node.js 18 or later and run the following commands from the repository root.

```sh
npm ci
npm run dev
```

## Dataset

This project uses daily observations from NOAA’s [Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/), organized by year. More information about the dataset is available on [Data.gov](https://catalog.data.gov/dataset/global-surface-summary-of-the-day-gsod).

[Data & Methods](https://daeunppark.github.io/sun/milestone-3/data-methods) documents how we compiled the 12-station dataset, matched stations by long-term mean temperature, and checked daily coverage from 1973 through 2024. It also explains how we handled missing observations and defined extreme temperatures.

[Question Methods & Data Tables](https://daeunppark.github.io/sun/milestone-3/data-methods#question-methods-and-data-tables) describes how we calculated each result and provides summary tables and CSV files for Q1–Q6.

## AI Disclosure

- **Daeun Park** — OpenAI Codex (GPT-6.1 Sol) for Q1–Q2 visualization review and project-wide support with Observable Framework, documentation, and build verification.
- **Abrar Zaki** — OpenAI ChatGPT (GPT-6.1 Sol) for Q3–Q4 data preparation and interactive chart features.
- **Steven Tin Sui Luo** — Anthropic Claude Code (Claude Fable 5.2) for Q5–Q6 data processing and D3 chart implementation.

See [AI Disclosure](https://daeunppark.github.io/sun/milestone-3/ai-use) for each contributor’s role and the scope of AI assistance.
