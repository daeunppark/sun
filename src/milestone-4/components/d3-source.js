import hljs from "npm:highlight.js/lib/core";
import javascript from "npm:highlight.js/lib/languages/javascript";

hljs.registerLanguage("javascript", javascript);

export function d3Source(source) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "View D3 source code";
  const pre = document.createElement("pre");
  const code = document.createElement("code");
  code.className = "hljs language-javascript";
  code.innerHTML = hljs.highlight(source, {language: "javascript"}).value;
  pre.append(code);
  details.append(summary, pre);
  return details;
}
