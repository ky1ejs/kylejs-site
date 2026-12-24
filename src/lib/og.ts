// Which pages get a generated share card, and what each says. Pages with an
// image of their own (posts with `shareImage`) keep it and get no card.
import { getCollection } from "astro:content";
import type { OgCard } from "./og-card";
import { SECTION_CARDS, words } from "./og-copy";

const MONTH = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export interface OgPage {
  /** Path without a leading slash or extension: "index", "posts/why-blog". */
  path: string;
  card: OgCard;
}

export async function ogPages(): Promise<OgPage[]> {
  const posts = (await getCollection("blog")).filter((p) => !p.data.shareImage);
  return [
    ...Object.entries(SECTION_CARDS).map(([path, card]) => ({ path, card })),
    ...posts.map((post) => ({
      path: `posts/${post.id}`,
      card: {
        eyebrow: `Writing · ${MONTH.format(post.data.date)}`,
        title: words(post.data.title),
        art: post.data.shareArt,
      },
    })),
  ];
}

/** The card for a page's pathname ("/", "/about", "/posts/x"), or undefined if it has none. */
export async function ogImageFor(
  pathname: string,
): Promise<string | undefined> {
  const path = pathname === "/" ? "index" : pathname.replace(/^\//, "");
  const pages = await ogPages();
  return pages.some((p) => p.path === path) ? `/og/${path}.jpg` : undefined;
}
