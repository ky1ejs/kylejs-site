# Kyle's Personal Site - Development Guide

## Project Overview
An Astro personal website/blog built with TypeScript, Tailwind CSS, and MDX for content management. The site features a modern design with dark/light theme support and is optimized for performance with zero JavaScript shipped by default (React islands used only where interactivity is needed).

## Technology Stack
- **Framework**: Astro 7 (static output, Rust compiler, Vite 8)
- **Runtime**: Node.js 24.21.0 (`.nvmrc`; CI and Cloudflare Workers Builds read it). Astro needs >= 22.23.4; 24.21.0 is preinstalled on Cloudflare's build image, so builds skip the Node download
- **Cloud sessions**: the container's default Node is 22.22.0, too old for Astro. `.claude/hooks/session-start.sh` installs the `.nvmrc` version with nvm and puts it on PATH for every Bash command. If `node -v` is not 24.21.0, run `source /opt/nvm/nvm.sh && nvm use` once; do not debug further
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (CSS-first config via @tailwindcss/vite)
- **Package Manager**: pnpm
- **Content**: Astro Content Collections with MDX
- **Markdown**: Sätteri processor (`@astrojs/markdown-satteri`); GFM and smart punctuation are built in
- **Image Processing**: Sharp (via astro:assets)
- **UI Islands**: React (for Mermaid diagrams and interactive components)

## Available Scripts
- `pnpm dev` - Start development server
- `pnpm build` - Build for production (static output to `dist/`)
- `pnpm preview` - Preview production build locally
- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Run ESLint with auto-fix
- `pnpm check:spelling` - Spell check content, components and docs with cspell (US and UK English). Add real words it does not know to `words` in `cspell.config.yaml`
- `pnpm check:prose` - Grammar slips the spelling check can't see, in content (`scripts/lib/prose.mjs`): a doubled word ("the the"), "a" or "an" before the wrong sound, "its" where "it's" is meant ("its just that"), a list where most items end with a full stop but some don't, and a paragraph of six words or more with no full stop (headings, tables, code, lone links, images and emphasis are skipped). Drafts are skipped. CI runs it with lint. For a repeat a post means, like "tomato tomato", add the word to `INTENTIONAL_REPEATS`
- `pnpm knip` - Find unused files, dependencies and exports (runs in CI with lint)
- `GITHUB_TOKEN=$(gh auth token) node scripts/fetch-github-data.mjs github.json` - Collect the GitHub data the site shows: each project repo's language, stars, last non-bot commit, commits in 90 days, and `usedBy` (the project repos whose dependency graph names it). `.github/workflows/github-data.yaml` runs it every 6 hours, publishes the file on the `github-data` release and has Cloudflare rebuild `main`. Builds download that file (`src/lib/github-data.ts`) and need no token; a build that can't get it fails (until March 2027, one that finds nothing published uses the last copy committed to git). Never commit it. A private `activityRepo` needs the `GH_DATA_TOKEN` secret in CI, or it keeps its last published values. See `docs/decisions/0003-github-data-outside-git.md`
- `pnpm check:images` - After a build, fail on images in `public/` or built images over 400 KB
- `pnpm check:source-images` - Fail on a committed image in `src/assets/` with GPS in its EXIF, over 2400px on its long side, or over 1.5 MB. The repo is public, so originals are downloadable as committed; the build strips metadata only from what it serves. CI runs it as its own job in `build.yaml`
- `pnpm images:optimize [file ...]` - Fix what `check:source-images` flags: turn upright, strip all metadata but the colour profile, resize to 2400px. Run it on new photos before committing them
- `pnpm check:layout-shift` - After a build, load every page and navigate between pages in a phone-sized Chromium on a slow network. Fails on layout shift, on text a script rewrites after it is painted, or on a page wider than the phone's screen
- `pnpm check:back-navigation` - After a build, land on a page, follow a link, then go back and forward in a phone-sized Chromium on a slow network. Fails if a page the reader has already seen shows the loading skeleton
- `pnpm test` - Vitest: design token contrast and CSS sync, component markup
- `pnpm storybook` - Browse the design system at http://localhost:6006
- `pnpm build-storybook` then `pnpm test:design` - axe accessibility checks on every story in both themes, plus screenshot comparisons once reference images exist (see `tests/design/README.md`)

## Project Structure

### Pages (`/src/pages`)
- `index.astro` - Home page: hero, selected work (projects with `highlight`), area rail, then each area from the `areas` collection as a full band or a compact card
- `projects.astro` - Projects grouped by topic (`src/lib/project-groups.ts`) and sorted by activity in the HTML. Two `Segmented` controls let the reader regroup (topic, status from `src/lib/project-statuses.ts`, none) and resort (most active, last commit, A–Z); a page script moves the rows only on input
- `about.astro` - About page with bio toggle
- `posts/index.astro` - Blog listing
- `posts/[id].astro` - Individual blog post (dynamic route)
- `og/[...page].jpg.ts` - Share cards: a 1200×630 JPEG per page without its own image (`/og/index.jpg`, `/og/posts/<id>.jpg`), rendered at build time by satori and sharp

### Layouts (`/src/layouts`)
- `Base.astro` - Root HTML layout with theme script, SEO meta, ViewTransitions
- `Site.astro` - Site layout with header nav, footer
- `Post.astro` - Post layout wrapping Site with `.post` class

### Content (`/src/content`)
- `blog/` - MDX/MD blog posts (frontmatter: title, description?, date, shareImage?, shareArt?, reviewers?, areas?). `shareArt` draws the post's own picture on its share card in place of the headshot: `kind: stats` with up to three `{ value, label }` numbers, or `kind: steps` with up to four numbered steps of up to 16 characters and an optional `caption` of up to 32. Both are drawn large enough to read when a chat app shows the card 300px wide, so keep each label to a few short words, in sentence case, and leave detail to the post. Each step must fit on one line of its box, which the length limit alone doesn't guarantee: read the built card in `dist/og/posts/` after a change. `areas` lists area IDs (file names in `areas/`); the post shows under each on the home page. An unknown ID fails the build. Projects take the same field
- `drafts/` - Draft blog posts
- `areas/` - One file per area on the home page. Layout is content: `display: band | compact`, `order`, `media.layout: side | stack`. An image without `src` renders as a labelled placeholder; photos go in `src/assets/areas/` with `src` relative to the area file. Each slot has one shape (4:3 beside the items, 2:1 stacked): the build crops the photo to it, keeping `focus` (`center` by default, an edge or corner, or `attention`). `items` is for things that are neither posts nor projects (a print, say): posts and projects join an area through their own `areas` field. A band lists ranked projects, then posts newest first, then other projects (active first), then `items`
- `projects/` - One file per project for /projects (group, repo?, activityRepo?, url?, status?, order, highlight?, areas?; optional body becomes a note). `activityRepo` takes the project's stats from a repo that is not linked, such as a private one (Cut uses `cut-watch/cut`). `status` is usually omitted: the shown status comes from GitHub data (Archived when the repo is archived; Active with a commit in six months; In use when quiet but an active repo on the site depends on it; else Parked; see `docs/decisions/0001-project-status.md`). Set `experiment` or `archived` to override, `in-use` for something you still use that no repo depends on (In use instead of Parked; Active while it has recent commits), or `active`/`parked` to force that status when the data is wrong; there is no "shipped". `highlight` ranks a project in the home page's selected work, 1 first; omit it to leave the project off. Two projects with the same rank fail the build. Stats and the sort within a band or group come from the published GitHub data. A new project has no status or stats until its PR merges and the data refreshes, a few minutes later

### Design system (`/src/design`)
Framework-agnostic: plain CSS plus React components that only take props and return markup. Astro renders them to HTML at build time, so they ship no JavaScript. Design source: the "kylejs.me design system" canvas on claude.ai.
- `tokens.ts` - Source of truth for colour, type, space and radius. `tokens.css` declares the same values as `--ks-*` custom properties; `tokens.test.ts` fails if they drift or if a text colour drops below 4.5:1
- `components.css` - `.ks-*` component classes on the tokens. `prose.css` - post body styles (`.post`). `links.css` - link colours by destination (base layer)
- `relative-date.ts` - "3 weeks ago" text for a calendar day, plus the absolute fallback and tooltip formats
- `marks.ts` - The ten area marks as `{ shape, detail }` paths on a 24 grid
- `callouts.ts` - Callout types and line icons, shared by the `Callout` component and `hast-callouts.ts`
- `components/` - Mark, Button, Pill and PillList, RelativeDate and MetaLine, Chain, Byline, PostListItem, Callout, AreaCard, AreaBand and MediaPlaceholder, AreaRail, ProjectCard, ProjectItem, Segmented, SiteHeader, SiteFooter, SocialLinks. `index.ts` is the public API
- `socials.ts` - The social profiles and their brand icons, used by the footer and home page
- `stories/` - Storybook stories. Storybook shows each story in light and dark: side by side from 900px wide, stacked for stories with `themeLayout: "stack"`

Rules for design-system components: no hooks or state (interactive pieces stay separate islands); no `astro:assets` (Astro pages call `getImage()` and pass `src`/`srcSet`); styles go in `components.css`, not Tailwind classes in markup. Use them from `.astro` files without a `client:` directive. Pass Astro content into them with named slots (`<Fragment slot="meta">`), which arrive as props. Astro passes a slot even when its content is empty, so render the component without the slot when there is nothing to put in it (see `index.astro` and `projects.astro`).

`Site.astro` takes `width="text"` (680px, default) or `width="wide"` (1120px, the home page).

### Components (`/src/components`)
- `.astro` components - PageLoader (page prefetch cache and loading skeleton, rendered by `Base.astro`), MermaidDiagram (hydrates Mermaid with `client:idle`), ThemeButton, PostMetadata (renders the design-system Byline), PostHeader, PostFooter, HeadingLinks (copies a heading's URL when its link is clicked)
- `.tsx` React components - Mermaid (client:idle), Pill (MDX override, renders the design-system Pill), GitHubRepoCard, DownloadFile, MdxImage

### Library (`/src/lib`)
- `reading-time.ts` - Reading time calculation
- `og.ts`, `og-copy.ts`, `og-card.tsx` - Share cards. `og.ts` lists the pages that get one (section pages, and posts without `shareImage`) and `Base.astro` points `og:image` at it; `og-copy.ts` holds the section cards' text, which `og-copy.test.ts` checks against each page's heading; `og-card.tsx` lays a card out with the design tokens, Lexend and JetBrains Mono (static `@fontsource` WOFF files, since satori can't read WOFF2), a large headshot (or the post's `shareArt`, which also steps a long title down a size sooner), and a row of every area's mark in the home page's order, drawn large enough to read when a chat app shows the card 300px wide. A card title with characters outside Latin and Latin Extended fails the build, since the fonts can't draw them
- `github-data.ts` - Downloads and checks the published GitHub data. Node also runs it as it is from `scripts/`, so keep it free of imports
- `github.ts` - What the pages show from that data: the status, activity sorting, and the "Swift · 61★" meta line (the last commit shows after it as a `RelativeDate`)
- `project-statuses.ts` - Section titles and blurbs when /projects is grouped by status
- `area-entries.ts` - Groups posts and projects by their `areas` frontmatter for the home page; throws on an unknown area
- `hast-heading-ids.ts` - Sätteri hast plugin for heading anchor IDs (keeps existing anchors stable; Astro's built-in slugger would change them)
- `hast-callouts.ts` - GitHub-style callout blockquotes, plus Obsidian's `[!INFO]` and fold markers: `> [!NOTE]- Title` renders a closed `<details>` callout, `+` an open one
- `hast-post-links.ts`, `post-titles.ts` - A link to a post with empty text, `[](/posts/<id>)` (a `#fragment` is fine), gets that post's title and a `data-post-link` attribute; an unknown ID fails the build. Write link text to override it. Astro caches each rendered post until its own file changes, so the `postLinkTitles` integration in `post-titles.ts` sets every `data-post-link` link in `dist/` to the current title after the build, and fails it when the linked post is gone. In `pnpm dev` a renamed title reaches a link once the linking post is saved
- `hast-heading-marks.ts` - Wraps each h2's content in `<span class="heading-mark">` for the highlighter style
- `hast-heading-links.ts` - Adds a copy-link anchor beside each heading with an ID (React components in MDX overrides are never hydrated, so this is done at build time)
- `hast-footnote-ref-separators.ts` - Comma between adjacent footnote refs
- `hast-table-scroll.ts` - Wraps each table in a focusable `.table-scroll` box (`prose.css`) named after the heading above it, so a table wider than a phone scrolls sideways on its own instead of the page. On narrow screens a column's `?` tooltip shows pinned to the bottom of the screen
- `hast-mermaid-blocks.ts` - Mermaid code block → `<Mermaid>` component in MDX (needs `mermaid` in `syntaxHighlight.excludeLangs`)

### About Content (`/content/about`)
- `intro.mdx`, `professional.mdx`, `personal.mdx` - `about` content collection, rendered by `about.astro` with `render()` through the same Sätteri pipeline and component overrides as blog posts

### Styling
- **Global CSS**: `src/styles/global.css` imports Tailwind v4, the fonts and the design-system CSS, and sets base styles
- **Dark Mode**: `data-theme` attribute with `@variant dark` in Tailwind. The token selectors match any element, so a subtree can render in the other theme
- **Color System**: fourteen `--ks-*` colour tokens per theme in `src/design/tokens.css`, plus a foreground and background for each of the four callout types. Tailwind gets the fourteen as `paper`, `surface`, `ink`, `ink-2`, `muted`, `rule`, `accent`, `accent-text`, `accent-soft`, `on-soft`, `on-accent`, `accent-hover`, `link-external` and `link-external-hover` (`bg-paper`, `text-ink`, `border-rule`…). There are no colour ramps; don't add `primary-500`-style shades
- **Links**: a link within the site is `accent-text` (purple); one that leaves it is `link-external` (blue), set by an attribute selector in `src/design/links.css`, which `global.css` and Storybook's preview both import into the base layer. It also sets `--ks-link` and `--ks-link-hover` on every link: a component that colours its own links or their underlines reads these rather than `accent-text`, so internal and external links get equal weight. `kylejs.dev` links count as the site. `tokens.test.ts` keeps the external colour 1.4:1 apart in lightness from both `accent-text` and `ink`, for colour-blind readers. See `docs/decisions/0002-external-link-colour.md`
- **Fonts**: Lexend (headings, wordmark) and JetBrains Mono (labels, metadata) via Fontsource; body text uses the system font. `Base.astro` preloads Lexend on every page

## Key Features

### Theme System
- Light/dark/system mode toggle (vanilla JS, no React)
- Preference stored in cookies
- Inline script in `<head>` prevents flash of unstyled content
- Re-initializes after ViewTransitions page swaps

### Blog
- Astro 7 strips whitespace between elements with JSX rules (`compressHTML: 'jsx'`). Add `{" "}` between inline elements that need a space
- Astro Content Collections with Zod schema validation
- MDX support with custom component overrides (headings, images, mermaid, pills)
- Reading time estimation
- Set anything that depends on the reader (relative dates, theme, viewport) before paint: in CSS, or in an inline script beside the element plus an `astro:before-swap` handler on the incoming document (see `Base.astro`). Dates use the design-system `RelativeDate` ("Posted 3 weeks ago", exact day in `datetime` and the tooltip), which a head script in `Base.astro` (`src/lib/relative-date-script.ts`) rewrites as the parser inserts it. A module script or `astro:after-swap` handler can run after paint, and `pnpm check:layout-shift` fails on the shift
- Safari Reader drops a `div` whose class or id matches words like `link`, `meta` or `share`, or whose text is under 25 characters. Wrap short blocks in a `p` or a custom element instead
- OG/Twitter metadata per page. A post's `shareImage` is its preview image; any page without one gets a generated share card (`src/lib/og.ts`). When you change a page heading or the home hero, change its card text in `src/lib/og-copy.ts` (the test fails until you do)

### ViewTransitions
- Smooth page transitions via `astro:transitions`
- Astro's `prefetch` is off. `PageLoader.astro` fetches internal pages into memory as their links enter the viewport and serves ClientRouter navigations from that cache. Cloudflare serves HTML with `max-age=0, must-revalidate` and no `ETag`, so an HTTP-cache prefetch is downloaded again on click. Pages build as `about.html` (`build.format: "file"`, `trailingSlash: "never"`), so Cloudflare serves them at `/about` and 307s `/about/` there. Link without a trailing slash
- `PageLoader` also keeps each page the reader has seen, starting with the one they landed on, reading the browser's copy with `fetch(..., { cache: "force-cache" })`. Going back or forward to it needs no request and shows no skeleton. `pnpm check:back-navigation` fails if it does
- If the page is not ready 100ms after a click, `PageLoader` replaces the `[data-page-content]` slot in `Site.astro` with a skeleton shaped like the destination
- Scripts re-initialize via `astro:after-swap` event

## Configuration Files
- `astro.config.mjs` - Astro config with MDX, React, Tailwind, Sätteri hast plugins
- `tsconfig.json` - Extends astro/tsconfigs/strict
- `src/content.config.ts` - Content collections (`blog`, `about`, `projects`, `areas`)

## Content Guidelines
- Blog posts go in `src/content/blog/` as `.md` or `.mdx` files
- Frontmatter must include `title` and `date`; `description`, `shareImage`, `shareArt`, `reviewers` and `areas` are optional
- Images in `src/assets/posts/images/`, referenced in MDX as `<Image src="/posts/images/<file>">`. A missing file fails the build
- Add `priority` to above-the-fold images, and `sizes` to images narrower than the post column
- Screenshots in a `.md` post go in `<figure class="ks-screens">`, with a blank line, the Markdown images on one line, a blank line, then `<figcaption>` (add `narrow` to the class for a small window like a menu bar popover). Every image in it gets a border, and images on the same line sit side by side (`prose.css`). Markdown images build to one full-size file with no `srcset`, so commit screenshots at about twice the width they show at, and crop or size the window so text reads at that width. Write the caption's apostrophes as ’, since smart punctuation doesn't reach raw HTML. Use demo or fake data only, never real mail, tasks or account details
- Never put images in `public/`: Astro copies them unoptimized and `pnpm check:images` fails CI
- Run `pnpm images:optimize` on new photos before committing: phone photos carry GPS and are 4,000px+, and `pnpm check:source-images` fails CI on either
- Charts and diagrams go in the post as inline SVG with `role="img"` and an `aria-label`, coloured with `currentColor` and `var(--ks-accent)` so they follow the theme. Put a blank line before the SVG, start it at the beginning of a line, end the `<svg …>` opening tag's line straight after its `>`, and keep blank lines out of it, or Markdown wraps it in a paragraph and smart punctuation rewrites its text (`src/lib/post-svg.test.ts` checks this). Faded labels (any `fill-opacity` below 0.8 on the text or its group) render in `--ks-ink-2` for contrast (`prose.css`), and reading time skips SVG. To animate a diagram where motion explains a flow, add SMIL (`<animate>`, `<animateMotion>`) inside a `<g class="ks-motion" aria-hidden="true">` drawn over the still diagram, with every animated element at `opacity="0"` until its animation shows it. Loop it (`repeatCount="indefinite"`), so a reader who scrolls to it late still sees it move, and let a tap on the diagram stop it (`end="<svg id>.click"`), leaving no `fill="freeze"`, so it stops on the still diagram. `post-svg.test.ts` checks these rules. `prose.css` hides `.ks-motion` for readers who ask for reduced motion, so the diagram must read the same without it
- To explain a table column, put a `?` tooltip in its header cell: the `.ks-tip` markup in the comment in `prose.css` (one line, since it sits in a Markdown table cell). CSS opens it on hover, tap or keyboard focus; a script in `Post.astro` closes it on Escape
- Link to another post as `[](/posts/<id>)` so the link shows its current title (see `hast-post-links.ts`)
- About page content in `/content/about/`

# Decisions
Settled choices are recorded one per file in `docs/decisions/`. Read its `README.md` index and open the records that touch your task; record a new lasting choice there, not in this file.

# Workflow
When making changes:
1. Test locally with `pnpm dev`
2. Build for production with `pnpm build`
3. Checkout your own branch for changes and commit to it
4. Push changes and create a pull request for review
