import * as d3 from "npm:d3";

export function chartSvg(width, height, label) {
  return d3
    .create("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "img")
    .attr("aria-label", label)
    .style("display", "block")
    .style("max-width", "100%");
}
