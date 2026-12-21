import { describe, expect, it } from "vitest";
import { proseProblems } from "./prose.mjs";

const messages = async (text, path) =>
  (await proseProblems(text, path)).map(
    ({ line, message }) => `${line} ${message}`,
  );

describe("proseProblems", () => {
  it("finds the slips that reached the agent loop posts", async () => {
    const text = [
      "Our understanding of how to use them and the the quality of the tooling.",
      "",
      "I moved to having a automated orchestration system.",
      "",
      "We've kept metrics for years, its just that AI amplifies them.",
      "",
      "1. AI is an amplifier and repeats the patterns in your code.",
      "2. Ensuring quality means pushing rules into automated checks (e.g. AGENTS.md)",
      "3. Your job is to work on the quality systems and the loop definition.",
    ].join("\n");
    expect(await messages(text)).toEqual([
      "1 Unexpected repeated `the`, remove one occurrence",
      "3 Unexpected article `a` before `automated`, expected `an`",
      `5 Use "it's" (it is) instead of "its" in "its just"`,
      "8 List item has no full stop, but 2 of the 3 items in its list do",
    ]);
  });

  it("passes correct articles, possessive its and intentional repeats", async () => {
    const text = [
      "It took an hour to make a user, an MCP server and a URL work on its own.",
      "",
      'This may seem a bit "_tomato tomato_", and style guides etc. etc.',
    ].join("\n");
    expect(await messages(text)).toEqual([]);
  });

  it("passes lists of short items and lists split evenly", async () => {
    const text = [
      "- [Pillar](https://example.com)",
      "- PR Bar.",
      "",
      "1. **anywhere, anytime** – prompt and go from any of my devices.",
      "2. **isolated & safe** – the agent works on a branch of its own",
    ].join("\n");
    expect(await messages(text)).toEqual([]);
  });

  it("points at the line of the slip in a wrapped paragraph or nested list", async () => {
    const text = [
      "A paragraph that starts here",
      "and wraps, so its just that",
      "",
      "- The first item in this list ends with a full stop.",
      "- The second item in this list is missing its full stop",
      "  - a nested item",
      "- The third item in this list ends with a full stop.",
    ].join("\n");
    expect(await messages(text)).toEqual([
      `2 Use "it's" (it is) instead of "its" in "its just"`,
      "5 List item has no full stop, but 2 of the 3 items in its list do",
    ]);
  });

  it("lets an intentional repeat through at the start of a sentence", async () => {
    expect(await messages("Tomato tomato, it's all the same.")).toEqual([]);
  });

  it("skips frontmatter and keeps line numbers", async () => {
    const text = ["---", "title: the the", "---", "", "The the end."].join(
      "\n",
    );
    expect(await messages(text)).toEqual([
      "5 Unexpected repeated `the`, remove one occurrence",
    ]);
  });

  it("reads MDX with imports and components", async () => {
    const text = [
      'import Image from "../Image.astro";',
      "",
      '<Image src="/a.jpg" alt="a photo" />',
      "",
      "It was a amazing day.",
    ].join("\n");
    expect(await messages(text, "post.mdx")).toEqual([
      "5 Unexpected article `a` before `amazing`, expected `an`",
    ]);
  });
});
