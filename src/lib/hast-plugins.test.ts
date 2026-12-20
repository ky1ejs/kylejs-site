import { markdownToHtml } from "satteri";
import { describe, expect, it } from "vitest";
import hastCallouts from "./hast-callouts";
import hastPostLinks from "./hast-post-links";
import hastTableScroll from "./hast-table-scroll";

const callout = (markdown: string) =>
  markdownToHtml(markdown, { hastPlugins: [hastCallouts] }).html;
const postLinks = (markdown: string) =>
  markdownToHtml(markdown, { hastPlugins: [hastPostLinks] }).html;

describe("hast-callouts", () => {
  it("renders a titled callout as an aside", () => {
    const html = callout("> [!NOTE] Heads up\n> Body text");
    expect(html).toContain('<aside class="ks-callout" data-type="note">');
    expect(html).toContain("Heads up</p>");
    expect(html).toContain("Body text");
  });

  it("renders Obsidian's - fold marker as a closed details callout", () => {
    const html = callout("> [!info]- What the columns mean\n> Body text");
    expect(html).toMatch(/<details class="ks-callout" data-type="note">/);
    expect(html).toContain('<summary class="ks-callout-title">');
    expect(html).toContain("What the columns mean</summary>");
    expect(html).not.toContain(" open");
  });

  it("renders the + fold marker as an open details callout", () => {
    expect(callout("> [!TIP]+ Try this\n> Body text")).toMatch(
      /<details class="ks-callout" data-type="tip" open/,
    );
  });

  it("gives an untitled callout its type's title and keeps the body", () => {
    const html = callout("> [!WARNING]\n> First line of the body");
    expect(html).toContain("Warning</p>");
    expect(html).toMatch(/ks-callout-body">[\s\S]*First line of the body/);
  });

  it("titles [!INFO] Info", () => {
    expect(callout("> [!INFO]\n> Body text")).toContain("Info</p>");
  });
});

describe("hast-post-links", () => {
  it("fills an empty post link with the post's title", () => {
    expect(postLinks("[](/posts/software-factory-primitives)")).toContain(
      '<a href="/posts/software-factory-primitives" data-post-link="software-factory-primitives">Software Factory Primitives</a>',
    );
  });

  it("fills an empty post link with a fragment", () => {
    expect(
      postLinks("[](/posts/software-factory-primitives#foundations)"),
    ).toContain(">Software Factory Primitives</a>");
  });

  it("keeps an image link's image", () => {
    const html = postLinks(
      "[![Cover](/cover.png)](/posts/software-factory-primitives)",
    );
    expect(html).toContain('<img src="/cover.png" alt="Cover"');
    expect(html).not.toContain("Software Factory Primitives");
  });

  it("keeps link text that is written out", () => {
    expect(
      postLinks("[my primitives post](/posts/software-factory-primitives)"),
    ).toContain(
      '<a href="/posts/software-factory-primitives">my primitives post</a>',
    );
  });

  it("fails on an empty link to a post that doesn't exist", () => {
    expect(() => postLinks("[](/posts/no-such-post)")).toThrow(
      /no post has that ID/,
    );
  });
});

describe("hast-table-scroll", () => {
  const tables = (markdown: string) =>
    markdownToHtml(markdown, { hastPlugins: [hastTableScroll] }).html;
  const table = "| a | b |\n| - | - |\n| 1 | 2 |";

  it("wraps a table in a focusable box that scrolls sideways", () => {
    const html = tables(table);
    expect(html).toMatch(
      /^<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>/,
    );
    expect(html.trim()).toMatch(/<\/table><\/div>$/);
  });

  it("names each box after its heading, numbered when the heading has several", () => {
    const html = tables(
      `## Costs\n\n${table}\n\n## Runs\n\n${table}\n\nText\n\n${table}`,
    );
    const names = [...html.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]);
    expect(names).toEqual(["Costs", "Runs, table 1", "Runs, table 2"]);
  });
});
