// Grammar slips in site content that the spelling check can't see, because
// every word is spelled right: a doubled word ("the the"), "a" or "an" before
// the wrong sound ("a automated"), "its" where "it's" is meant ("its just that"),
// a list where some items end with a full stop and others don't, and a
// paragraph whose last sentence has no full stop.
// Each check is narrow on purpose, so it fails CI only on a real mistake.
import { toString } from "mdast-util-to-string";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRetext from "remark-retext";
import retextEnglish from "retext-english";
import retextIndefiniteArticle from "retext-indefinite-article";
import retextRepeatedWords from "retext-repeated-words";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { VFile } from "vfile";

// Words that can't follow the possessive "its", so "its" there means "it's".
// "just" can ("its just verdict"), so it counts only before one of these.
const ITS_BEFORE = ["a", "an", "the", "been", "got", "just (?:that|a|an|the)"];
const itsPattern = new RegExp(
  `\\bits\\s+(${ITS_BEFORE.map((word) => word.replaceAll(" ", "\\s+")).join("|")})\\b`,
  "gi",
);

// Repeats that are written that way on purpose, keyed by the repeated word.
// Add one here only for a repeat a post means, like "tomato tomato".
const INTENTIONAL_REPEATS = new Set(["etc.", "tomato"]);

// A list item counts as a sentence when it has at least this many words.
// Shorter items, like a list of links or names, rarely take a full stop.
const SENTENCE_WORDS = 6;

// A paragraph needs a full stop when it has at least this many words. Shorter
// ones are usually labels, like "Calories: 2200" or a "See here" link.
const PARAGRAPH_WORDS = 6;

// Ends a sentence: a full stop, ?, !, :, ; or …, or an emoji (with any skin
// tone, flag or keycap parts), which these posts use to end a sentence, then
// any closing quotes or brackets.
const SENTENCE_END =
  /(?:[.!?:;…]|(?:[\p{Extended_Pictographic}\p{Regional_Indicator}]|\u20E3)(?:[\p{Emoji_Modifier}\p{Regional_Indicator}\p{Extended_Pictographic}]|\uFE0F|\u200D|\u20E3)*)["'’”)\]]*$/u;

// A callout's title on a line of its own, like "[!NOTE] Before you start".
const CALLOUT_TITLE = /^\[![A-Za-z]+\][+-]?[^\n]*$/;

// A paragraph that is only a link, an image, emphasis, HTML or an MDX
// component, like a bold TL;DR or an italic "See here" line, isn't a sentence.
const STANDALONE = new Set([
  "link",
  "image",
  "emphasis",
  "strong",
  "html",
  "mdxJsxTextElement",
  "mdxTextExpression",
]);

// A paragraph made only of these, like two screenshots side by side, isn't
// a sentence either.
const MEDIA = new Set([
  "image",
  "html",
  "mdxJsxTextElement",
  "mdxTextExpression",
]);

// Frontmatter is YAML, not prose: blank it out but keep the line numbers.
const withoutFrontmatter = (text) =>
  text.replace(/^---\n[\s\S]*?\n---\n/, (block) => block.replace(/[^\n]/g, ""));

const english = unified()
  .use(retextEnglish)
  .use(retextRepeatedWords)
  .use(retextIndefiniteArticle);

function itsProblems(tree) {
  const problems = [];
  visit(tree, "text", (node) => {
    for (const match of node.value.matchAll(itsPattern)) {
      problems.push({
        line:
          node.position.start.line +
          (node.value.slice(0, match.index).match(/\n/g)?.length ?? 0),
        message: `Use "it's" (it is) instead of "its" in "${match[0].replace(/\s+/g, " ")}"`,
      });
    }
  });
  return problems;
}

function lastParagraph(item) {
  return item.children.filter((child) => child.type === "paragraph").at(-1);
}

function listProblems(tree) {
  const problems = [];
  visit(tree, "list", (list) => {
    const items = list.children.map((item) => {
      const paragraph = lastParagraph(item);
      return {
        item,
        paragraph,
        text: paragraph ? toString(paragraph).trim() : "",
      };
    });
    if (items.length < 2) return;
    if (items.some(({ text }) => text.split(/\s+/).length < SENTENCE_WORDS)) {
      return;
    }
    const ended = items.filter(({ text }) => /[.!?]["')’”]?$/.test(text));
    // Flag only the odd ones out: more than half the items end with a full stop.
    // A list split evenly is more often a choice than a slip, so it passes.
    if (ended.length === items.length || ended.length * 2 <= items.length) {
      return;
    }
    for (const { item, paragraph, text } of items) {
      if (ended.some((done) => done.item === item)) continue;
      if (/[:;,]$/.test(text)) continue;
      problems.push({
        line: (paragraph ?? item).position.end.line,
        message: `List item has no full stop, but ${ended.length} of the ${items.length} items in its list do`,
      });
    }
  });
  return problems;
}

function paragraphProblems(tree) {
  const problems = [];
  visit(tree, "paragraph", (paragraph, _index, parent) => {
    if (parent?.type === "listItem" || parent?.type === "footnoteDefinition") {
      return;
    }
    const children = paragraph.children.filter(
      (child) => !(child.type === "text" && !child.value.trim()),
    );
    if (children.length === 1 && STANDALONE.has(children[0].type)) return;
    if (children.every((child) => MEDIA.has(child.type))) return;
    // Only links, images and emphasis, like an image with an italic caption.
    if (!children.some((child) => child.type === "text")) return;
    const text = toString(paragraph).trim();
    if (parent?.type === "blockquote" && CALLOUT_TITLE.test(text)) return;
    if (text.split(/\s+/).length < PARAGRAPH_WORDS) return;
    if (SENTENCE_END.test(text)) return;
    // A lead-in that ends with a colon, then a link on the next line.
    const lastText = children.findLast((child) => child.type === "text");
    const afterLastText = children.slice(children.indexOf(lastText) + 1);
    if (
      afterLastText.length > 0 &&
      afterLastText.every((child) => STANDALONE.has(child.type)) &&
      lastText.value.trim().endsWith(":")
    ) {
      return;
    }
    problems.push({
      line: paragraph.position.end.line,
      message: "Paragraph has no full stop at the end",
    });
  });
  return problems;
}

/** Problems in one Markdown or MDX file, each with a line and a message. */
export async function proseProblems(text, path = "file.md") {
  const source = withoutFrontmatter(text);
  const parse = (...plugins) => {
    const parser = unified().use(remarkParse);
    for (const plugin of plugins) parser.use(plugin);
    if (path.endsWith(".mdx")) parser.use(remarkMdx);
    return parser.parse(source);
  };
  // The word checks read plain Markdown, where a table row is text they
  // check; under GFM their converter skips table cells. The full-stop check
  // needs GFM, so it doesn't read a table row or footnote as a paragraph.
  const tree = parse();
  const gfmTree = parse(remarkGfm);

  const file = new VFile({ path, value: source });
  await unified().use(remarkRetext, english).run(tree, file);
  const retextProblems = file.messages
    .filter(
      (message) =>
        message.source !== "retext-repeated-words" ||
        !INTENTIONAL_REPEATS.has(message.actual?.split(/\s+/)[0].toLowerCase()),
    )
    .map((message) => ({
      line: message.line,
      message: message.reason,
    }));

  return [
    ...retextProblems,
    ...itsProblems(tree),
    ...listProblems(tree),
    ...paragraphProblems(gfmTree),
  ].sort((a, b) => a.line - b.line);
}
