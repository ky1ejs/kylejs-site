import { relativeDateText } from "../design/relative-date";

/**
 * The classic inline script Base.astro puts in <head>. It rewrites every
 * `[data-relative-date]` (rendered by RelativeDate) before the browser paints
 * it:
 * - on a full load, a MutationObserver sees each label as the parser inserts
 *   it. Its callback is a microtask, so it runs before the next render. If
 *   the parser splits a label's text across two chunks of the page, it adds
 *   the rest to the text the script wrote (a new text node, or more data in
 *   the last one), and the observer applies the label again.
 * - on ClientRouter navigations, an `astro:before-swap` handler rewrites the
 *   incoming document.
 * It is wrapped in a function so a second run declares nothing twice.
 */
export const relativeDateScript = `(() => {
const relativeDateText = ${relativeDateText.toString()};

function applyRelativeDate(el) {
  const text = relativeDateText(el.dataset.relativeDate, new Date());
  const prefix = el.dataset.relativePrefix;
  const label = prefix ? prefix + " " + text : text;
  // Only on a change, so the observer doesn't react to its own write forever
  if (el.textContent !== label) el.textContent = label;
}

function applyRelativeDatesIn(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const label = node.parentElement?.closest("[data-relative-date]");
    if (label) applyRelativeDate(label);
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    if (node.matches("[data-relative-date]")) applyRelativeDate(node);
    node.querySelectorAll("[data-relative-date]").forEach(applyRelativeDate);
  }
}

const relativeDateObserver = new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === "characterData") applyRelativeDatesIn(record.target);
    else record.addedNodes.forEach(applyRelativeDatesIn);
  }
});
relativeDateObserver.observe(document.documentElement, {
  childList: true,
  characterData: true,
  subtree: true,
});
// Parsing is done; later pages arrive through the before-swap handler
document.addEventListener("DOMContentLoaded", () => relativeDateObserver.disconnect(), { once: true });

document.addEventListener("astro:before-swap", (e) => {
  e.newDocument.querySelectorAll("[data-relative-date]").forEach(applyRelativeDate);
});
})();
`;
