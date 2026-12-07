export default {
  title: "Team SUN",
  root: "src",
  sidebar: true,
  // Use the theme’s system-font fallbacks without requesting Google Fonts.
  globalStylesheets: [],
  head: `<style>
    #observablehq-sidebar > ol:not(:first-child) > li > a {
      font-weight: 700;
      color: var(--theme-foreground);
    }
  </style>`,
  pages: [
    {name: "Milestone 1", path: "/milestone-1"},
    {name: "Milestone 2", path: "/milestone-2"},
    {
      name: "Milestone 3",
      collapsible: true,
      open: false,
      pages: [
        {name: "Intro", path: "/milestone-3/intro"},
        {name: "Data & Methods", path: "/milestone-3/data-methods"},
        {name: "Visualization Overview", path: "/milestone-3/visualization-overview"},
        {name: "Q1: Temperature Distributions", path: "/milestone-3/q1"},
        {name: "Q2: Seasonal Patterns", path: "/milestone-3/q2"},
        {name: "Q3: Extreme Frequency", path: "/milestone-3/q3"},
        {name: "Q4: Extreme Duration", path: "/milestone-3/q4"},
        {name: "Q5: Extreme Trends", path: "/milestone-3/q5"},
        {name: "Q6: Temperature Fluctuations", path: "/milestone-3/q6"},
        {name: "AI Disclosure", path: "/milestone-3/ai-use"},
        {name: "Feedback", path: "/milestone-3/feedback"},
      ],
    },
    {
      name: "Milestone 4",
      collapsible: true,
      open: false,
      pages: [
        {name: "Introduction", path: "/milestone-4/intro"},
        {name: "Data & Methods", path: "/milestone-4/data-methods"},
        {name: "Visualization Overview", path: "/milestone-4/visualization-overview"},
        {name: "Q1: Temperature Distributions", path: "/milestone-4/q1"},
        {name: "Q2: Seasonal Patterns", path: "/milestone-4/q2"},
        {name: "Q3: Extreme Frequency", path: "/milestone-4/q3"},
        {name: "Q4: Extreme Duration", path: "/milestone-4/q4"},
        {name: "Q5: Extreme Trends", path: "/milestone-4/q5"},
        {name: "Q6: Temperature Fluctuations", path: "/milestone-4/q6"},
        {name: "AI Disclosure", path: "/milestone-4/ai-use"},
        {name: "Feedback", path: "/milestone-4/feedback"},
      ],
    },
    {
      name: "Milestone 5",
      collapsible: true,
      open: false,
      pages: [
        {name: "Introduction", path: "/milestone-5/intro"},
        {name: "Data & Methods", path: "/milestone-5/data-methods"},
        {name: "Visualization Overview", path: "/milestone-5/visualization-overview"},
        {name: "Q1: Temperature Distributions", path: "/milestone-5/q1"},
        {name: "Q2: Seasonal Patterns", path: "/milestone-5/q2"},
        {name: "Q3: Extreme Frequency", path: "/milestone-5/q3"},
        {name: "Q4: Extreme Duration", path: "/milestone-5/q4"},
        {name: "Q5: Extreme Trends", path: "/milestone-5/q5"},
        {name: "Q6: Temperature Fluctuations", path: "/milestone-5/q6"},
        {name: "AI Disclosure", path: "/milestone-5/ai-use"},
      ],
    },
  ],
  toc: true,
  pager: false,
  footer: "Team 7 SUN: Do similar average temperatures hide different weather extremes?",
};
