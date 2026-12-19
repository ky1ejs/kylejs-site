import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Markdown keeps an inline SVG as raw HTML only when it starts a block on a
// line of its own. Otherwise it becomes a paragraph, and smart punctuation
// rewrites the chart's text (`--watch` turns into an en dash).
const dir = "src/content/blog";
const posts = readdirSync(dir).filter((file) => /\.mdx?$/.test(file));

function svgProblems(source: string): string[] {
  const lines = source.split("\n");
  const problems: string[] = [];
  let inside = false;
  lines.forEach((line, i) => {
    const at = `line ${i + 1}`;
    if (!inside && line.includes("<svg")) {
      if (!line.startsWith("<svg")) problems.push(`${at}: <svg> doesn't start the line`);
      else if (!/^<svg[^>]*>\s*$/.test(line)) problems.push(`${at}: more after the <svg> opening tag`);
      if (i > 0 && lines[i - 1].trim() !== "") problems.push(`${at}: no blank line before <svg>`);
      inside = !line.includes("</svg>");
      return;
    }
    if (inside) {
      if (line.trim() === "") problems.push(`${at}: blank line inside an SVG`);
      if (line.includes("</svg>")) inside = false;
    }
  });
  return problems;
}

describe("inline SVG in posts", () => {
  it.each(posts)("%s keeps its SVGs as raw HTML blocks", (file) => {
    expect(svgProblems(readFileSync(`${dir}/${file}`, "utf8"))).toEqual([]);
  });

  it("flags an SVG that Markdown would wrap in a paragraph", () => {
    expect(svgProblems('text\n<svg role="img"><text>--watch</text></svg>')).toEqual([
      "line 2: more after the <svg> opening tag",
      "line 2: no blank line before <svg>",
    ]);
  });
});
