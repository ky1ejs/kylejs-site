import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Decision 0002: an internal link's underline is as strong as an external
// one's. A component that greys a link's text must still colour its
// underline by destination (--ks-link), or external links outrank it.
const css = readFileSync(fileURLToPath(new URL("./components.css", import.meta.url)), "utf8");

// Every rule whose selector list is exactly `selector`, in source order
function rules(selector: string): string[] {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const found = [...css.matchAll(new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`, "g"))].map((m) => m[1]);
  if (!found.length) throw new Error(`components.css has no "${selector}" rule`);
  return found;
}

describe("link underlines follow the link's destination", () => {
  for (const selector of ["a.ks-area-item-title", ".ks-footer-links a"]) {
    it(selector, () => {
      const colours = rules(selector).flatMap((body) =>
        [...body.matchAll(/text-decoration-color:\s*([^;]+);/g)].map((m) => m[1].trim()),
      );
      // The last declaration wins, and it must be --ks-link itself
      expect(colours.at(-1)).toMatch(/^var\(--ks-link\s*[,)]/);
    });
  }
});
