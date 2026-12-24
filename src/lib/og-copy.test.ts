import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROLE, SECTION_CARDS } from "./og-copy";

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

  it("the about card says what the about page's first heading says", () => {
    const heading = readFileSync("content/about/intro.mdx", "utf8").match(
      /^# (.+)$/m,
    )?.[1];
    expect(cardText("about")).toBe(heading);
  });

  it("shows the role line the home page shows", () => {
    expect(readFileSync("src/pages/index.astro", "utf8")).toContain(ROLE);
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

  // og-card.tsx draws struck words in `colors.muted`
  it("dims the hero's struck words with the muted token, as the card does", () => {
    const struckClass = readFileSync("src/pages/index.astro", "utf8").match(
      /<s class="([^"]*)">/,
    )?.[1];
    expect(struckClass?.split(" ")).toContain("text-muted");
  });
});
