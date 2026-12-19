// Builds /og/<page>.jpg, the share card for each page in src/lib/og.ts.
import type { APIRoute, GetStaticPaths, ImageMetadata } from "astro";
import { getEntry } from "astro:content";
import { renderOgCard, type CardPhoto, type OgCard } from "../../lib/og-card";
import { ogPages } from "../../lib/og";

export const getStaticPaths = (async () =>
  (await ogPages()).map(({ path, card }) => ({
    params: { page: path },
    props: { card },
  }))) satisfies GetStaticPaths;

// Area photos by file, to find a content image's file from its built `src`
const areaFiles = Object.entries(
  import.meta.glob<ImageMetadata>("/src/assets/areas/*", {
    eager: true,
    import: "default",
  }),
);

// The one photo on every card. Latte art still reads at the few hundred
// pixels wide a chat app shows a link preview at; the keyboards photo is the
// other candidate, and loses its detail at that size.
const CARD_AREA = "coffee";

// The area's first photo, cropped to keep the part its `focus` keeps
async function cardPhoto(): Promise<CardPhoto> {
  const area = await getEntry("areas", CARD_AREA);
  const image = area?.data.media.images.find((i) => i.src);
  const file = areaFiles.find(([, meta]) => meta.src === image?.src?.src)?.[0];
  if (!image || !file)
    throw new Error(
      `Share cards use the "${CARD_AREA}" area's photo, and it has none in src/assets/areas/`,
    );
  return { path: `.${file}`, focus: image.focus };
}

export const GET: APIRoute<{ card: OgCard }> = async ({ props }) => {
  const jpeg = await renderOgCard(props.card, {
    photo: await cardPhoto(),
    headshot: "src/assets/me.jpg",
  });
  return new Response(new Uint8Array(jpeg), {
    headers: { "content-type": "image/jpeg" },
  });
};
