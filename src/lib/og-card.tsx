// Share cards: the 1200×630 image a link to the site previews with, when a
// page has no image of its own. Rendered at build time by satori (layout to
// SVG) and sharp (SVG to JPEG), with the design tokens and the site's fonts.
import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { marks, type MarkName } from "../design/marks";
import { themes } from "../design/tokens";
import { ROLE } from "./og-copy";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const colors = themes.light;
const PAD = 64;
// Large enough to make out when a chat app shows the card 300px wide
const MARK_SIZE = 72;
// The headshot is the card's focal point, still a face at 300px wide
const FACE_SIZE = 200;
// Width of a post's own art, which takes the headshot's place
const ART_WIDTH = { stats: 380, columns: 560 } as const;

/**
 * One piece of a card title: a word, or words that stay together. `struck`
 * draws it crossed out with one line, like the home page hero.
 */
export interface TitleWord {
  text: string;
  struck?: boolean;
}

/**
 * A post's own picture for its card, drawn in place of the headshot from the
 * post's `shareArt` frontmatter: a few big numbers, or labelled boxes in
 * columns (with an optional strip of labels under them).
 */
export type CardArt =
  | { kind: "stats"; stats: { value: string; label: string }[] }
  | {
      kind: "columns";
      columns: { title: string; items: string[] }[];
      base?: string[];
    };

export interface OgCard {
  /** Small label above the title, e.g. "Writing". */
  eyebrow: string;
  title: TitleWord[];
  art?: CardArt;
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

function artText(art: CardArt | undefined): string[] {
  if (!art) return [];
  if (art.kind === "stats") return art.stats.flatMap((s) => [s.value, s.label]);
  return [
    ...art.columns.flatMap((c) => [c.title, ...c.items]),
    ...(art.base ?? []),
  ];
}

export function assertCovered(card: OgCard): void {
  const text = [
    card.eyebrow,
    ...card.title.map((w) => w.text),
    ...artText(card.art),
  ].join(" ");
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

async function dataUri(path: string, width: number, height: number) {
  const jpeg = await sharp(path)
    .rotate()
    .resize({ width, height, fit: "cover" })
    .jpeg({ quality: 80 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

/** Long titles step down so they fit. */
// Title font size by the longest title (in characters) that fits at it. Art
// takes width from the title, so its title steps down sooner
const TITLE_SIZES: Record<CardArt["kind"] | "headshot", [number, number][]> = {
  headshot: [
    [24, 92],
    [60, 72],
    [Infinity, 58],
  ],
  stats: [
    [32, 72],
    [64, 58],
    [Infinity, 46],
  ],
  columns: [
    [32, 72],
    [48, 58],
    [Infinity, 46],
  ],
};

export function titleSize(title: TitleWord[], art?: CardArt): number {
  const length = title.map((w) => w.text).join(" ").length;
  const sizes = TITLE_SIZES[art?.kind ?? "headshot"];
  return sizes.find(([max]) => length <= max)![1];
}

/** An area mark, drawn as the design system's Mark draws it at full size. */
function CardMark({ name }: { name: MarkName }) {
  const stroke = {
    stroke: colors.accentText,
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width={MARK_SIZE} height={MARK_SIZE} viewBox="0 0 24 24">
      <path d={marks[name].shape} fill={colors.accentSoft} {...stroke} />
      <path d={marks[name].detail} fill="none" {...stroke} />
    </svg>
  );
}

/** A few big numbers, each over a short label. */
function StatsArt({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div
      style={{
        width: ART_WIDTH.stats,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 22,
        paddingLeft: 32,
        borderLeft: `4px solid ${colors.accentSoft}`,
      }}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          style={{ display: "flex", flexDirection: "column" }}
        >
          <span
            style={{
              fontSize: 64,
              lineHeight: 1,
              letterSpacing: -1.5,
              color: colors.accentText,
            }}
          >
            {stat.value}
          </span>
          <span
            style={{
              marginTop: 8,
              fontFamily: "JetBrains Mono",
              fontSize: 22,
              color: colors.ink2,
            }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Columns of numbered boxes under a title each, over an optional strip. */
function ColumnsArt({
  columns,
  base,
}: {
  columns: { title: string; items: string[] }[];
  base?: string[];
}) {
  let n = 0;
  return (
    <div
      style={{
        width: ART_WIDTH.columns,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", gap: 12 }}>
        {columns.map((column) => (
          <div
            key={column.title}
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 20, color: colors.accentText }}>
              {column.title}
            </span>
            {column.items.map((item) => {
              n += 1;
              return (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    gap: 8,
                    padding: "10px 12px",
                    border: `2px solid ${colors.rule}`,
                    borderRadius: 10,
                    backgroundColor: colors.surface,
                    fontSize: 15,
                    lineHeight: 1.25,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "JetBrains Mono",
                      color: colors.muted,
                    }}
                  >
                    {n}
                  </span>
                  <span style={{ flex: 1 }}>{item}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {base?.length ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.accentSoft,
          }}
        >
          {base.map((label) => (
            <span
              key={label}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                backgroundColor: colors.surface,
                fontSize: 15,
                color: colors.ink,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Renders a card as a JPEG. `areas` are the marks of the site's areas, shown
 * in a row along the bottom; `headshot` is the path of the author photo,
 * shown unless the card has art of its own.
 */
export async function renderOgCard(
  card: OgCard,
  { areas, headshot }: { areas: MarkName[]; headshot: string },
): Promise<Buffer> {
  assertCovered(card);
  const face = card.art
    ? undefined
    : await dataUri(headshot, FACE_SIZE * 2, FACE_SIZE * 2);
  const size = titleSize(card.title, card.art);

  const svg = await satori(
    <div
      style={{
        // Satori sizes the content box, so the padding comes off the size
        width: OG_WIDTH - PAD * 2,
        height: OG_HEIGHT - PAD * 2,
        padding: PAD,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: colors.paper,
        fontFamily: "Lexend",
        color: colors.ink,
      }}
    >
      <div style={{ display: "flex", gap: 48 }}>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, color: colors.accentText }}>
              Kyle Satti
            </span>
            <span
              style={{
                fontFamily: "JetBrains Mono",
                fontSize: 22,
                color: colors.muted,
              }}
            >
              {ROLE}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <span
              style={{
                fontFamily: "JetBrains Mono",
                fontSize: 24,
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
        </div>
        {card.art?.kind === "stats" ? (
          <StatsArt stats={card.art.stats} />
        ) : card.art?.kind === "columns" ? (
          <ColumnsArt columns={card.art.columns} base={card.art.base} />
        ) : (
          <img
            src={face}
            width={FACE_SIZE}
            height={FACE_SIZE}
            style={{
              flexShrink: 0,
              borderRadius: FACE_SIZE / 2,
              border: `6px solid ${colors.accentSoft}`,
            }}
          />
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontSize: 34, color: colors.accent }}>kylejs.me</span>
        <div style={{ display: "flex", gap: 22 }}>
          {areas.map((name) => (
            <CardMark key={name} name={name} />
          ))}
        </div>
      </div>
    </div>,
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() },
  );

  return sharp(Buffer.from(svg))
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
