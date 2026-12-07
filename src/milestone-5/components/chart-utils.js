import * as d3 from "npm:d3";

export const stationColors = ["#2378a4", "#bd5639"];
export const stationDashes = [null, "5 3"];
export const minValidDays = 300;

export function createLegend(parent) {
  // Give every legend the card's width, including charts previously using a grid.
  parent.style("display", "block").style("min-width", "0").style("width", "100%");
  return parent
    .append("div")
    .attr("class", "sun-chart-legend")
    .style("display", "flex")
    .style("flex-wrap", "wrap")
    .style("justify-content", "flex-start")
    .style("width", "100%")
    .style("box-sizing", "border-box")
    .style("align-items", "center")
    .style("font-family", "var(--sans-serif)")
    .style("margin", "0 0 12px")
    .style("gap", "4px 20px")
    .style("font-size", "12px");
}

export function legendItem(parent, color, dash, text) {
  const item = parent
    .append("span")
    .style("display", "inline-flex")
    .style("align-items", "center")
    .style("gap", "6px");
  item
    .append("svg")
    .attr("width", 24)
    .attr("height", 10)
    .append("line")
    .attr("x1", 2)
    .attr("x2", 22)
    .attr("y1", 5)
    .attr("y2", 5)
    .attr("stroke", color)
    .attr("stroke-width", 2)
    .attr("stroke-linecap", "round")
    .attr("stroke-dasharray", dash);
  item.append("span").text(text);
}

export function yearAxes(
  svg,
  { width, height, margin, yearScale, valueScale, valueLabel, yearLabelOffset = 4 },
) {
  svg
    .append("g")
    .attr("class", "year-axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(
      d3
        .axisBottom(yearScale)
        .ticks(Math.max(2, Math.floor(width / 80)))
        .tickFormat(d3.format("d")),
    );
  svg
    .append("g")
    .attr("class", "value-axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(valueScale).ticks(6))
    .call((g) =>
      g
        .selectAll(".tick line")
        .clone()
        .attr("x2", width - margin.left - margin.right)
        .attr("opacity", 0.13),
    );
  svg
    .append("text")
    .attr("x", margin.left)
    .attr("y", 12)
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text(valueLabel);
  svg
    .append("text")
    .attr("x", width - 8)
    .attr("y", height - yearLabelOffset)
    .attr("text-anchor", "end")
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Year");
}
