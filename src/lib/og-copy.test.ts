import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SECTION_CARDS } from "./og-copy";

// The text a page shows, from its .astro source: markup and `{" "}` dropped
function pageText(file: string): string {
  return readFileSync(file, "utf8")
    .replace(/\{" "\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

const cardText = (path: string) =>
  SECTION_CARDS[path].title.map((w) => w.text).join(" ");

describe("section share cards", () => {
  it.each([
    ["index", "src/pages/index.astro"],
    ["posts", "src/pages/posts/index.astro"],
    ["projects", "src/pages/projects.astro"],
  ])("the %s card says what its page's heading says", (path, file) => {
    expect(pageText(file)).toContain(cardText(path));
  });

  it("strikes the same words as the home page hero", () => {
    const struck = SECTION_CARDS.index.title
      .filter((w) => w.struck)
      .map((w) => w.text)
      .join(" ");
    expect(readFileSync("src/pages/index.astro", "utf8")).toMatch(
      new RegExp(`<s[^>]*>${struck}</s>`),
    );
  });
});
