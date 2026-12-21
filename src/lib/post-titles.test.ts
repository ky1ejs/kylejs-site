import { describe, expect, it } from "vitest";
import {
  fillPostLinkTitles,
  frontmatterTitle,
  linkedPostId,
  postTitles,
} from "./post-titles";

describe("linkedPostId", () => {
  it("takes the ID from a post link", () => {
    expect(linkedPostId("/posts/agent-loop-runs")).toBe("agent-loop-runs");
    expect(linkedPostId("/posts/agent-loop-runs#costs")).toBe(
      "agent-loop-runs",
    );
  });

  it("ignores other links", () => {
    expect(linkedPostId("/posts")).toBeUndefined();
    expect(linkedPostId("/posts/a/b")).toBeUndefined();
    expect(linkedPostId("https://example.com/posts/a")).toBeUndefined();
    expect(linkedPostId(undefined)).toBeUndefined();
  });
});

describe("frontmatterTitle", () => {
  it.each([
    ["title: Plain title", "Plain title"],
    [
      'title: "Lessons learned: 10 runs, $4k spent"',
      "Lessons learned: 10 runs, $4k spent",
    ],
    ["title: 'It''s quoted'", "It's quoted"],
    ["title: Plain title # a comment", "Plain title"],
    ["title: 'Quoted' # a comment", "Quoted"],
  ])("reads %s", (line, title) => {
    expect(
      frontmatterTitle(`---\n${line}\ndate: 2026-12-19\n---\n\nBody`),
    ).toBe(title);
  });

  it("is undefined without frontmatter", () => {
    expect(frontmatterTitle("title: Not frontmatter")).toBeUndefined();
  });

  it("is undefined for a form it doesn't read", () => {
    expect(frontmatterTitle("---\ntitle: >-\n  Folded\n---")).toBeUndefined();
    expect(frontmatterTitle('---\ntitle: "unterminated\n---')).toBeUndefined();
  });
});

describe("postTitles", () => {
  it("has a title for every post", () => {
    const titles = postTitles();
    expect(titles.get("agent-loop-runs")).toBe(
      "Eleven software factory runs: 178 PRs for $4,655",
    );
    expect(titles.get("software-factory-primitives")).toBe(
      "Software Factory Primitives",
    );
  });
});

describe("fillPostLinkTitles", () => {
  const titles = new Map([["a-post", "New title & more"]]);

  it("sets a filled-in link to the current title", () => {
    expect(
      fillPostLinkTitles(
        '<p><a href="/posts/a-post" data-post-link="a-post">Old title</a></p>',
        titles,
      ),
    ).toBe(
      '<p><a href="/posts/a-post" data-post-link="a-post">New title &amp; more</a></p>',
    );
  });

  it("leaves other links alone", () => {
    const html = '<a href="/posts/a-post">Written text</a>';
    expect(fillPostLinkTitles(html, titles)).toBe(html);
  });

  it("fails on a link to a post that no longer exists", () => {
    expect(() =>
      fillPostLinkTitles('<a data-post-link="gone">Old title</a>', titles),
    ).toThrow(/no post has that ID/);
  });
});
