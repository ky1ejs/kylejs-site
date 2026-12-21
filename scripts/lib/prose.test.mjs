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
      `5 Use "it's" (it is) instead of "its" in "its just that"`,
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
      "and wraps, so its just that AI helps.",
      "",
      "- The first item in this list ends with a full stop.",
      "- The second item in this list is missing its full stop",
      "  - a nested item",
      "- The third item in this list ends with a full stop.",
    ].join("\n");
    expect(await messages(text)).toEqual([
      `2 Use "it's" (it is) instead of "its" in "its just that"`,
      "5 List item has no full stop, but 2 of the 3 items in its list do",
    ]);
  });

  it("points at a list item that wraps or has several paragraphs", async () => {
    const text = [
      "- The first item in this list ends with a full stop.",
      "- The second item in this list wraps",
      "  onto a second line without a full stop",
      "- The third item has a paragraph that ends with a full stop.",
      "",
      "  And a second paragraph that doesn't end with one",
      "- The fourth item in this list ends with a full stop.",
      "- The fifth item in this list ends with a full stop.",
    ].join("\n");
    expect(await messages(text)).toEqual([
      "3 List item has no full stop, but 3 of the 5 items in its list do",
      "6 List item has no full stop, but 3 of the 5 items in its list do",
    ]);
  });

  it("passes words that can follow a possessive its", async () => {
    const text =
      "The team kept its going rate, its not-for-profit arm and its just verdict.";
    expect(await messages(text)).toEqual([]);
  });

  it("finds its for it's across a line break", async () => {
    const text = ["We kept metrics for years, its", "just that AI helps."].join(
      "\n",
    );
    expect(await messages(text)).toEqual([
      `1 Use "it's" (it is) instead of "its" in "its just that"`,
    ]);
  });

  it("lets an intentional repeat through at the start of a sentence", async () => {
    expect(await messages("Tomato tomato, it's all the same.")).toEqual([]);
  });

  it("finds a paragraph with no full stop at the end", async () => {
    const text = [
      "This decision depends on the blast radius of the spec",
      "and a few other criteria that I've specified in the skill",
      "",
      "[Capped cold review](#a), and the merge gate in [Watching main](#b)",
    ].join("\n");
    expect(await messages(text)).toEqual([
      "2 Paragraph has no full stop at the end",
      "4 Paragraph has no full stop at the end",
    ]);
  });

  it("passes paragraphs that aren't sentences", async () => {
    const text = [
      "## A heading with no full stop at all here",
      "",
      "**_TL;DR_: a bold line that stands on its own as a summary**",
      "",
      "*[See here in kstack, with a long link text](https://example.com)*",
      "",
      "Calories: 2450 (my maintenance)",
      "",
      "![First screenshot of the app](a.png) ![Second screenshot of the app](b.png)",
      "",
      "Pro plans can now use it without having to buy credits! 🎉",
      "",
      "A question with a link after it? ([Decisions](#decisions)).",
      "",
      "Lead-in to a list of items that follows below:",
      "",
      "| Column one heading | Column two heading |",
      "| --- | --- |",
      "| a cell with no full stop in it | another cell with no full stop |",
      "",
      "```",
      "a code block with no full stop in it at all",
      "```",
    ].join("\n");
    expect(await messages(text)).toEqual([]);
  });

  it("passes callout titles, footnotes, captions and emoji endings", async () => {
    const text = [
      "> [!NOTE] Things to remember before you start",
      ">",
      "> - an item in the callout",
      "",
      "![A screenshot of the app](a.png)",
      "*An italic caption under the screenshot*",
      "",
      "A sentence with a footnote at the end.[^a]",
      "",
      "[^a]: Smith et al, A study of fish in rivers 2003",
      "",
      "We finished the whole thing in a day 👍🏽",
      "",
      "Off to the coast for the week (yay 🎉)",
      "",
      "Step one is the very first step here 1️⃣",
      "",
      "The video that shows the whole technique is here:",
      "https://www.youtube.com/watch?v=abc",
    ].join("\n");
    expect(await messages(text)).toEqual([]);
  });

  it("still checks words in table cells", async () => {
    const text = [
      "| Note |",
      "| --- |",
      "| We reached the the end with a apple. |",
    ].join("\n");
    expect(await messages(text)).toEqual([
      "3 Unexpected repeated `the`, remove one occurrence",
      "3 Unexpected article `a` before `apple`, expected `an`",
    ]);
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
