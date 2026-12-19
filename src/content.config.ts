import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { markNames, type MarkName } from "./design/marks";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    shareImage: z.string().optional(),
    /**
     * Art for the generated share card, in place of the headshot (see
     * src/lib/og-card.tsx). Ignored when the post has a `shareImage`. The
     * limits are what fits the card; keep labels to a few short words.
     */
    shareArt: z
      .discriminatedUnion("kind", [
        z.object({
          kind: z.literal("stats"),
          stats: z
            .array(z.object({ value: z.string(), label: z.string() }))
            .min(1)
            .max(3),
        }),
        z.object({
          kind: z.literal("columns"),
          columns: z
            .array(
              z.object({
                title: z.string(),
                items: z.array(z.string()).min(1).max(3),
              }),
            )
            .min(1)
            .max(3),
          base: z.array(z.string()).max(4).optional(),
        }),
      ])
      .optional(),
    reviewers: z.array(z.string()).optional(),
    /** Area IDs (file names in src/content/areas). The post shows under each one on the home page. */
    areas: z.array(reference("areas")).default([]),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(["coffee", "apps", "tools", "keyboards", "workshop"]),
    /** GitHub repo as "owner/name". Omit for projects with no public repo. */
    repo: z.string().optional(),
    /** Live site, if there is one. */
    url: z.url().optional(),
    /** Repo to take activity and stats from instead of `repo`, e.g. a private one. Never linked. */
    activityRepo: z.string().optional(),
    /**
     * Usually omitted: the shown status comes from GitHub (see src/lib/github.ts).
     * `experiment` labels something you're trying out while it has recent commits.
     * `in-use` marks something finished enough to need few commits but still
     * used, so it shows as in use rather than parked when its commits go quiet.
     * `active` and `parked` force that status whatever the data says, for the
     * cases it gets wrong (a stale dependency, work kept in another repo).
     * `archived` retires a project whose repo isn't archived on GitHub.
     */
    status: z
      .enum(["experiment", "in-use", "active", "parked", "archived"])
      .optional(),
    /** Lower sorts first within a group. */
    order: z.number().default(50),
    /** Rank in the home page's selected work, 1 first. Omit to leave it off the home page. */
    highlight: z.number().int().positive().optional(),
    /** Area IDs (file names in src/content/areas). The project shows in each area's band on the home page. */
    areas: z.array(reference("areas")).default([]),
  }),
});

/**
 * Areas are the things Kyle does. They drive the home page, in `order`.
 *
 * Layout is a content decision, not a code one. Promoting an area or a good
 * photo means editing frontmatter, never a component:
 *   - `display`      band (full width, with items) or compact (small card)
 *   - `media.layout` side (photo beside the items from 720px) or stack (above)
 * An image with no `src` renders as a labelled placeholder, so the page is
 * complete before any photography exists.
 */
const areas = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/areas" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      mark: z.enum(markNames as [MarkName, ...MarkName[]]),
      /** Short label for the area rail. Falls back to `title`. */
      railLabel: z.string().optional(),
      /** Lower sorts first. Kyle's own ranking. */
      order: z.number(),
      display: z.enum(["band", "compact"]).default("compact"),
      /** Small right-aligned label, e.g. "Linea Micra". */
      meta: z.string().optional(),
      /** The one line on why this is Kyle. */
      why: z.string(),
      /** How the interest led to projects. `accent` marks steps that became code or a site. */
      chain: z
        .array(
          z.object({ label: z.string(), accent: z.boolean().default(false) }),
        )
        .default([]),
      media: z
        .object({
          layout: z.enum(["side", "stack"]).default("stack"),
          images: z
            .array(
              z.object({
                /** Path relative to this file, under src/assets/areas/. Omit for a placeholder. */
                src: image().optional(),
                alt: z.string(),
                /** Placeholder text until `src` is set. */
                label: z.string().optional(),
                /**
                 * Which part to keep when the photo is cropped to its slot
                 * (4:3 beside the items, 2:1 stacked): an edge or corner,
                 * "center", or "attention" to let the build pick the busiest part.
                 */
                focus: z
                  .enum([
                    "center",
                    "top",
                    "bottom",
                    "left",
                    "right",
                    "left top",
                    "right top",
                    "left bottom",
                    "right bottom",
                    "attention",
                  ])
                  .default("center"),
              }),
            )
            .default([]),
        })
        .default({ layout: "stack", images: [] }),
      items: z
        .array(
          z.object({
            /** Site, Print… shown as a pill. Posts and projects join an area through their own `areas` field. */
            kind: z.string(),
            title: z.string(),
            desc: z.string().optional(),
            href: z.string().optional(),
          }),
        )
        .default([]),
    }),
});

// Sections of the about page, rendered by src/pages/about.astro
const about = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./content/about" }),
});

export const collections = { blog, about, projects, areas };
