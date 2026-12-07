import * as d3 from "npm:d3";
import { chartFrame } from "./chart-frame.js";
import { chartSvg } from "./chart-svg.js";

import { createLegend, legendItem, stationColors as colors } from "./chart-utils.js";
export function boxplot(width, selectedDistributions, allDistributions) {
  const height = 360;
  const axisY = height - 48;
  const plotRight = width - 20;
  const measureLabel = (distribution) =>
    `${distribution.station} · ${distribution.metric}`;
  const measureScale = d3
    .scaleBand(selectedDistributions.map(measureLabel), [30, axisY])
    .padding(0.45);
  const left = Math.max(
    92,
    d3.max(selectedDistributions, (distribution) => measureLabel(distribution).length) *
      5.6 +
      10,
  );
  const temperatureScale = d3
    .scaleLinear(
      [
        d3.min(allDistributions, (distribution) => +distribution.whisker_low_f),
        d3.max(allDistributions, (distribution) => +distribution.whisker_high_f),
      ],
      [left, plotRight],
    )
    .nice();
  const stationColor = d3.scaleOrdinal(
    [...new Set(selectedDistributions.map((distribution) => distribution.station))],
    colors,
  );
  const svg = chartSvg(width, height, "Boxplots of daily high and low temperatures");

  svg
    .append("text")
    .attr("x", 8)
    .attr("y", 14)
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Station · daily measure (MAX / MIN)");

  // Draw the shared temperature axis and the labels for the selected pair.
  svg
    .append("g")
    .attr("transform", `translate(0,${axisY})`)
    .call(d3.axisBottom(temperatureScale).ticks(6));
  svg
    .append("g")
    .attr("transform", `translate(${left},0)`)
    .call(d3.axisLeft(measureScale));
  // Each row supplies the whiskers, quartiles, and median for one station and measure.
  const boxes = svg
    .selectAll("g.box")
    .data(selectedDistributions)
    .join("g")
    .attr("class", "box")
    .attr(
      "transform",
      (distribution) =>
        `translate(0,${measureScale(measureLabel(distribution)) + measureScale.bandwidth() / 2})`,
    )
    .attr("stroke", (distribution) => stationColor(distribution.station));
  boxes
    .append("line")
    .attr("x1", (distribution) => temperatureScale(+distribution.whisker_low_f))
    .attr("x2", (distribution) => temperatureScale(+distribution.whisker_high_f));
  for (const field of ["whisker_low_f", "whisker_high_f"]) {
    boxes
      .append("line")
      .attr("x1", (distribution) => temperatureScale(+distribution[field]))
      .attr("x2", (distribution) => temperatureScale(+distribution[field]))
      .attr("y1", -5)
      .attr("y2", 5);
  }
  boxes
    .append("rect")
    .attr("x", (distribution) => temperatureScale(+distribution.q1_f))
    .attr("y", -9)
    .attr("height", 18)
    .attr(
      "width",
      (distribution) =>
        temperatureScale(+distribution.q3_f) - temperatureScale(+distribution.q1_f),
    )
    .attr("fill", (distribution) => stationColor(distribution.station))
    .attr("fill-opacity", 0.23);
  boxes
    .append("line")
    .attr("x1", (distribution) => temperatureScale(+distribution.median_f))
    .attr("x2", (distribution) => temperatureScale(+distribution.median_f))
    .attr("y1", -9)
    .attr("y2", 9)
    .attr("stroke-width", 2);
  boxes
    .append("title")
    .text(
      (distribution) =>
        `${measureLabel(distribution)}: median ${distribution.median_f} °F` +
        ` · ${distribution.valid_days} valid days`,
    );
  svg
    .append("text")
    .attr("x", width - 8)
    .attr("y", height - 7)
    .attr("text-anchor", "end")
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Temperature (°F)");
  const root = d3.create("div");
  const legend = createLegend(root);
  for (const station of stationColor.domain()) {
    legendItem(legend, stationColor(station), null, station);
  }
  root.node().append(svg.node());
  return chartFrame(
    root.node(),
    "Daily high and low temperature distributions",
    "Daily high and low temperatures, 1973–2024",
  );
}
