import { defineHastPlugin } from "satteri";
import { linkedPostId, postTitles } from "./post-titles.ts";

/**
 * Sätteri hast plugin that fills in a link to another post with that post's
 * title, so the link never shows an old title.
 *
 * Input:  [](/posts/agent-loop-runs)   (a post link with empty text)
 * Output: <a href="/posts/agent-loop-runs" data-post-link="agent-loop-runs">Eleven software factory runs: …</a>
 *
 * A link with its own text or an image keeps it. A post link with empty text
 * that names no post fails the build. Astro caches rendered posts, so the
 * postLinkTitles integration (post-titles.ts) sets each `data-post-link`
 * link to the current title again after the build. In `pnpm dev`, a renamed
 * post's title reaches the links to it once the linking post is saved.
 */
export default function hastPostLinks() {
  let titles: Map<string, string> | undefined;

  return defineHastPlugin({
    name: "post-links",
    element: {
      filter: ["a"],
      visit(node, ctx) {
        const id = linkedPostId(node.properties.href);
        if (!id) return;
        const hasContent = node.children.some(
          (child) => child.type !== "text" || child.value.trim() !== "",
        );
        if (hasContent) return;

        titles ??= postTitles();
        const title = titles.get(id);
        if (!title) {
          throw new Error(`Link to /posts/${id} has no text, and no post has that ID`);
        }
        ctx.replaceNode(node, {
          type: "element",
          tagName: "a",
          properties: { ...node.properties, dataPostLink: id },
          children: [{ type: "text", value: title }],
        });
      },
    },
  });
}
