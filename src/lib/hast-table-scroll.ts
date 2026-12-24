import { defineHastPlugin, type HastNode } from "satteri";

const HEADING = /^h[1-6]$/;

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value;
  if ("children" in node)
    return (node.children as HastNode[]).map(textOf).join("");
  return "";
}

// A heading, or the wrapper hast-heading-links puts around one
function headingIn(node: HastNode): HastNode | undefined {
  if (node.type !== "element") return undefined;
  if (HEADING.test(node.tagName)) return node;
  return node.children.find(
    (child) => child.type === "element" && HEADING.test(child.tagName),
  );
}

function isTable(node: HastNode): boolean {
  if (node.type !== "element") return false;
  if (node.tagName === "table") return true;
  const className = node.properties.className;
  return (
    node.tagName === "div" &&
    Array.isArray(className) &&
    className.includes("table-scroll")
  );
}

/**
 * The scroll box's accessible name: the heading the table sits under, with
 * a number when that heading has more than one table, so each region on a
 * page has its own name.
 */
function regionName(siblings: HastNode[], index: number): string {
  let tablesBefore = 0;
  for (let i = index - 1; i >= 0; i--) {
    const node = siblings[i];
    if (isTable(node)) tablesBefore++;
    const headingNode = headingIn(node);
    if (headingNode) {
      const heading = textOf(headingNode).replace(/\s+/g, " ").trim();
      const tablesAfter = siblings
        .slice(index + 1)
        .findIndex((n) => headingIn(n) !== undefined);
      const rest = siblings.slice(
        index + 1,
        tablesAfter === -1 ? undefined : index + 1 + tablesAfter,
      );
      const several = tablesBefore > 0 || rest.some(isTable);
      return several ? `${heading}, table ${tablesBefore + 1}` : heading;
    }
  }
  return tablesBefore > 0 ? `Table ${tablesBefore + 1}` : "Table";
}

/**
 * Sätteri hast plugin that wraps each table in a box that scrolls sideways,
 * so a table wider than a phone scrolls on its own instead of making the
 * whole page scroll. The box takes keyboard focus, so it can be scrolled
 * without a pointer, and is named after the heading the table sits under.
 */
export default defineHastPlugin({
  name: "table-scroll",
  element: {
    filter: ["table"],
    visit(node, ctx) {
      const parent = ctx.parent(node);
      const index = ctx.indexOf(node);
      const name =
        parent && index !== undefined
          ? regionName(parent.children as HastNode[], index)
          : "Table";
      ctx.wrapNode(node, {
        type: "element",
        tagName: "div",
        properties: {
          className: ["table-scroll"],
          tabIndex: 0,
          role: "region",
          ariaLabel: name,
        },
        children: [],
      });
    },
  },
});
