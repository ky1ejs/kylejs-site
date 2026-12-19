import { defineHastPlugin } from "satteri";
import { linkedPostId, postTitles } from "./post-titles.ts";

/**
 * Sätteri hast plugin that fills in a link to another post with that post's
 * current title, so the link never goes stale when the title changes.
 *
 * Input:  [](/posts/agent-loop-runs)   (a post link with empty text)
 * Output: <a href="/posts/agent-loop-runs">Lessons learned: …</a>
 *
 * A link with its own text keeps it. A post link with empty text that names
 * no post fails the build. Exported as a factory so each document reads the
 * titles afresh, which keeps `pnpm dev` current when a title changes.
 */
export default function hastPostLinks() {
  let titles: Map<string, string> | undefined;

  return defineHastPlugin({
    name: "post-links",
    element: {
      filter: ["a"],
      visit(node, ctx) {
        const id = linkedPostId(node.properties.href);
        if (!id || ctx.textContent(node).trim() !== "") return;

        titles ??= postTitles();
        const title = titles.get(id);
        if (!title) {
          throw new Error(`Link to /posts/${id} has no text, and no post has that ID`);
        }
        ctx.replaceNode(node, {
          type: "element",
          tagName: "a",
          properties: { ...node.properties },
          children: [{ type: "text", value: title }],
        });
      },
    },
  });
}
