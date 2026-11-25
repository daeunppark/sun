---
style: question.css
toc: false
---

<!-- Copy to src/milestone-4/qN.md. Replace placeholders with the actual
     question, data, D3 component, findings, and contributor credits. -->

<div class="question-kicker">Team SUN · Question N of 6 · 1973–2024</div>

# QN · Short descriptive title

<p class="question-prompt">State the specific research question.</p>

Explain why the question matters and how it follows the previous question.

<!-- Import its chart, data, station-pair helpers, and source viewer here. -->

## Explore the data

<!-- Offer "All pairs" plus individual pairs using pairSubplots and shared scales.
     Pass xLabel, yLabel, and sharedLegend so repeated annotations appear once.
     Render labeled controls. Explain the marks, axes, units, thresholds,
     colors, line patterns, and what each control changes. -->

<div class="card question-chart">
<!-- Render with resize(width => chart(Math.max(width, 560), selectedData)). -->
</div>

## What the visualization shows

The findings below compare the full 1973–2024 record across pairs; the selector changes the chart above.

- **Main finding:** Describe the main comparison with numerical evidence from the data.

- **Supporting comparison:** Add a second comparison that helps explain the pattern.

- **Additional observation:** Include another relevant finding when supported by the visualization.

<!-- Use a bold descriptive label followed by evidence for each bullet.
     State whether the findings describe the selection or the full record.
     Separate observations from explanations. -->

## Key takeaways

<div class="question-answer">
<p><strong>What we found:</strong> Answer the specific question directly, using evidence from the visualization.</p>
<p><strong>Why it matters:</strong> Explain how this finding supports or qualifies the main question. Distinguish direct evidence about extremes from supporting seasonal or variability comparisons.</p>
</div>

## Methods

<!-- Link to this question's Data & Methods section and CSV downloads. -->

## Source code

<!-- Render d3Source with this question's chart module and shared dependencies.
     Use a named renderChart function instead of long inline expressions.
     Wrap JavaScript at 88 columns and put chained calls on separate lines. -->

<div class="question-footer">

[Previous question](./q1) · [All questions](./intro#research-questions) · [Next question](./q3)

</div>
