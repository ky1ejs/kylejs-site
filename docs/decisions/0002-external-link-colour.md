# 0002 External links get their own colour

Date: 2026-12-19

## Context

Every link on the site was `accent-text` (purple), so a reader couldn't tell a link to another page here from one that leaves the site. Kyle asked for the two to look different.

## Choice

- Two tokens, in both themes: `linkExternal` (`--ks-link-external`) and `linkExternalHover`. Light is a deep cerulean (#0A6B8C, hover #064A5F); dark is a sky blue (#6CC6EA, hover #C4E9F8). Links within the site keep `accent-text` and `accent-hover`. Blue sits far enough from the purple accent, and from the green, amber and red callouts, to read as its own thing.
- A link is external when its `href` is an absolute `http(s)://` or protocol-relative URL to a host other than kylejs.me or kylejs.dev (which redirects here). One attribute selector in `src/styles/global.css`'s base layer sets the colour.
- Component link styles (`.ks-*` in the components layer, Tailwind utilities) still win over it, so nav, footer, social icons and project titles keep their own look. The one exception is `.ks-project-card-link`, the host line on a project card: a card always links off the site, so it uses the external colour.
- `tokens.test.ts` checks both colours at 4.5:1 on paper and surface, and `linkExternal` on every callout background.

## Why CSS, not a class added at build time

A build-time plugin would only reach Markdown and MDX bodies. The selector also covers links written in `.astro` pages and design-system components (the GitHub link at the foot of /projects, a project's Source link), needs no JavaScript and no markup change, and a new page gets it for free.

## What would reopen this

- The site moves to, or adds, another domain: add it to the selector's exclusions.
- A component needs an external link to look like body text, or the other way round: give it its own rule in `components.css`.
- Colour alone proves too weak a signal and an icon (such as ↗) is wanted as well.
