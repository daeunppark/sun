---
toc: false
---

# Visualization Overview

<style>
  .overview-charts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .overview-charts .card {
    min-width: 0;
    margin: 0;
    padding: 10px;
  }

  .overview-charts h2 {
    margin: 0 0 6px;
    font-size: 1rem;
  }

  .overview-charts svg[viewBox] {
    display: block;
    width: 100%;
    max-height: clamp(150px, 25vh, 240px);
  }

  .overview-charts summary {
    font-size: 0.85rem;
    cursor: pointer;
  }

  @media (min-width: 1001px) and (hover: hover) and (pointer: fine) {
    .overview-charts .card {
      position: relative;
      transition: transform 160ms ease;
      transform-origin: var(--zoom-x, center) var(--zoom-y, top);
    }

    .overview-charts .card:nth-child(3n + 1) { --zoom-x: left; }
    .overview-charts .card:nth-child(3n) { --zoom-x: right; }
    .overview-charts .card:nth-child(n + 4) { --zoom-y: bottom; }

    .overview-charts .card:hover,
    .overview-charts .card:focus-within {
      z-index: 1;
      transform: scale(2);
      box-shadow: 0 8px 24px rgb(0 0 0 / 18%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .overview-charts .card { transition: none; }
  }

  @media (max-width: 1000px) {
    .overview-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 600px) {
    .overview-charts { grid-template-columns: minmax(0, 1fr); }
    .overview-charts svg[viewBox] { max-height: none; }
  }
</style>

```js
import {boxplot} from "../components/boxplot.js";
import {seasonalChart} from "../components/seasonal-chart.js";
import {extremesChart} from "../components/extreme-charts.js";
import {spellTimelineChart} from "../components/spell-charts.js";
import {spanLabels, spellTimelineData} from "../components/spell-timeline-data.js";
import {yearlyExtremes, yearlyExtremesFigure} from "../components/yearly-extremes-figure.js";
import {fluctuationFigure} from "../components/fluctuation-figure.js";
import {pairs, selectStationRows} from "../components/station-pairs.js";

const distributions = (await FileAttachment("../data/q1-temperature-distributions.csv").csv())
  .filter(d => d.metric !== "DAILY_RANGE");
const months = await FileAttachment("../data/q2-monthly-temperatures.csv").csv();
const baselines = await FileAttachment("../data/q2-pair-baselines.csv").csv();
const extremes = await FileAttachment("../data/q3-extreme-temperatures.csv").csv({typed: true});
const spellSummary = await FileAttachment("../data/q4-spell-summary.csv").csv({typed: true});
const extremeSpells = await FileAttachment("../data/q4-extreme-spells.csv").csv({typed: true});
const dailyTemps = await FileAttachment("../data/q4-daily-temperatures.csv").csv({typed: true});
const daily = await FileAttachment("../data/daily-temperatures.csv").csv();
const smoothed = await FileAttachment("../data/q6-15day-average-temperatures.csv").csv();
```

```js
const pair = view(Inputs.select(pairs, {label: "Station pair"}));
```

```js
const selected = rows => selectStationRows(rows, baselines, pair);
const stations = selected(baselines);
```

<div class="overview-charts">

<section class="card">

## [Q1: Temperature Distributions](./q1)

<div>${resize(width => boxplot(Math.max(width, 480), selected(distributions), distributions))}</div>

</section>

<section class="card">

## [Q2: Seasonal Patterns](./q2)

<div>${resize(width => seasonalChart(Math.max(width, 480), selected(months), months))}</div>

</section>

<section class="card">

## [Q3: Extreme Frequency](./q3)

<div>${resize(width => extremesChart(Math.max(width, 480), selected(extremes)))}</div>

</section>

<section class="card">

## [Q4: Extreme Duration](./q4)

<details>
<summary>Timeline settings</summary>

```js
const startYear = view(Inputs.range([1973, 2024], {value: 2021, step: 1, label: "Start year"}));
```

```js
const displaySpan = view(Inputs.select([0.25, 0.5, 1, 2, 5, 10], {value: 1, label: "Span shown", format: d => spanLabels[d]}));
```

```js
const averagingWindow = view(Inputs.select(["day", "week", "month", "season", "year"], {value: "day", label: "Averaging window"}));
```

</details>

```js
const timeline = spellTimelineData(dailyTemps, selected(spellSummary), selected(extremeSpells), {
  pairId: String(pairs.indexOf(pair) + 1), startYear, displaySpan, averagingWindow
});
```

<div>${resize(width => spellTimelineChart(Math.max(width, 480), timeline))}</div>

</section>

<section class="card">

## [Q5: Extreme Trends](./q5)

```js
const yearly = yearlyExtremes(daily, stations);
```

<div>${resize(width => yearlyExtremesFigure(Math.max(width, 480), yearly, stations))}</div>

</section>

<section class="card">

## [Q6: Temperature Fluctuations](./q6)

<div>${resize(width => fluctuationFigure(Math.max(width, 480), daily, smoothed, stations))}</div>

</section>

</div>
