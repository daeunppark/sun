import * as d3 from "npm:d3";
import { chartFrame } from "./chart-frame.js";
import { chartSvg } from "./chart-svg.js";

import { stationColors as colors } from "./chart-utils.js";
const monthName = d3.utcFormat("%b");
const monthLabel = (month) => monthName(new Date(Date.UTC(2000, month - 1, 1)));

export function seasonalChart(width, selectedMonths, allMonths) {
  const height = 360;
  const plotLeft = 47;
  const plotRight = width - 24;
  const plotTop = 42;
  const plotBottom = 301;
  const monthScale = d3.scalePoint(d3.range(1, 13), [plotLeft, plotRight]);
  const temperatureScale = d3
    .scaleLinear(
      d3.extent(allMonths, (observation) => +observation.mean_temp_f),
      [plotBottom, plotTop],
    )
    .nice();
  const monthsByStation = [
    ...d3.group(selectedMonths, (observation) => observation.station),
  ];
  const svg = chartSvg(width, height, "Monthly mean temperature by station");
  svg
    .append("g")
    .attr("transform", `translate(0,${plotBottom})`)
    .call(
      d3
        .axisBottom(monthScale)
        .tickValues(width < 430 ? [1, 3, 5, 7, 9, 11, 12] : monthScale.domain())
        .tickFormat(monthLabel),
    );
  svg
    .append("g")
    .attr("transform", `translate(${plotLeft},0)`)
    .call(d3.axisLeft(temperatureScale).ticks(6))
    .call((g) =>
      g
        .selectAll(".tick line")
        .clone()
        .attr("x2", plotRight - plotLeft)
        .attr("opacity", 0.13),
    );
  svg
    .append("text")
    .attr("x", plotLeft)
    .attr("y", 25)
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Mean temperature (°F)");
  svg
    .append("text")
    .attr("x", plotRight)
    .attr("y", 332)
    .attr("text-anchor", "end")
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Calendar month");
  const line = d3
    .line()
    .x((observation) => monthScale(+observation.month))
    .y((observation) => temperatureScale(+observation.mean_temp_f));

  monthsByStation.forEach(([station, monthlyValues], stationIndex) => {
    const color = colors[stationIndex];
    const dashPattern = stationIndex === 0 ? null : "5 3";
    svg
      .append("path")
      .datum(monthlyValues)
      .attr("d", line)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 2.5)
      .attr("stroke-dasharray", dashPattern);
    svg
      .append("g")
      .selectAll("circle")
      .data(monthlyValues)
      .join("circle")
      .attr("cx", (observation) => monthScale(+observation.month))
      .attr("cy", (observation) => temperatureScale(+observation.mean_temp_f))
      .attr("r", 3.5)
      .attr("fill", color)
      .append("title")
      .text(
        (observation) =>
          `${station}, ${monthLabel(+observation.month)}: ` +
          `${(+observation.mean_temp_f).toFixed(1)} °F` +
          ` · ${observation.valid_temp_days} valid days`,
      );
    const legendX = stationIndex ? Math.max(150, width / 2) : plotLeft;
    svg
      .append("line")
      .attr("x1", legendX)
      .attr("x2", legendX + 16)
      .attr("y1", 342)
      .attr("y2", 342)
      .attr("stroke", color)
      .attr("stroke-width", 2.5)
      .attr("stroke-dasharray", dashPattern);
    svg
      .append("text")
      .attr("x", legendX + 22)
      .attr("y", 346)
      .attr("fill", "currentColor")
      .attr("font-size", 12)
      .text(station);
  });
  return chartFrame(
    svg.node(),
    "Monthly mean temperature by station",
    "Monthly mean temperatures, 1973–2024",
  );
}
