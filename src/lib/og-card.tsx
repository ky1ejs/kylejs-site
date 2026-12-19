// Share cards: the 1200×630 image a link to the site previews with, when a
// page has no image of its own. Rendered at build time by satori (layout to
// SVG) and sharp (SVG to JPEG), with the design tokens and the site's fonts.
import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { themes } from "../design/tokens";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const colors = themes.light;
const PAD = 64;
const PHOTO_COLUMN = 360;

/** One word of a card title. `struck` draws it crossed out, like the home page hero. */
export interface TitleWord {
  text: string;
  struck?: boolean;
}

export interface OgCard {
  /** Small label above the title, e.g. "Writing". */
  eyebrow: string;
  title: TitleWord[];
}

const fontFile = (specifier: string) =>
  readFile(new URL(import.meta.resolve(specifier)));

let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
// Satori reads WOFF, not WOFF2, so the cards use the static Fontsource files
function loadFonts() {
  fonts ??= Promise.all([
    fontFile("@fontsource/lexend/files/lexend-latin-600-normal.woff"),
    fontFile(
      "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff",
    ),
  ]).then(([lexend, mono]) => [
    { name: "Lexend", data: lexend, weight: 600, style: "normal" },
    { name: "JetBrains Mono", data: mono, weight: 500, style: "normal" },
  ]);
  return fonts;
}

async function dataUri(path: string, width: number, height: number) {
  const jpeg = await sharp(path)
    .rotate()
    .resize({ width, height, fit: "cover" })
    .jpeg({ quality: 80 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

/** Long titles step down so they fit beside the photos. */
function titleSize(title: TitleWord[]): number {
  const length = title.map((w) => w.text).join(" ").length;
  if (length <= 24) return 76;
  if (length <= 60) return 60;
  return 50;
}

/**
 * Renders a card as a JPEG. `photos` are paths of up to three area photos for
 * the column on the right; `headshot` is the path of the author photo.
 */
export async function renderOgCard(
  card: OgCard,
  { photos, headshot }: { photos: string[]; headshot: string },
): Promise<Buffer> {
  const innerHeight = OG_HEIGHT - PAD * 2;
  const gap = 16;
  const photoHeight = Math.floor(
    (innerHeight - gap * (photos.length - 1)) / Math.max(photos.length, 1),
  );
  const [face, ...strip] = await Promise.all([
    dataUri(headshot, 112, 112),
    ...photos.map((p) => dataUri(p, PHOTO_COLUMN * 2, photoHeight * 2)),
  ]);
  const size = titleSize(card.title);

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
              Staff Engineer · Spotify · NYC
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

      {strip.length > 0 && (
        <div
          style={{
            width: PHOTO_COLUMN,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap,
          }}
        >
          {strip.map((src, i) => (
            <img
              key={i}
              src={src}
              width={PHOTO_COLUMN}
              height={photoHeight}
              style={{ borderRadius: 20, objectFit: "cover" }}
            />
          ))}
        </div>
      )}
    </div>,
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() },
  );

  return sharp(Buffer.from(svg))
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
