// Share cards: the 1200×630 image a link to the site previews with, when a
// page has no image of its own. Rendered at build time by satori (layout to
// SVG) and sharp (SVG to JPEG), with the design tokens and the site's fonts.
import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { themes } from "../design/tokens";
import { ROLE } from "./og-copy";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const colors = themes.light;
const PAD = 64;
const PHOTO_COLUMN = 360;

/**
 * One piece of a card title: a word, or words that stay together. `struck`
 * draws it crossed out with one line, like the home page hero.
 */
export interface TitleWord {
  text: string;
  struck?: boolean;
}

export interface CardPhoto {
  path: string;
  /** Which part to keep when cropping, as an area image's `focus`. */
  focus: string;
}

export interface OgCard {
  /** Small label above the title, e.g. "Writing". */
  eyebrow: string;
  title: TitleWord[];
}

const fontFile = (specifier: string) =>
  readFile(new URL(import.meta.resolve(specifier)));

// Satori reads WOFF, not WOFF2, so the cards use the static Fontsource files.
// Each subset is a font of its own; satori falls back through them per glyph.
const LEXEND_SUBSETS = ["latin", "latin-ext", "vietnamese"];
const MONO_SUBSETS = ["latin", "latin-ext"];

/**
 * Characters those subsets cover: Latin, Latin Extended (A, B and
 * Additional), and general punctuation and currency. Anything else would
 * render as an empty box, so a card with it fails the build instead.
 */
const COVERED = /^[\u0020-\u024F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF]*$/u;

export function assertCovered(card: OgCard): void {
  const text = [card.eyebrow, ...card.title.map((w) => w.text)].join(" ");
  if (!COVERED.test(text)) {
    const missing = [...text].filter((ch) => !COVERED.test(ch));
    throw new Error(
      `Share card "${text}" has characters its fonts can't draw: ${missing.join(" ")}. Change the title, or add a font subset in src/lib/og-card.tsx.`,
    );
  }
}

let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
function loadFonts() {
  const subset =
    (family: string, name: string, weight: 500 | 600) => (subsets: string[]) =>
      subsets.map(async (s) => ({
        name,
        weight,
        style: "normal" as const,
        data: await fontFile(
          `@fontsource/${family}/files/${family}-${s}-${weight}-normal.woff`,
        ),
      }));
  fonts ??= Promise.all([
    ...subset("lexend", "Lexend", 600)(LEXEND_SUBSETS),
    ...subset("jetbrains-mono", "JetBrains Mono", 500)(MONO_SUBSETS),
  ]);
  return fonts;
}

async function dataUri(
  path: string,
  width: number,
  height: number,
  position = "center",
) {
  const jpeg = await sharp(path)
    .rotate()
    .resize({ width, height, fit: "cover", position })
    .jpeg({ quality: 80 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

const GAP = 16;
const COLUMN_HEIGHT = OG_HEIGHT - PAD * 2;

interface Tile {
  photo: CardPhoto;
  width: number;
  height: number;
}

/**
 * Lays up to three photos out in the right-hand column: one fills it; with
 * more, the most landscape photo spans the top and the rest share the row
 * below as taller tiles, so a tall subject isn't cut to a strip.
 */
async function layoutTiles(photos: CardPhoto[]): Promise<Tile[]> {
  if (photos.length === 0) return [];
  if (photos.length === 1)
    return [{ photo: photos[0], width: PHOTO_COLUMN, height: COLUMN_HEIGHT }];
  const aspects = await Promise.all(
    photos.map(async (p) => {
      const {
        width = 1,
        height = 1,
        orientation = 1,
      } = await sharp(p.path).metadata();
      // Orientations 5 to 8 turn the image a quarter
      return orientation >= 5 ? height / width : width / height;
    }),
  );
  const wide = aspects.indexOf(Math.max(...aspects));
  const rest = photos.filter((_, i) => i !== wide);
  const rowHeight = (COLUMN_HEIGHT - GAP) / 2;
  const narrow = (PHOTO_COLUMN - GAP * (rest.length - 1)) / rest.length;
  return [
    { photo: photos[wide], width: PHOTO_COLUMN, height: rowHeight },
    ...rest.map((photo) => ({ photo, width: narrow, height: rowHeight })),
  ];
}

/** Long titles step down so they fit beside the photos. */
function titleSize(title: TitleWord[]): number {
  const length = title.map((w) => w.text).join(" ").length;
  if (length <= 24) return 76;
  if (length <= 60) return 60;
  return 50;
}

/**
 * Renders a card as a JPEG. `photos` are up to three area photos for the
 * column on the right; `headshot` is the path of the author photo.
 */
export async function renderOgCard(
  card: OgCard,
  { photos, headshot }: { photos: CardPhoto[]; headshot: string },
): Promise<Buffer> {
  assertCovered(card);
  const tiles = await layoutTiles(photos.slice(0, 3));
  const [face, ...tileSources] = await Promise.all([
    dataUri(headshot, 112, 112),
    ...tiles.map((t) =>
      dataUri(t.photo.path, t.width * 2, t.height * 2, t.photo.focus),
    ),
  ]);
  const size = titleSize(card.title);
  const tile = (i: number) => (
    <img
      key={i}
      src={tileSources[i]}
      width={tiles[i].width}
      height={tiles[i].height}
      style={{ borderRadius: 20, objectFit: "cover" }}
    />
  );

  const svg = await satori(
    <div
      style={{
        // Satori sizes the content box, so the padding comes off the size
        width: OG_WIDTH - PAD * 2,
        height: OG_HEIGHT - PAD * 2,
        display: "flex",
        padding: PAD,
        gap: 56,
        backgroundColor: colors.paper,
        fontFamily: "Lexend",
        color: colors.ink,
      }}
    >
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={face} width={56} height={56} style={{ borderRadius: 28 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 26, color: colors.accentText }}>
              Kyle Satti
            </span>
            <span
              style={{
                fontFamily: "JetBrains Mono",
                fontSize: 18,
                color: colors.muted,
              }}
            >
              {ROLE}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span
            style={{
              fontFamily: "JetBrains Mono",
              fontSize: 20,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: colors.accentText,
            }}
          >
            {card.eyebrow}
          </span>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: size,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              columnGap: size * 0.26,
            }}
          >
            {card.title.map((word, i) => (
              <span
                key={i}
                style={
                  word.struck
                    ? {
                        textDecoration: "line-through",
                        textDecorationColor: colors.accent,
                        color: colors.muted,
                      }
                    : {}
                }
              >
                {word.text}
              </span>
            ))}
          </div>
        </div>

        <span style={{ fontSize: 30, color: colors.accent }}>kylejs.me</span>
      </div>

      {tiles.length > 0 && (
        <div
          style={{
            width: PHOTO_COLUMN,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: GAP,
          }}
        >
          {tile(0)}
          {tiles.length > 1 && (
            <div style={{ display: "flex", flexDirection: "row", gap: GAP }}>
              {tiles.slice(1).map((_, i) => tile(i + 1))}
            </div>
          )}
        </div>
      )}
    </div>,
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() },
  );

  return sharp(Buffer.from(svg))
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
