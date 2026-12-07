import * as d3 from "npm:d3";
import { chartPopup } from "./chart-popup.js";
import { pairs } from "./station-pairs.js";

// Share repeated chart annotations while retaining pair-specific station keys.
export function pairSubplots(
  width,
  selection,
  render,
  { xLabel = "", yLabel = "", sharedLegend = [], tldr = null } = {},
) {
  const allPairs = selection === "All pairs";
  const isTldr = selection === "TLDR" && tldr?.pairs?.length;
  const isMulti = allPairs || isTldr;
  const names = isTldr ? tldr.pairs : allPairs ? pairs : [selection];
  const axisSpace = isMulti && yLabel ? 32 : 0;
  const gridWidth = width - axisSpace;
  const columns =
    isTldr && names.length > 1 && width >= 560
      ? Math.min(2, names.length)
      : names.length > 1 && width >= 760
        ? 3
        : width >= 560 && names.length > 1
          ? 2
          : 1;
  const panelWidth = Math.floor((gridWidth - (columns - 1) * 16) / columns);
  const root = d3
    .create("div")
    .attr(
      "class",
      isTldr
        ? "pair-comparison pair-tldr"
        : allPairs
          ? "pair-comparison pair-overview"
          : "pair-comparison",
    );
  const layout = root
    .append("div")
    .style("display", "grid")
    .style("grid-template-columns", `${axisSpace}px minmax(0, 1fr)`);
  const axis = layout.append("div").attr("class", "shared-y-label");
  if (isMulti) axis.text(yLabel);
  const grid = layout
    .append("div")
    .attr("class", "pair-subplots")
    .style("display", "grid")
    .style("grid-template-columns", `repeat(${columns}, minmax(0, 1fr))`)
    .style("gap", "16px");
  for (const [index, name] of names.entries()) {
    const panel = grid
      .append("section")
      .attr("class", isTldr ? "pair-subplot pair-subplot-tldr" : "pair-subplot")
      .attr("aria-label", name)
      .style("--zoom-x", index % columns === 0 ? "left" : index % columns === columns - 1 ? "right" : "center")
      .style("--zoom-y", index >= columns ? "bottom" : "top")
      .style("min-width", "0");
    const header = panel.append("div").attr("class", "pair-subplot-header");
    header
      .append("div")
      .style("font", "700 14px var(--sans-serif)")
      .text(name);
    if (isTldr && tldr?.badges?.[name]) {
      header.append("span").attr("class", "tldr-badge").text(tldr.badges[name]);
    }
    const chart = render(allPairs ? Math.max(panelWidth - 24, 640) : panelWidth - 24, name);
    if (isMulti) {
      const heading = chart.querySelector(".sun-chart-heading");
      if (index === 0 && heading) {
        const shared = heading.cloneNode(true);
        const subtitle = shared.querySelector(".sun-chart-subtitle");
        if (subtitle) {
          subtitle.textContent = subtitle.textContent.replace(/ · Pair \d+/, "");
        }
        root.node().insertBefore(shared, layout.node());
      }
      heading?.remove();
      const commonLegend = [];
      for (const item of chart.querySelectorAll(".sun-chart-legend > span")) {
        if (sharedLegend.includes(item.textContent)) {
          if (index === 0) commonLegend.push(item.cloneNode(true));
          item.remove();
        }
      }
      if (index === 0 && commonLegend.length) {
        const legend = document.createElement("div");
        legend.className = "shared-chart-legend";
        legend.append(...commonLegend);
        root.node().insertBefore(legend, layout.node());
      }
      for (const text of chart.querySelectorAll("svg text")) {
        if ([xLabel, yLabel].includes(text.textContent)) text.remove();
      }
      for (const legend of chart.querySelectorAll(".sun-chart-legend")) {
        if (!legend.children.length) legend.remove();
      }
    }
    panel.node().append(chartPopup(chart, name, undefined, () =>
      render(Math.max(480, Math.min(1020, window.innerWidth * 0.94 - 42)), name)
    ));

  }
  if (isMulti && xLabel) {
    root.append("div").attr("class", "shared-x-label").text(xLabel);
  }
  return root.node();
}
