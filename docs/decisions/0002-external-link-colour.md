# 0002 External links get their own colour

Date: 2026-12-19

Amended: 2026-12-19 (PR 546), to give internal and external link underlines the same weight. The decision itself is unchanged.

## Context

Every link on the site was `accent-text` (purple), so a reader couldn't tell a link to another page here from one that leaves the site. Kyle asked for the two to look different.

## Choice

- Two tokens, in both themes: `linkExternal` (`--ks-link-external`) and `linkExternalHover`. Light is a deep cerulean (#0A6B8C, hover #064A5F); dark is a mid blue (#3D97E0, hover #8CC4F2). Links within the site keep `accent-text` and `accent-hover`. Blue sits far enough from the purple accent, and from the green, amber and red callouts, to read as its own thing.
- The external colour also differs in lightness, at least 1.4:1, from both the internal purple and body text, because hue alone disappears for red-green colour-blind readers. In dark, a first blue (#6CC6EA) was as light as the purple and nearly matched it under simulated deuteranopia; a second (#A8EAF7) was nearly as light as body text and read as plain underlined text under protanopia. The cold reviews on PR 543 caught both. The dark blue sits between the two, darker than the purple and far darker than the text.
- A link is external when its `href` is an absolute `http(s)://` or protocol-relative URL to a host other than kylejs.me or kylejs.dev (which redirects here). One attribute selector in `src/design/links.css` sets the colour. `global.css` imports it into the base layer, and so does Storybook's preview, so stories show the same link colours as the site.
- The base `a` rule sets `--ks-link` and `--ks-link-hover` on every link (purple), and the external rule switches them to blue. Component link styles (`.ks-*` in the components layer, Tailwind utilities) still win over the base colour, so nav and social icons look as they did. Components whose links turn a colour read these instead of `accent-text`: a project title's resting underline is purple or blue by destination, and its hover, a byline name's hover and a project card's hover border follow `--ks-link`. A project card's host line follows `--ks-link` too. The GitHub repo card always points to GitHub, so it uses the external colour directly.
- `tokens.test.ts` checks both colours at 4.5:1 on paper and surface, `linkExternal` on every callout background, and the 1.4:1 lightness gap from `accentText` and `ink` in each theme.
- Internal and external links get the same visual weight: an underline is never grey on one kind and coloured on the other. At first a project title's underline was blue only when it left the site and stayed grey otherwise, so on the home page the external links stood out over the internal ones (Kyle, 2026-12-19). Now project titles and footer links take their underline colour from `--ks-link`, purple or blue. `links.test.ts` checks that the project title and footer link rules end with an underline colour of `--ks-link`.

## Why CSS, not a class added at build time

A build-time plugin would only reach Markdown and MDX bodies. The selector also covers links written in `.astro` pages and design-system components (the GitHub link at the foot of /projects, a project's Source link), needs no JavaScript and no markup change, and a new page gets it for free.

## What would reopen this

- The site moves to, or adds, another domain: add it to the selector's exclusions.
- A new component that colours its links should read `--ks-link`; if it shouldn't follow the destination, give it its own rule in `components.css`.
- Colour alone proves too weak a signal and an icon (such as ↗) is wanted as well.
