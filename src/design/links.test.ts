import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Decision 0002: an internal link's underline is as strong as an external
// one's. A component that greys a link's text must still colour its
// underline by destination (--ks-link), or external links outrank it.
const css = readFileSync(fileURLToPath(new URL("./components.css", import.meta.url)), "utf8");

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`components.css has no "${selector}" rule`);
  return css.slice(start, css.indexOf("}", start));
}

describe("link underlines follow the link's destination", () => {
  for (const selector of ["a.ks-area-item-title", ".ks-footer-links a"]) {
    it(selector, () => {
      expect(rule(selector)).toMatch(/text-decoration-color:\s*var\(--ks-link\b/);
    });
  }
});
