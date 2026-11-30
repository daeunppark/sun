import * as d3 from "npm:d3";

import { chartSvg } from "./chart-svg.js";

export function extremesChart(
  width,
  rows,
  { scaleMode = "universal", allRows = rows, metric = "count" } = {},
) {
  const isPercent = metric === "percent";
  const getCount = (d, kind) =>
    kind === "hot"
      ? Number(d.hot ?? d.HOT_DAYS ?? 0)
      : Number(d.cold ?? d.COLD_NIGHTS ?? 0);
  const getValid = (d, kind) =>
    kind === "hot"
      ? Number(d.validMax ?? d.VALID_MAX_DAYS ?? 0)
      : Number(d.validMin ?? d.VALID_MIN_DAYS ?? 0);
  const getPercent = (d, kind) => {
    const raw = kind === "hot" ? d.HOT_DAY_PERCENT : d.COLD_NIGHT_PERCENT;
    if (raw != null && raw !== "" && !Number.isNaN(Number(raw))) return Number(raw);
    const valid = getValid(d, kind);
    return valid > 0 ? (getCount(d, kind) / valid) * 100 : 0;
  };
  const getMetricValue = (d, kind) =>
    isPercent ? getPercent(d, kind) : getCount(d, kind);

  const universalMax =
    d3.max(allRows, d =>
      Math.max(getMetricValue(d, "hot"), getMetricValue(d, "cold")),
    ) || 1;
  const isSinglePair = rows.length <= 2;
  const columns = isSinglePair || width < 680 ? 1 : 2;
  const pairGroups = Array.from(
    d3.group(rows, d => String(d.PAIR_ID || d.pair_id)),
    ([pair, stations]) => ({
      pair,
      theme: stations[0]?.PAIR_THEME || stations[0]?.pair_theme || stations[0]?.theme || "",
      stations: stations.sort((a, b) =>
        d3.ascending(a.STATION_ROLE || a.station_role, b.STATION_ROLE || b.station_role),
      ),
    }),
  ).sort((a, b) => d3.ascending(+a.pair, +b.pair));

  const panelWidth = Math.floor(width / columns);
  const panelHeight = isSinglePair ? 210 : 195;
  const panelRows = Math.ceil(pairGroups.length / columns);
  const headerHeight = 65;
  const height = headerHeight + panelRows * panelHeight + 10;

  const margin = {
    top: 48,
    right: 42,
    bottom: 25,
    left: 45,
  };

  const insideWidth = panelWidth - margin.left - margin.right;
  const insideHeight = panelHeight - margin.top - margin.bottom;

  const hotColor = "#d95f45";
  const coldColor = "#2378a4";

  const svg = chartSvg(width, height, "Total extreme-weather days, 1973–2024");

  // Title
  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", 22)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .style("font-size", width < 500 ? "15px" : "18px")
    .style("font-weight", "bold")
    .text("How Often Do Locations Experience Temperature Extremes?");

  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", 38)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .attr("fill-opacity", 0.65)
    .style("font-size", "11px")
    .text("Total extreme-weather days, 1973–2024");

  // Legend
  const legendItems = [
    { label: "Extremely hot (MAX > 90°F)", color: hotColor },
    { label: "Freezing night (MIN < 32°F)", color: coldColor },
  ];
  const legendG = svg
    .append("g")
    .attr("transform", `translate(${Math.max(10, width / 2 - 170)}, 55)`);

  legendItems.forEach((d, i) => {
    const item = legendG.append("g").attr("transform", `translate(${i * 185}, 0)`);
    item.append("rect").attr("width", 10).attr("height", 10).attr("rx", 2).attr("fill", d.color);
    item
      .append("text")
      .attr("x", 15)
      .attr("y", 9)
      .attr("fill", "currentColor")
      .style("font-size", "11px")
      .text(d.label);
  });

  // Panel
  pairGroups.forEach((pair, panelIndex) => {
    const column = panelIndex % columns;
    const row = Math.floor(panelIndex / columns);

    const panel = svg
      .append("g")
      .attr("transform", `translate(${column * panelWidth}, ${headerHeight + row * panelHeight})`);

    // Background
    panel
      .append("rect")
      .attr("x", 6)
      .attr("y", 4)
      .attr("width", panelWidth - 12)
      .attr("height", panelHeight - 8)
      .attr("rx", 6)
      .attr("fill", "var(--theme-background-alt, rgba(128, 128, 128, 0.04))")
      .attr("stroke", "var(--theme-foreground-faintest, rgba(128, 128, 128, 0.15))")
      .attr("stroke-width", 1);

    // Heading
    panel
      .append("text")
      .attr("x", 18)
      .attr("y", 22)
      .attr("fill", "currentColor")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .text(`Pair ${pair.pair}`);

    panel
      .append("text")
      .attr("x", 18)
      .attr("y", 36)
      .attr("fill", "currentColor")
      .attr("fill-opacity", 0.65)
      .style("font-size", "9.5px")
      .text(pair.theme || "");

    const bars = pair.stations.flatMap(station => {
      const name = (station.station || station.STATION || "").replace(/, USA?$/i, "");
      const role = station.role || station.STATION_ROLE;

      return [
        {
          station: name,
          role,
          type: "Extremely hot days",
          count: getCount(station, "hot"),
          percent: getPercent(station, "hot"),
          value: getMetricValue(station, "hot"),
          color: hotColor,
          valid: getValid(station, "hot"),
        },
        {
          station: name,
          role,
          type: "Freezing nights",
          count: getCount(station, "cold"),
          percent: getPercent(station, "cold"),
          value: getMetricValue(station, "cold"),
          color: coldColor,
          valid: getValid(station, "cold"),
        },
      ];
    });

    const chart = panel.append("g").attr("transform", `translate(${margin.left}, ${margin.top})`);

    const pairMax = d3.max(bars, d => d.value) || 1;
    const maxValue = scaleMode === "relative" ? pairMax : universalMax;
    const dayCountScale = d3
      .scaleLinear()
      .domain([0, maxValue * 1.15])
      .nice()
      .range([0, insideWidth]);

    const groupGap = 16;
    const barPositionScale = d3
      .scaleBand()
      .domain([0, 1, 2, 3])
      .range([0, insideHeight - groupGap])
      .padding(0.25);

    const barY = barIndex => barPositionScale(barIndex) + (barIndex >= 2 ? groupGap : 0);

    const yAxisScale = d3
      .scaleLinear()
      .domain([0, 1, 2, 3])
      .range([0, 1, 2, 3].map(idx => barY(idx) + barPositionScale.bandwidth() / 2));

    // X grid lines
    chart
      .append("g")
      .call(d3.axisBottom(dayCountScale).ticks(4).tickSize(insideHeight).tickFormat(""))
      .call(g => g.select(".domain").remove())
      .call(g =>
        g.selectAll(".tick line").attr("stroke", "currentColor").attr("stroke-opacity", 0.08),
      );

    // X axis
    const xAxis = d3.axisBottom(dayCountScale).ticks(4);
    if (isPercent) xAxis.tickFormat(d => `${d}%`);
    chart
      .append("g")
      .attr("transform", `translate(0, ${insideHeight})`)
      .call(xAxis)
      .call(g => g.select(".domain").remove())
      .call(g =>
        g
          .selectAll("text")
          .attr("fill", "currentColor")
          .attr("fill-opacity", 0.7)
          .style("font-size", "9px"),
      );

    // Y axis
    chart
      .append("g")
      .call(
        d3
          .axisLeft(yAxisScale)
          .tickValues([0, 1, 2, 3])
          .tickFormat(idx => (bars[idx]?.type === "Extremely hot days" ? "Hot" : "Cold")),
      )
      .call(g => g.select(".domain").remove())
      .call(g =>
        g
          .selectAll("text")
          .attr("fill", "currentColor")
          .attr("fill-opacity", 0.8)
          .style("font-size", "9px"),
      );

    // Bars
    chart
      .selectAll(".bar")
      .data(bars)
      .join("rect")
      .attr("class", "bar")
      .attr("x", 0)
      .attr("y", (d, idx) => barY(idx))
      .attr("width", d => Math.max(0, dayCountScale(d.value)))
      .attr("height", barPositionScale.bandwidth())
      .attr("rx", 2)
      .attr("fill", d => d.color)
      .append("title")
      .text(
        d =>
          `${d.station}\n${d.type}: ${
            isPercent
              ? `${d.percent.toFixed(2)}% (${d.count.toLocaleString()} days)`
              : `${d.count.toLocaleString()} days (${d.percent.toFixed(2)}%)`
          }\nValid observations: ${d.valid.toLocaleString()}`,
      );

    // Value labels
    chart
      .selectAll(".value")
      .data(bars)
      .join("text")
      .attr("x", d => dayCountScale(d.value) + 4)
      .attr("y", (d, idx) => barY(idx) + barPositionScale.bandwidth() / 2 + 3)
      .attr("fill", "currentColor")
      .attr("fill-opacity", 0.8)
      .style("font-size", "9px")
      .text(d => (isPercent ? `${d.value.toFixed(1)}%` : d.value.toLocaleString()));

    // Station name labels above their bars
    pair.stations.forEach(s => {
      const stationRole = s.role || s.STATION_ROLE;
      const stationName = (s.station || s.STATION || "").replace(/, USA?$/i, "");
      const firstIndex = bars.findIndex(bar => bar.role === stationRole);
      if (firstIndex >= 0) {
        chart
          .append("text")
          .attr("x", 0)
          .attr("y", barY(firstIndex) - 4)
          .attr("fill", "currentColor")
          .attr("fill-opacity", 0.85)
          .style("font-size", "9.5px")
          .style("font-weight", "600")
          .text(stationName);
      }
    });
  });

  return svg.node();
}
