import * as d3 from "npm:d3";
import { chartFrame } from "./chart-frame.js";

import { chartSvg } from "./chart-svg.js";
import {
  createLegend,
  legendItem,
  minValidDays,
  stationColors as colors,
  stationDashes as stationDashPatterns,
  yearAxes,
} from "./chart-utils.js";
const margin = { top: 24, right: 20, bottom: 40, left: 48 };
const height = 360;

// For each station and year: the largest |daily TEMP - 15-day average| over days where both exist.
export function yearlyFluctuation(daily, smoothed, stations) {
  return stations.map(({ station_id: stationId }) => {
    // The daily and smoothed tables share the same row order.
    const usableDayIndices = d3.range(daily.length).filter((index) => {
      return daily[index][stationId] !== "" && smoothed[index][stationId] !== "";
    });

    return d3.rollups(
      usableDayIndices,
      (dayIndices) => {
        const hasEnoughDays = dayIndices.length >= minValidDays;
        const largestDeviation = hasEnoughDays
          ? d3.max(dayIndices, (index) =>
              Math.abs(daily[index][stationId] - smoothed[index][stationId]),
            )
          : null;

        return { days: dayIndices.length, value: largestDeviation };
      },
      (index) => Number(daily[index].date.slice(0, 4)),
    );
  });
}

export function fluctuationFigure(
  width,
  daily,
  smoothed,
  stations,
  { series, deviationDomain } = {},
) {
  const firstYear = Number(daily[0].date.slice(0, 4));
  const lastYear = Number(daily.at(-1).date.slice(0, 4));
  const years = d3.range(firstYear, lastYear + 1);
  const stationSeries = (series ?? yearlyFluctuation(daily, smoothed, stations)).map(
    (rows) => {
      const byYear = new Map(rows);
      return years.map((year) => ({ year, value: byYear.get(year)?.value ?? null }));
    },
  );
  const yearScale = d3.scaleLinear(
    [firstYear, lastYear],
    [margin.left, width - margin.right],
  );
  const deviationScale = d3
    .scaleLinear(deviationDomain ?? [0, d3.max(stationSeries.flat(), (d) => d.value)], [
      height - margin.bottom,
      margin.top,
    ])
    .nice();

  const root = d3.create("div").style("display", "grid").style("gap", "12px");
  const legend = createLegend(root);
  stations.forEach((station, i) => {
    legendItem(legend, colors[i], stationDashPatterns[i], station.station);
  });
  const label =
    `Yearly temperature departures at ` +
    `${stations.map((d) => d.station).join(" and ")}, ${firstYear}–${lastYear}`;
  const svg = chartSvg(width, height, label);
  root.node().append(svg.node());
  yearAxes(svg, {
    width,
    height,
    margin,
    yearScale,
    valueScale: deviationScale,
    valueLabel: "Largest absolute deviation (°F)",
    yearLabelOffset: 6,
  });

  const line = d3
    .line()
    .defined((d) => d.value !== null)
    .x((d) => yearScale(d.year))
    .y((d) => deviationScale(d.value));
  stationSeries.forEach((yearlyValues, stationIndex) => {
    svg
      .append("path")
      .attr("d", line(yearlyValues))
      .attr("fill", "none")
      .attr("stroke", colors[stationIndex])
      .attr("stroke-dasharray", stationDashPatterns[stationIndex])
      .attr("stroke-width", 2);
    // Dots keep a year visible even when both its neighbours are gaps.
    svg
      .append("g")
      .attr("fill", colors[stationIndex])
      .selectAll("circle")
      .data(yearlyValues.filter((record) => record.value !== null))
      .join("circle")
      .attr("cx", (d) => yearScale(d.year))
      .attr("cy", (d) => deviationScale(d.value))
      .attr("r", 2.5)
      .append("title")
      .text(
        (d) =>
          `${stations[stationIndex].station}, ${d.year}: ` +
          `${d.value.toFixed(2)} °F largest deviation`,
      );
  });

  return chartFrame(
    root.node(),
    "Yearly largest deviation of daily temperature from its 15-day average",
    "Annual largest temperature departures, 1973–2024",
  );
}
