---
title: Team SUN
---

<h1><a href="https://brightspace.nyu.edu/d2l/home/625960" title="Information Visualization">Information Visualization</a> · Fall 2026</h1>

## Team Members

- **Daeun Park** · [dp4488@nyu.edu](mailto:dp4488@nyu.edu)
- **Steven Luo** · [sl9148@nyu.edu](mailto:sl9148@nyu.edu)
- **Abrar Zaki** · [az3911@nyu.edu](mailto:az3911@nyu.edu)

## Dataset

This project uses daily observations from NOAA’s [Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/), organized by year. More information about the dataset is available on [Data.gov](https://catalog.data.gov/dataset/global-surface-summary-of-the-day-gsod).

We use daily records from 12 weather stations from 1973 through 2024. We group the stations into six pairs whose long-term mean temperatures differ by at most 2 °F, then compare their daily temperature distributions, seasonal patterns, extremes, and changes over time.

See [Data & Methods](./milestone-5/data-methods) for the merged dataset, station IDs and coverage, missing-data rules, and the calculation methods and summary tables for Q1–Q6.

## AI Disclosure

**Daeun Park** used OpenAI Codex (GPT-6.1 Sol) to help implement the Q1 and Q2 visualizations from her sketches and specifications, organize the Observable Framework app, and draft the methods and disclosure pages. Codex also helped refactor shared chart code, checked data consistency, and verified the local build. Daeun supplied the visualization sketches and project materials and directed the implementation and revisions.

**Abrar Zaki** used OpenAI ChatGPT (GPT-6.1 Sol) for targeted help with preparing data for Q3 and Q4, wiring Q3’s station-pair selector to the chart, and implementing Q4’s timeline controls and spell shading. ChatGPT also helped adapt the JavaScript and Markdown to Observable Framework and troubleshoot integration issues. Abrar directed the Q3 and Q4 work and used ChatGPT for these specific implementation tasks.

**Steven Tin Sui Luo** used Anthropic Claude Code (Claude Opus 5.5) to implement the data processing and D3 charts for Q5 and Q6. Steven supplied the detailed processing and chart specifications and wrote the Q5 and Q6 analyses himself. The content of this report was taken from the various parts of the Observable notebook, while Claude Code was used to aid the structuring of this report. He used a PowerPoint template and designed the structure of the poster manually. He also proposed the addition of “Key Figures” variants in the Observable site to render concise versions of the figures for the poster. Claude Code was used to transfer the content from the Observable site onto the poster.

See [AI Disclosure](./milestone-5/ai-use) for each contributor’s role and the scope of AI assistance.
