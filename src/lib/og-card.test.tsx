import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  assertCovered,
  OG_HEIGHT,
  OG_WIDTH,
  renderOgCard,
  titleSize,
} from "./og-card";
import { words } from "./og-copy";

describe("renderOgCard", () => {
  // Renders a real card, so a satori or sharp update that breaks rendering fails here
  it("renders a 1200×630 JPEG", async () => {
    const jpeg = await renderOgCard(
      { eyebrow: "Writing · Dec 2026", title: words("Ça marche, naïve café") },
      {
        areas: ["coding", "coffee"],
        headshot: "src/assets/me.jpg",
      },
    );
    const meta = await sharp(jpeg).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual([
      "jpeg",
      OG_WIDTH,
      OG_HEIGHT,
    ]);
  });
});

describe("assertCovered", () => {
  it("passes Latin text and refuses what the fonts can't draw", () => {
    expect(() =>
      assertCovered({
        eyebrow: "Writing",
        title: words("Zürich – “quotes” €5"),
      }),
    ).not.toThrow();
    expect(() =>
      assertCovered({ eyebrow: "Writing", title: words("Ship it 🚀") }),
    ).toThrow(/🚀/);
  });
});

describe("card art", () => {
  const title = words("Software Factory Primitives");
  // A headshot that doesn't exist: the render only succeeds if art replaces it
  const options = {
    areas: ["coding" as const],
    headshot: "src/assets/missing.jpg",
  };

  it("renders stats and steps in place of the headshot", async () => {
    for (const art of [
      { kind: "stats", stats: [{ value: "154", label: "pull requests" }] },
      { kind: "steps", steps: ["Plan", "Run"], caption: "Two stages" },
      {
        kind: "steps",
        steps: [
          "Decisions",
          "Code health",
          "Review and merge",
          "Feedback intake",
        ],
        caption: "Four main components",
      },
    ] as const) {
      const jpeg = await renderOgCard(
        { eyebrow: "Writing", title, art: structuredClone(art) as never },
        options,
      );
      const meta = await sharp(jpeg).metadata();
      expect([meta.width, meta.height]).toEqual([OG_WIDTH, OG_HEIGHT]);
    }
  });

  it("checks the art's text against the fonts", () => {
    expect(() =>
      assertCovered({
        eyebrow: "Writing",
        title,
        art: { kind: "stats", stats: [{ value: "🚀", label: "rockets" }] },
      }),
    ).toThrow(/🚀/);
  });

  it("steps a long title down sooner beside art", () => {
    const long = words(
      "A title that runs on to well past fifty characters long",
    );
    expect(titleSize(long)).toBe(72);
    expect(titleSize(long, { kind: "steps", steps: [] })).toBe(46);
    expect(titleSize(title, { kind: "steps", steps: [] })).toBe(72);
  });
});
