import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { assertCovered, OG_HEIGHT, OG_WIDTH, renderOgCard } from "./og-card";
import { words } from "./og-copy";

describe("renderOgCard", () => {
  // Renders a real card, so a satori or sharp update that breaks rendering fails here
  it("renders a 1200×630 JPEG", async () => {
    const jpeg = await renderOgCard(
      { eyebrow: "Writing · Dec 2026", title: words("Ça marche, naïve café") },
      {
        photos: [{ path: "src/assets/me.jpg", focus: "center" }],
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
