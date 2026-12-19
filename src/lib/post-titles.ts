import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BLOG_DIR = fileURLToPath(new URL("../content/blog/", import.meta.url));

// A link to a post on this site: /posts/<id>, with no trailing slash
const POST_HREF = /^\/posts\/([\w-]+)$/;

/** The post ID a link points at, or undefined when it isn't a post link. */
export function linkedPostId(href: unknown): string | undefined {
  return typeof href === "string" ? POST_HREF.exec(href)?.[1] : undefined;
}

/** The `title:` value of a post's frontmatter, unquoted. */
export function frontmatterTitle(source: string): string | undefined {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1];
  const raw = frontmatter && /^title:[ \t]*(.+?)[ \t]*$/m.exec(frontmatter)?.[1];
  if (!raw) return undefined;
  if (raw.startsWith('"')) return JSON.parse(raw) as string;
  if (raw.startsWith("'")) return raw.slice(1, -1).replaceAll("''", "'");
  return raw;
}

/** Every post's title by ID (its file name), read from the blog folder. */
export function postTitles(dir = BLOG_DIR): Map<string, string> {
  const titles = new Map<string, string>();
  for (const file of readdirSync(dir)) {
    const id = /^(.+)\.mdx?$/.exec(file)?.[1];
    if (!id) continue;
    const title = frontmatterTitle(readFileSync(`${dir}/${file}`, "utf8"));
    if (title) titles.set(id, title);
  }
  return titles;
}
