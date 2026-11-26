# Sun

Team 7 · Daeun Park, Abrar Zaki, Steven Tin Sui Luo

An Observable Framework app comparing daily and seasonal temperatures for six station pairs using NOAA GSOD observations.

> **Anchor question** — *Do similar average temperatures hide different weather extremes?*

## Project Links

[Project homepage](https://daeunppark.github.io/sun/)

- [Milestone 1](https://daeunppark.github.io/sun/milestone-1)
- [Milestone 2](https://daeunppark.github.io/sun/milestone-2)
- [Milestone 4: Final project](https://daeunppark.github.io/sun/milestone-4)
- [Milestone 3](https://daeunppark.github.io/sun/milestone-3)

## Run locally

With Node.js 22.22.2 (22.x) or Node.js 24.15.0 or later:

```sh
npm ci
npm run dev
```

Open [the final project overview](http://localhost:3000/milestone-4), then choose Q1–Q6. Each page includes its D3 visualization, interpretation, answer, methods, and source code. Run `npm run build` to generate the static site in `dist/`.

Question pages follow [the shared template](templates/milestone-4/question.md) and use `src/milestone-4/question.css` for consistent layout and styling. Each of Q1–Q6 applies the same structure: research question and motivation, interactive D3 chart, description, direct answer, methods and limitations, and source and credits. The question-specific data and chart implementations are in `src/milestone-4/` and `src/milestone-4/components/`.

## Milestone 4 scope and limitations

The final project overview connects the introduction, six research questions, methods, and disclosures. Q3 displays raw event counts; consult the documented rates when coverage differs. Q4 uses a more severe cold threshold than Q3. Q5 shows descriptive annual series without a fitted trend or significance test. Q6 uses the annual largest absolute departure from a centered 15-day average rather than raw day-to-day changes. Missing observations and coverage rules are documented on each question page and in Data & Methods.

## Dataset

This project uses daily observations from NOAA’s [Global Surface Summary of the Day (GSOD) archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/), organized by year. More information about the dataset is available on [Data.gov](https://catalog.data.gov/dataset/global-surface-summary-of-the-day-gsod).

[Data & Methods](https://daeunppark.github.io/sun/milestone-4/data-methods) documents how we compiled the 12-station dataset, matched stations by long-term mean temperature, and checked daily coverage from 1973 through 2024. It also explains how we handled missing observations and defined extreme temperatures.

[Question Methods & Data Tables](https://daeunppark.github.io/sun/milestone-4/data-methods#question-methods-and-data-tables) describes how we calculated each result and provides summary tables and CSV files for Q1–Q6.

## AI Disclosure

**Daeun Park** used OpenAI Codex (GPT-6.1 Sol) to help implement the Q1 and Q2 visualizations from her sketches and specifications, organize the Observable Framework app, and draft the methods and disclosure pages. Codex also helped refactor shared chart code, checked data consistency, and verified the local build. For the final polish, Codex helped standardize the six question pages, improve chart labels and accessibility, and clarify interpretations and limitations. Daeun supplied the visualization sketches and project materials and directed the implementation and revisions.

**Abrar Zaki** used OpenAI ChatGPT (GPT-6.1 Sol) for targeted help with preparing data for Q3 and Q4, wiring Q3’s station-pair selector to the chart, and implementing Q4’s timeline controls and spell shading. ChatGPT also helped adapt the JavaScript and Markdown to Observable Framework and troubleshoot integration issues. Abrar directed the Q3 and Q4 work and used ChatGPT for these specific implementation tasks.

**Steven Tin Sui Luo** used Anthropic Claude Code (Claude Fable 5.2) to implement the data processing and D3 charts for Q5 and Q6. Steven supplied the detailed processing and chart specifications and wrote the Q5 and Q6 analyses himself. Claude Code generated the implementation from those specifications.

See [AI Disclosure](https://daeunppark.github.io/sun/milestone-4/ai-use) on the project website.
