# Project Introduction

[Milestone 4 repository version · M4](https://github.com/daeunppark/sun/tree/M4)

**Team SUN (Team 7)** · Daeun Park, Abrar Zaki, and Steven Tin Sui Luo

> **Anchor question** — *Do similar average temperatures hide different weather extremes?*

## Project Overview

We compare six pairs of weather stations using daily observations from the [NOAA GSOD archive](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/) from 1973 through 2024. Within each pair, long-term average temperatures differ by less than 0.5 °F. The pairs let us compare how temperature ranges, seasonal patterns, and extremes vary across climates with similar averages.

Similar annual averages can hide differences in exposure to heat, freezing nights, and persistent spells. Looking beyond the mean matters when comparing the temperature conditions people experience in these places.

## Research Questions

- **[Q1: Temperature Distributions](./q1)** — How do daily high and low temperature distributions differ?
- **[Q2: Seasonal Patterns](./q2)** — How do monthly temperature patterns differ?
- **[Q3: Extreme Frequency](./q3)** — How often do days exceed 90 °F or nights drop below 32 °F?
- **[Q4: Extreme Duration](./q4)** — How long do heat and cold spells last, and how quickly do temperatures recover?
- **[Q5: Extreme Trends](./q5)** — How have annual highs, averages, and lows of daily mean temperatures changed?
- **[Q6: Temperature Fluctuations](./q6)** — How has day-to-day temperature fluctuation changed over time at locations with similar average temperatures?

## Station Pairs & Climate Contrasts

We used NOAA’s historical station directory ([isd-history.csv](https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv)) to identify candidate stations.

| Station pair | Climate contrast |
| --- | --- |
| Arcata, CA · Des Moines, IA | Coastal moderation and continental heat and cold |
| San Francisco, CA · St. Louis, MO | Coastal Mediterranean climate and stronger inland seasons |
| Seattle, WA · Christchurch, New Zealand | Maritime climates with opposite seasonal cycles |
| Addis Ababa, Ethiopia · Atlanta, GA | Mild equatorial highlands and humid subtropical seasons |
| Reykjavík, Iceland · Caribou, ME | Ocean-moderated winters and prolonged inland cold |
| Tucson, AZ · New Orleans, LA | Dry desert heat and humid Gulf Coast heat |

See [Data & Methods](./data-methods#station-pairs-and-coverage) for coverage and calculation details.
