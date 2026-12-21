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
  let fenced = false;
  lines.forEach((line, i) => {
    const at = `line ${i + 1}`;
    // An SVG shown as code in a fence or a code span is text, not markup
    if (!inside && /^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    if (!inside && line.replace(/`[^`]*`/g, "").includes("<svg")) {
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

// Animation in a post's diagram sits in an aria-hidden .ks-motion group, which
// prose.css hides for reduced motion, so the still diagram underneath must
// carry the meaning. Each animated mark starts hidden and loops until a tap on
// its diagram stops it, and is never frozen, so a stopped diagram ends still.
function motionProblems(source: string): string[] {
  const problems: string[] = [];
  for (const [svg] of source.matchAll(/<svg[\s\S]*?<\/svg>/g)) {
    if (!svg.includes("<animate")) continue;
    const id = /^<svg[^>]*\sid="([^"]+)"/.exec(svg)?.[1];
    // Cut out each motion group by counting nested <g> tags
    let rest = svg;
    const groups: string[] = [];
    for (let start = rest.indexOf('<g class="ks-motion"'); start !== -1; start = rest.indexOf('<g class="ks-motion"')) {
      let depth = 0;
      let end = start;
      for (const m of rest.slice(start).matchAll(/<g[\s>]|<\/g>/g)) {
        depth += m[0] === "</g>" ? -1 : 1;
        if (depth === 0) {
          end = start + m.index + 4;
          break;
        }
      }
      groups.push(rest.slice(start, end));
      rest = rest.slice(0, start) + rest.slice(end);
    }
    const name = id ?? svg.slice(0, 60);
    if (rest.includes("<animate")) problems.push(`${name}: animation outside a ks-motion group`);
    for (const group of groups) {
      if (!/^<g class="ks-motion" aria-hidden="true"/.test(group)) problems.push(`${name}: ks-motion group isn't aria-hidden`);
      for (const [, tag] of group.matchAll(/(<(?!animate)[a-z]\w*\b[^>]*>)(?=<animate)/g)) {
        if (!/\sopacity="0"/.test(tag)) problems.push(`${name}: ${tag} doesn't start at opacity="0"`);
      }
      for (const [tag] of group.matchAll(/<animate(?:Motion)?\b[^>]*>/g)) {
        if (!tag.includes('repeatCount="indefinite"')) problems.push(`${name}: ${tag} doesn't loop`);
        if (tag.includes('fill="freeze"')) problems.push(`${name}: ${tag} freezes`);
        if (!id || !tag.includes(`end="${id}.click"`)) problems.push(`${name}: ${tag} doesn't stop on a tap`);
      }
    }
  }
  return problems;
}

describe("inline SVG in posts", () => {
  it.each(posts)("%s keeps its SVGs as raw HTML blocks", (file) => {
    expect(svgProblems(readFileSync(`${dir}/${file}`, "utf8"))).toEqual([]);
  });

  it("ignores an SVG shown as code", () => {
    expect(svgProblems("Use `<svg>` inline.\n\nText\n\n```html\n<svg><text>a</text>\n\n</svg>\n```")).toEqual([]);
  });

  it("flags an SVG that Markdown would wrap in a paragraph", () => {
    expect(svgProblems('text\n<svg role="img"><text>--watch</text></svg>')).toEqual([
      "line 2: more after the <svg> opening tag",
      "line 2: no blank line before <svg>",
    ]);
  });

  it.each(posts)("%s keeps diagram motion optional and stoppable", (file) => {
    expect(motionProblems(readFileSync(`${dir}/${file}`, "utf8"))).toEqual([]);
  });

  it("flags motion that can't be stopped or hidden", () => {
    const svg = (body: string) => `<svg id="d" role="img">\n${body}\n</svg>`;
    expect(motionProblems(svg('<circle r="6"><animate repeatCount="indefinite"/></circle>'))).toEqual([
      "d: animation outside a ks-motion group",
    ]);
    expect(
      motionProblems(svg('<g class="ks-motion"><circle r="6"><animate repeatCount="indefinite" fill="freeze"/></circle></g>')),
    ).toEqual([
      "d: ks-motion group isn't aria-hidden",
      'd: <circle r="6"> doesn\'t start at opacity="0"',
      'd: <animate repeatCount="indefinite" fill="freeze"/> freezes',
      'd: <animate repeatCount="indefinite" fill="freeze"/> doesn\'t stop on a tap',
    ]);
    expect(
      motionProblems(
        svg('<g class="ks-motion" aria-hidden="true"><g><circle r="6" opacity="0"><animate repeatCount="indefinite" end="d.click"/></circle></g></g>'),
      ),
    ).toEqual([]);
    expect(
      motionProblems(
        svg('<g class="ks-motion" aria-hidden="true"><circle r="6" opacity="0"><animate repeatCount="2" end="d.click"/></circle></g>'),
      ),
    ).toEqual(['d: <animate repeatCount="2" end="d.click"/> doesn\'t loop']);
  });
});
