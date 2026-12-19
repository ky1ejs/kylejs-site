// What each section page's share card says. Kept apart from og.ts, which
// reads content collections, so og-copy.test.ts can check it against the pages.
import type { OgCard, TitleWord } from "./og-card";

/** "A title" → words, none struck. */
export const words = (text: string): TitleWord[] =>
  text.split(/\s+/).map((word) => ({ text: word }));

/** The home page hero, as `index.astro` renders it. og-copy.test.ts keeps the two in step. */
const HERO: TitleWord[] = [
  ...words("I like to build teams and create things, mostly with"),
  { text: "an IDE", struck: true },
  ...words("agents, a camera or a 3D printer."),
];

/** The role line under the name, as the home page hero shows it (og-copy.test.ts). */
export const ROLE = "Staff Engineer · Spotify · NYC";

/** Section pages, keyed by path. Each title matches its page's heading (og-copy.test.ts). */
export const SECTION_CARDS: Record<string, OgCard> = {
  index: { eyebrow: "Personal site", title: HERO },
  posts: {
    eyebrow: "Writing",
    title: words("My projects, learnings and thinking"),
  },
  projects: {
    eyebrow: "Projects",
    title: words("Active, inactive and archived tinkerings of mine."),
  },
  about: { eyebrow: "About", title: words("Hello") },
};
