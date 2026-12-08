import * as d3 from "npm:d3";
import { chartPopup } from "./chart-popup.js";
import { pairs } from "./station-pairs.js";

// Share repeated chart annotations while retaining pair-specific station keys.
export function pairSubplots(
  width,
  selection,
  render,
  { xLabel = "", yLabel = "", sharedLegend = [], notes = {}, compact = false, subsets = {} } = {},
) {
  // subsets: { [selection label]: [pair names] } shows only those pairs, laid out
  // like the "All pairs" grid (shared heading, legend and axis labels).
  const subset = subsets[selection];
  const allPairs = selection === "All pairs" || Boolean(subset);
  const names = subset ?? (allPairs ? pairs : [selection]);
  const axisSpace = allPairs && yLabel ? 32 : 0;
  const gridWidth = width - axisSpace;
  const columns = Math.min(
    names.length,
    names.length > 1 && width >= 760 ? 3 : width >= 560 && names.length > 1 ? 2 : 1,
  );
  const root = d3.create("div").attr("class", allPairs ? "pair-comparison pair-overview" : "pair-comparison");
  // compact trims the padding around each subplot so the plots draw larger.
  root.classed("pair-compact", compact).classed("pair-subset", Boolean(subset));
  const gap = compact ? 8 : 16;
  const panelWidth = Math.floor((gridWidth - (columns - 1) * gap) / columns);
  const layout = root
    .append("div")
    .style("display", "grid")
    .style("grid-template-columns", `${axisSpace}px minmax(0, 1fr)`);
  const axis = layout.append("div").attr("class", "shared-y-label");
  if (allPairs) axis.text(yLabel);
  const grid = layout
    .append("div")
    .attr("class", "pair-subplots")
    .style("display", "grid")
    .style("grid-template-columns", `repeat(${columns}, minmax(0, 1fr))`)
    .style("gap", `${gap}px`);
  for (const [index, name] of names.entries()) {
    const panel = grid
      .append("section")
      .attr("class", "pair-subplot")
      .attr("aria-label", name)
      .style("--zoom-x", index % columns === 0 ? "left" : index % columns === columns - 1 ? "right" : "center")
      .style("--zoom-y", index >= columns ? "bottom" : "top")
      .style("min-width", "0");
    // notes: { [pair name]: { text, highlight } } puts a "what to look for"
    // card in the panel's top right; highlight also tints the panel.
    const note = notes[name];
    panel.classed("pair-subplot-highlight", Boolean(note?.highlight));
    const header = panel.append("div").attr("class", "pair-subplot-header");
    header.append("div").style("font", "700 14px var(--sans-serif)").text(name);
    if (note?.highlight) {
      const label = header
        .append("div")
        .attr("class", "pair-note pair-note-highlight")
        .append("span");
      label.text(note.text);
      const punctuation = note.text.search(/[:;：；—]/u);
      const versus = /\s+vs\b/u.exec(note.text);
      const separator = punctuation >= 0 ? punctuation + 1 : versus ? versus.index : -1;
      if (separator >= 0) {
        let lastWidth = -1;
        const context = document.createElement("canvas").getContext("2d");
        const observer = new ResizeObserver(() => {
          const width = label.node().parentElement.getBoundingClientRect().width;
          if (width <= 0 || Math.abs(width - lastWidth) < 0.5) return;
          lastWidth = width;
          context.font = getComputedStyle(label.node()).font;
          const needsWrap = context.measureText(note.text).width + 16 > width;
          label.text("");
          if (needsWrap) {
            label.node().append(document.createTextNode(note.text.slice(0, separator)));
            label.append("br");
            label.node().append(document.createTextNode(note.text.slice(separator).trim()));
          } else {
            label.text(note.text);
          }
        });
        observer.observe(label.node().parentElement);
      }
    }
    const chart = render(allPairs ? Math.max(panelWidth - 24, 640) : panelWidth - 24, name);
    if (allPairs) {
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
  if (allPairs && xLabel) {
    root.append("div").attr("class", "shared-x-label").text(xLabel);
  }
  return root.node();
}
