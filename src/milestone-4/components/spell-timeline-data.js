export const spanLabels = {
  0.25: "3 months",
  0.5: "6 months",
  1: "1 year",
  2: "2 years",
  5: "5 years",
  10: "10 years",
};

function parseUtcDate(value) {
  if (value instanceof Date) return value;
  if (!value) return null;
  const s = String(value).slice(0, 10);
  const parts = s.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
  }
  return new Date(value);
}

function getBucketDate(date, window) {
  const d = new Date(date);
  switch (window) {
    case "day":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    case "week": {
      const day = d.getUTCDay();
      const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
    }
    case "month":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
    case "season":
      return new Date(
        Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / 3) * 3, 1),
      );
    case "year":
      return new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    default:
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }
}

function aggregate(rows, window) {
  const grouped = new Map();
  rows.forEach((d) => {
    const dt = parseUtcDate(d.DATE);
    if (!dt || isNaN(+dt)) return;
    const bucket = +getBucketDate(dt, window);
    if (!grouped.has(bucket)) grouped.set(bucket, []);
    grouped.get(bucket).push(+d.TEMP);
  });

  return Array.from(grouped, ([time, temps]) => ({
    date: new Date(time),
    temp: temps.reduce((a, b) => a + b, 0) / temps.length,
  })).sort((a, b) => a.date - b.date);
}

export function spellTimelineData(
  dailyTemps,
  selectedSummary,
  selectedSpells,
  { pairId, startYear, displaySpan, averagingWindow },
) {
  const pairTheme = selectedSummary[0]?.PAIR_THEME || "";
  const windowStart = new Date(Date.UTC(startYear, 0, 1));
  const windowEnd = new Date(Date.UTC(startYear, Math.round(displaySpan * 12), 1));

  const windowDaily = dailyTemps.filter((d) => {
    if (String(d.PAIR_ID) !== pairId) return false;
    const t = parseUtcDate(d.DATE);
    return t >= windowStart && t < windowEnd;
  });

  const stationNames = new Map(selectedSummary.map((d) => [d.STATION_ROLE, d.STATION]));
  const series = ["Station A", "Station B"].map((role) => ({
    role,
    station: stationNames.get(role) || role,
    values: aggregate(
      windowDaily.filter((d) => d.STATION_ROLE === role),
      averagingWindow,
    ),
  }));

  const spellsForWindow = selectedSpells.map((d) => ({
    station: d.STATION,
    start: parseUtcDate(d.START_DATE),
    end: parseUtcDate(d.END_DATE),
    type: d.EXTREME_TYPE === "Extreme heat" ? "heat" : "cold",
    peak: +d.PEAK_TEMP,
    duration: +d.DURATION_DAYS,
    meanSeverity: +d.AVG_SEVERITY,
    recovery: d.RECOVERY_DAYS ? +d.RECOVERY_DAYS : null,
  }));

  return {
    series,
    spells: spellsForWindow,
    windowStart,
    windowEnd,
    averagingWindow,
    pairTheme,
    pairId,
  };
}
