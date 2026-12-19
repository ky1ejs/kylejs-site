# 0002 External links get their own colour

Date: 2026-12-19

## Context

Every link on the site was `accent-text` (purple), so a reader couldn't tell a link to another page here from one that leaves the site. Kyle asked for the two to look different.

## Choice

- Two tokens, in both themes: `linkExternal` (`--ks-link-external`) and `linkExternalHover`. Light is a deep cerulean (#0A6B8C, hover #064A5F); dark is a pale sky blue (#A8EAF7, hover #DBF6FC). Links within the site keep `accent-text` and `accent-hover`. Blue sits far enough from the purple accent, and from the green, amber and red callouts, to read as its own thing.
- The two link colours also differ in lightness, at least 1.4:1, because hue alone disappears for red-green colour-blind readers. A first dark blue (#6CC6EA) was as light as the dark purple and, simulated for deuteranopia, nearly matched it; the cold review on PR 543 caught it.
- A link is external when its `href` is an absolute `http(s)://` or protocol-relative URL to a host other than kylejs.me or kylejs.dev (which redirects here). One attribute selector in `src/styles/global.css`'s base layer sets the colour.
- The base `a` rule sets `--ks-link` and `--ks-link-hover` on every link (purple), the external rule switches them to blue, and it sets `--ks-link-external-cue` on external links only. Component link styles (`.ks-*` in the components layer, Tailwind utilities) still win over the base colour, so nav, footer and social icons look as they did. Components whose links turn a colour read these instead of `accent-text`: a project title's underline is blue at rest when it leaves the site, and its hover, a byline name's hover and a project card's hover border follow `--ks-link`. A project card's host line and the GitHub repo card always point off the site, so they use the external colour directly.
- `tokens.test.ts` checks both colours at 4.5:1 on paper and surface, `linkExternal` on every callout background, and the 1.4:1 lightness gap from `accentText` in each theme.

## Why CSS, not a class added at build time

A build-time plugin would only reach Markdown and MDX bodies. The selector also covers links written in `.astro` pages and design-system components (the GitHub link at the foot of /projects, a project's Source link), needs no JavaScript and no markup change, and a new page gets it for free.

## What would reopen this

- The site moves to, or adds, another domain: add it to the selector's exclusions.
- A new component that colours its links should read `--ks-link`; if it shouldn't follow the destination, give it its own rule in `components.css`.
- Colour alone proves too weak a signal and an icon (such as ↗) is wanted as well.
