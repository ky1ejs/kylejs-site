// Builds /og/<page>.jpg, the share card for each page in src/lib/og.ts.
import type { APIRoute, GetStaticPaths, ImageMetadata } from "astro";
import { getCollection } from "astro:content";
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

// The photos of the home page's bands, in their order: the same three on
// every card, each cropped to keep the part its area's `focus` keeps
async function areaPhotos(): Promise<CardPhoto[]> {
  const areas = (await getCollection("areas"))
    .filter((a) => a.data.display === "band")
    .sort((a, b) => a.data.order - b.data.order);
  return areas
    .flatMap((a) => a.data.media.images)
    .flatMap(({ src, focus }) => {
      const file = areaFiles.find(([, meta]) => meta.src === src?.src)?.[0];
      return file ? [{ path: `.${file}`, focus }] : [];
    })
    .slice(0, 3);
}

export const GET: APIRoute<{ card: OgCard }> = async ({ props }) => {
  const jpeg = await renderOgCard(props.card, {
    photos: await areaPhotos(),
    headshot: "src/assets/me.jpg",
  });
  return new Response(new Uint8Array(jpeg), {
    headers: { "content-type": "image/jpeg" },
  });
};
