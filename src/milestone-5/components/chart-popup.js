// Move the live chart into a modal so its tooltips and event handlers stay intact.
export function chartPopup(chart, title, controls, renderExpanded) {
  const root = document.createElement("div");
  root.className = "chart-popup";
  const preview = document.createElement("div");
  preview.className = "chart-preview";
  preview.append(chart);
  preview.tabIndex = 0;
  preview.setAttribute("role", "button");
  preview.setAttribute("aria-label", `Enlarge ${title}`);
  preview.setAttribute("aria-haspopup", "dialog");
  preview.title = "Click to enlarge chart";
  const dialog = document.createElement("dialog");
  dialog.className = "chart-dialog";
  dialog.setAttribute("aria-label", title);
  const heading = document.createElement("h2");
  heading.textContent = title;
  const reduce = document.createElement("button");
  reduce.type = "button";
  reduce.className = "chart-icon-button chart-close";
  reduce.title = "Close chart";
  reduce.setAttribute("aria-label", `Close ${title}`);
  reduce.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const body = document.createElement("div");
  body.className = "chart-dialog-body";
  dialog.append(heading, reduce);
  if (controls) dialog.append(controls);
  dialog.append(body);
  root.updateChart = nextChart => {
    chart.replaceWith(nextChart);
    chart = nextChart;
  };
  const openChart = () => {
    if (dialog.open) return;
    preview.style.height = `${preview.getBoundingClientRect().height}px`;
    body.append(renderExpanded ? renderExpanded() : chart);
    dialog.showModal();
    reduce.focus();
  };
  preview.addEventListener("click", openChart);
  preview.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openChart();
    }
  });
  reduce.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (renderExpanded) body.replaceChildren();
    else preview.append(chart);
    preview.style.height = "";
    preview.focus();
  });
  root.append(preview, dialog);
  return root;
}
