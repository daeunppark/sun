import * as d3 from "npm:d3";

// Q3's heading style, shared by every Milestone 4 chart.
export function chartFrame(node, title, period = "Daily observations, 1973–2024") {
  const frame = d3.create("div").attr("class", "sun-chart-frame");
  const heading = frame
    .append("div")
    .attr("class", "sun-chart-heading")
    .style("font-family", "var(--sans-serif)")
    .style("text-align", "center")
    .style("margin", "0 0 12px");
  heading
    .append("div")
    .attr("class", "sun-chart-title")
    .style("font-size", "18px")
    .style("font-weight", "700")
    .style("line-height", "1.3")
    .text(title);
  heading
    .append("div")
    .attr("class", "sun-chart-subtitle")
    .style("font-size", "11px")
    .style("font-weight", "400")
    .style("line-height", "1.5")
    .style("opacity", "0.65")
    .style("margin-top", "3px")
    .text(period);
  frame.node().append(node);
  return frame.node();
}
