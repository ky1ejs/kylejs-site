import { describe, expect, it } from "vitest";
import { frontmatterTitle, linkedPostId, postTitles } from "./post-titles";

describe("linkedPostId", () => {
  it("takes the ID from a post link", () => {
    expect(linkedPostId("/posts/agent-loop-runs")).toBe("agent-loop-runs");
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
    ['title: "Lessons learned: 10 runs, $4k spent"', "Lessons learned: 10 runs, $4k spent"],
    ["title: 'It''s quoted'", "It's quoted"],
  ])("reads %s", (line, title) => {
    expect(frontmatterTitle(`---\n${line}\ndate: 2026-12-19\n---\n\nBody`)).toBe(title);
  });

  it("is undefined without frontmatter", () => {
    expect(frontmatterTitle("title: Not frontmatter")).toBeUndefined();
  });
});

describe("postTitles", () => {
  it("has a title for every post", () => {
    const titles = postTitles();
    expect(titles.get("agent-loop-runs")).toBe(
      "Lessons learned: 10 software factory runs, $4k spent, 154 PRs",
    );
    expect(titles.get("software-factory-primitives")).toBe("Software Factory Primitives");
  });
});
