---
toc: false
---

# Visualization Overview

<p class="overview-instructions">Choose a station pair to compare all six charts. Click a chart to enlarge it.</p>

<style>
  .overview-instructions { max-width: none; }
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

  .chart-preview { cursor: zoom-in; }
  .chart-icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--theme-foreground-faintest);
    border-radius: 8px;
    background: var(--theme-background);
    color: var(--theme-foreground);
    cursor: pointer;
  }
  .chart-icon-button:hover { background: var(--theme-background-alt); }
  .overview-charts .chart-icon-button svg { width: 20px; height: 20px; }
  .chart-dialog > h2 { padding-right: 48px; }
  .chart-dialog .chart-close { position: absolute; top: 10px; right: 10px; }
  .chart-dialog {
    box-sizing: border-box;
    width: min(1100px, 94vw);
    max-width: 94vw;
    max-height: 90dvh;
    padding: 20px;
    border: 1px solid var(--theme-foreground-faintest);
    border-radius: 10px;
    background: var(--theme-background);
    color: var(--theme-foreground);
    box-shadow: 0 8px 32px rgb(0 0 0 / 25%);
    overflow: auto;
  }
  .chart-dialog::backdrop { background: rgb(0 0 0 / 45%); }
  .overview-charts .chart-dialog svg[viewBox] { max-height: none; height: auto; }
  .chart-preview:focus-visible,
  .chart-popup button:focus-visible {
    outline: 3px solid var(--theme-foreground-focus);
    outline-offset: 3px;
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
import {chartPopup} from "./components/chart-popup.js";
import {boxplot} from "./components/boxplot.js";
import {seasonalChart} from "./components/seasonal-chart.js";
import {extremesChart} from "./components/extreme-charts.js";
import {spellTimelineChart} from "./components/spell-charts.js";
import {spanLabels, spellTimelineData} from "./components/spell-timeline-data.js";
import {yearlyExtremes, yearlyExtremesFigure} from "./components/yearly-extremes-figure.js";
import {fluctuationFigure} from "./components/fluctuation-figure.js";
import {pairs, selectStationRows} from "./components/station-pairs.js";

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

${chartPopup(resize(width => boxplot(Math.max(width, 480), selected(distributions), distributions)), "Q1: Temperature Distributions")}

</section>

<section class="card">

## [Q2: Seasonal Patterns](./q2)

${chartPopup(resize(width => seasonalChart(Math.max(width, 480), selected(months), months)), "Q2: Seasonal Patterns")}

</section>

<section class="card">

## [Q3: Extreme Frequency](./q3)

${chartPopup(resize(width => extremesChart(Math.max(width, 480), selected(extremes))), "Q3: Extreme Frequency")}

</section>

<section class="card">

## [Q4: Extreme Duration](./q4)

```js
const startYearInput = Inputs.range([1973, 2024], {value: 2021, step: 1, label: "Start year"});
const displaySpanInput = Inputs.select([0.25, 0.5, 1, 2, 5, 10], {value: 1, label: "Span shown", format: d => spanLabels[d]});
const averagingWindowInput = Inputs.select(["day", "week", "month", "season", "year"], {value: "day", label: "Averaging window"});
const timelineControls = html`<div class="timeline-settings"><h3>Timeline settings</h3>${startYearInput}${displaySpanInput}${averagingWindowInput}</div>`;
const timelinePopup = chartPopup(document.createElement("div"), "Q4: Extreme Duration", timelineControls);
```

```js
const startYear = Generators.input(startYearInput);
```

```js
const displaySpan = Generators.input(displaySpanInput);
```

```js
const averagingWindow = Generators.input(averagingWindowInput);
```

```js
const timeline = spellTimelineData(dailyTemps, selected(spellSummary), selected(extremeSpells), {
  pairId: String(pairs.indexOf(pair) + 1), startYear, displaySpan, averagingWindow
});
```

```js
// Update the chart without replacing the open popup or its controls.
timelinePopup.updateChart(resize(width => spellTimelineChart(Math.max(width, 480), timeline)));
```

${timelinePopup}

</section>

<section class="card">

## [Q5: Extreme Trends](./q5)

```js
const yearly = yearlyExtremes(daily, stations);
```

${chartPopup(resize(width => yearlyExtremesFigure(Math.max(width, 480), yearly, stations)), "Q5: Extreme Trends")}

</section>

<section class="card">

## [Q6: Temperature Fluctuations](./q6)

${chartPopup(resize(width => fluctuationFigure(Math.max(width, 480), daily, smoothed, stations)), "Q6: Temperature Fluctuations")}

</section>

</div>
