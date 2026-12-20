import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const BLOG_DIR = fileURLToPath(new URL("../content/blog/", import.meta.url));

// A link to a post on this site: /posts/<id>, with no trailing slash, and
// optionally a #fragment
const POST_HREF = /^\/posts\/([\w-]+)(?:#[\w-]*)?$/;

/** The post ID a link points at, or undefined when it isn't a post link. */
export function linkedPostId(href: unknown): string | undefined {
  return typeof href === "string" ? POST_HREF.exec(href)?.[1] : undefined;
}

/**
 * The `title:` value of a post's frontmatter, unquoted. Undefined when there
 * is none or it's written in a YAML form this doesn't read (a block scalar).
 */
export function frontmatterTitle(source: string): string | undefined {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1];
  const raw = frontmatter && /^title:[ \t]*(.+?)[ \t]*$/m.exec(frontmatter)?.[1];
  if (!raw || /^[>|]/.test(raw)) return undefined;
  try {
    if (raw.startsWith('"')) return JSON.parse(raw) as string;
  } catch {
    return undefined;
  }
  if (raw.startsWith("'")) {
    const quoted = /^'((?:[^']|'')*)'(?:\s+#.*)?$/.exec(raw)?.[1];
    return quoted?.replaceAll("''", "'");
  }
  // An unquoted value ends at a comment
  return raw.replace(/\s+#.*$/, "");
}

/** Every post's title by ID (its file name), read from the blog folder. */
export function postTitles(dir = BLOG_DIR): Map<string, string> {
  const titles = new Map<string, string>();
  for (const file of readdirSync(dir)) {
    const id = /^(.+)\.mdx?$/.exec(file)?.[1];
    if (!id) continue;
    const title = frontmatterTitle(readFileSync(join(dir, file), "utf8"));
    if (title) titles.set(id, title);
  }
  return titles;
}

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// A link that hast-post-links filled in: <a … data-post-link="id" …>Title</a>
const FILLED_LINK = /(<a\b[^>]*\bdata-post-link="([\w-]+)"[^>]*>)[^<]*(<\/a>)/g;

/**
 * Sets each filled-in post link's text in a built page to the current title.
 * Throws when a link names a post that no longer exists or whose title can't
 * be read, which a cached render would otherwise ship.
 */
export function fillPostLinkTitles(html: string, titles: Map<string, string>): string {
  return html.replace(FILLED_LINK, (_link, open: string, id: string, close: string) => {
    const title = titles.get(id);
    if (!title) {
      throw new Error(`A link to /posts/${id} has no text, and no post has that ID`);
    }
    return `${open}${escapeHtml(title)}${close}`;
  });
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Astro caches each post's rendered HTML and renders it again only when its
 * own file changes, so a link filled in by hast-post-links can hold a title
 * that has since changed. After the build, this sets every such link to the
 * post's current title.
 */
export function postLinkTitles(): AstroIntegration {
  return {
    name: "post-link-titles",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const titles = postTitles();
        for (const file of htmlFiles(fileURLToPath(dir))) {
          const html = readFileSync(file, "utf8");
          const updated = fillPostLinkTitles(html, titles);
          if (updated !== html) writeFileSync(file, updated);
        }
      },
    },
  };
}
