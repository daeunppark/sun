import * as d3 from "npm:d3";

export const minValidDays = 300;
const colors = { max: "#bd5639", mean: "#3d8b4f", min: "#2378a4" };
const stationDashPatterns = [null, "1 4"]; // station A solid, station B dotted
const margin = { top: 24, right: 20, bottom: 40, left: 44 };
const height = 360;

// One row per station and year: the highest, average and lowest daily mean TEMP of that year.
// A year with fewer than minValidDays valid days keeps its row but gets null values.
export function yearlyExtremes(rows, stations) {
  return stations.flatMap(station => {
    const statsByYear = d3.rollups(
      rows,
      days => {
        const temperatures = days
          .map(day => day[station.station_id])
          .filter(value => value !== "")
          .map(Number);
        const hasEnoughDays = temperatures.length >= minValidDays;

        return {
          station: station.station,
          valid_days: temperatures.length,
          max_f: hasEnoughDays ? d3.max(temperatures) : null,
          mean_f: hasEnoughDays ? d3.mean(temperatures) : null,
          min_f: hasEnoughDays ? d3.min(temperatures) : null,
        };
      },
      day => Number(day.date.slice(0, 4)),
    );

    return statsByYear.map(([year, statistics]) => ({ year, ...statistics }));
  });
}

function legendItem(parent, color, dash, text) {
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

export function yearlyExtremesFigure(width, yearly, stations) {
  const years = d3.extent(yearly, d => d.year);
  const yearScale = d3.scaleLinear(years, [margin.left, width - margin.right]);
  const temperatureScale = d3
    .scaleLinear(d3.extent(yearly.flatMap(d => [d.min_f, d.max_f]).filter(v => v !== null)), [
      height - margin.bottom,
      margin.top,
    ])
    .nice();

  const root = d3.create("div").style("display", "grid").style("gap", "12px");
  root
    .append("div")
    .style("font-weight", 600)
    .text("Yearly highest, average and lowest daily mean temperature");
  const legend = root
    .append("div")
    .style("display", "flex")
    .style("flex-wrap", "wrap")
    .style("gap", "4px 20px")
    .style("font-size", "12px");
  legendItem(legend, colors.max, null, "Yearly maximum");
  legendItem(legend, colors.mean, null, "Yearly average");
  legendItem(legend, colors.min, null, "Yearly minimum");
  stations.forEach((station, stationIndex) =>
    legendItem(legend, "currentColor", stationDashPatterns[stationIndex], station.station),
  );

  const svg = root
    .append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "img")
    .attr(
      "aria-label",
      `Yearly maximum, average and minimum daily mean temperature at ` +
        `${stations.map(d => d.station).join(" and ")}, ${years.join("–")}`,
    )
    .style("display", "block")
    .style("max-width", "100%");
  svg
    .append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(
      d3
        .axisBottom(yearScale)
        .ticks(Math.max(2, Math.floor(width / 80)))
        .tickFormat(d3.format("d")),
    );
  svg
    .append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(temperatureScale).ticks(6))
    .call(g =>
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
    .text("Daily mean temperature (°F)");
  svg
    .append("text")
    .attr("x", width - margin.right)
    .attr("y", height - 4)
    .attr("text-anchor", "end")
    .attr("fill", "currentColor")
    .attr("font-size", 12)
    .text("Year");

  stations.forEach((station, stationIndex) => {
    const stationYears = yearly.filter(record => record.station === station.station);
    for (const field of ["max", "mean", "min"]) {
      const valueField = `${field}_f`;
      const hasValue = record => record != null && record[valueField] !== null;
      const line = d3
        .line()
        .defined(hasValue)
        .x(d => yearScale(d.year))
        .y(d => temperatureScale(d[valueField]));
      svg
        .append("path")
        .attr("d", line(stationYears))
        .attr("fill", "none")
        .attr("stroke", colors[field])
        .attr("stroke-width", 2)
        .attr("stroke-linecap", "round")
        .attr("stroke-dasharray", stationDashPatterns[stationIndex]);
      // A kept year between two gaps has no segment to draw, so mark it with a dot.
      const isolatedYears = stationYears.filter((record, index) => {
        return (
          hasValue(record) &&
          !hasValue(stationYears[index - 1]) &&
          !hasValue(stationYears[index + 1])
        );
      });
      svg
        .append("g")
        .attr("fill", colors[field])
        .selectAll("circle")
        .data(isolatedYears)
        .join("circle")
        .attr("cx", d => yearScale(d.year))
        .attr("cy", d => temperatureScale(d[valueField]))
        .attr("r", 2.5);
    }
  });

  return root.node();
}
