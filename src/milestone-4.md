---
title: Milestone 4 · Sun
style: milestone-4/question.css
---

<div class="question-kicker">Team SUN · Milestone 4 · 1973–2024</div>

# Similar averages. Different extremes.

<p class="question-prompt">Do similar average temperatures hide different weather extremes?</p>

A long-term average can make two places look alike while concealing very different exposure to heat, cold, and persistent extreme events. We compare six pairs of weather stations whose long-term means differ by less than 0.5 °F, using NOAA GSOD observations from 1973–2024.

**Team 7:** Daeun Park, Abrar Zaki, and Steven Tin Sui Luo.

[Project introduction](./milestone-4/intro) · [Data & Methods](./milestone-4/data-methods) · [AI Disclosure](./milestone-4/ai-use)

## Follow the questions

Start with the shape of daily temperatures, then follow the seasonal cycle, event frequency and persistence, and changes through time. Each question includes an interactive D3 visualization, an explanation of what it shows, an answer, and methods and limitations.

| Step | Research question | Visualization |
| --- | --- | --- |
| [01 · Distributions](./milestone-4/q1) | How do daily high and low temperature distributions differ? | Paired boxplots with a common temperature scale |
| [02 · Seasons](./milestone-4/q2) | How do monthly temperature patterns differ? | Monthly temperature curves |
| [03 · Frequency](./milestone-4/q3) | How often do locations experience extremely hot days or freezing nights? | Paired counts of threshold crossings |
| [04 · Duration](./milestone-4/q4) | When extremes occur, how long do they last? | Temperature timeline with shaded extreme spells |
| [05 · Trends](./milestone-4/q5) | How have annual extremes and averages changed within pairs? | Annual high, average, and low daily-mean series |
| [06 · Fluctuations](./milestone-4/q6) | How has short-term temperature fluctuation changed? | Annual largest departures from centered 15-day averages |

[Start with Q1 →](./milestone-4/q1) · [Compare all six charts](./milestone-4/visualization-overview)

## What the comparisons reveal

Similar means conceal important differences in the distribution and persistence of temperature extremes. Arcata’s middle 50% of daily highs spans 55.9–64.0 °F, while Des Moines spans 46.0–82.0 °F. Tucson records hot days on 43.01% of valid maximum-temperature observations, compared with 20.93% in New Orleans; its heat spells also last longer on average (17.5 versus 7.9 days).

These are descriptive station comparisons. They show how the experience of temperature can differ despite similar averages; they do not isolate the causes of the differences or establish statistically significant trends.

## Read the evidence carefully

Q3 uses daily maxima above 90 °F and minima below 32 °F. Q4 uses maxima at least 90 °F and minima at most −10 °F to identify spells. Q5 summarizes daily mean temperatures, and Q6 measures annual largest departures from centered 15-day averages. These measures answer different questions and should not be treated as interchangeable.

Missing data can affect comparisons, particularly for Addis Ababa. Q3’s bars show counts rather than coverage-adjusted rates. Q5 does not include regression or uncertainty intervals. See each question’s methods section for its scope and limitations, plus [Data & Methods](./milestone-4/data-methods) for source tables and downloads.

## Access and reproducibility

Use the station-pair selectors to compare locations; Q4 also lets you change the time window and aggregation. On narrow screens, charts scroll horizontally to preserve readable labels. Each question provides its D3 source and links to its data and calculation methods.

To run locally, use `npm ci` followed by `npm run dev` and open `/milestone-4`. `npm run build` generates the static site. The [repository README](https://github.com/daeunppark/sun#readme) provides setup instructions and the reusable question template.
