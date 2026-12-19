import { defineHastPlugin } from "satteri";

/**
 * Sätteri hast plugin that wraps each table in a box that scrolls sideways,
 * so a table wider than a phone scrolls on its own instead of making the
 * whole page scroll. The box can take keyboard focus, so it can be scrolled
 * without a pointer.
 */
export default defineHastPlugin({
  name: "table-scroll",
  element: {
    filter: ["table"],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: "element",
        tagName: "div",
        properties: {
          className: ["table-scroll"],
          tabIndex: 0,
          role: "region",
          ariaLabel: "Table, scrolls sideways",
        },
        children: [],
      });
    },
  },
});
