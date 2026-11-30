import hljs from "npm:highlight.js/lib/core";
import javascript from "npm:highlight.js/lib/languages/javascript";

hljs.registerLanguage("javascript", javascript);

export function d3Source(source, dependencies = []) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "View D3 source code";
  details.append(summary);
  for (const entry of [{ name: "Chart implementation", source }, ...dependencies]) {
    const heading = document.createElement("h3");
    heading.textContent = entry.name;
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.className = "hljs language-javascript";
    code.innerHTML = hljs.highlight(entry.source, { language: "javascript" }).value;
    pre.append(code);
    details.append(heading, pre);
  }
  return details;
}
