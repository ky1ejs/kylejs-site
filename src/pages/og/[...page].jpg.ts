// Builds /og/<page>.jpg, the share card for each page in src/lib/og.ts.
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderOgCard, type OgCard } from "../../lib/og-card";
import { ogPages } from "../../lib/og";

export const getStaticPaths = (async () =>
  (await ogPages()).map(({ path, card }) => ({
    params: { page: path },
    props: { card },
  }))) satisfies GetStaticPaths;

// The photos of the home page's bands, in their order: the same three on every card
async function areaPhotos(): Promise<string[]> {
  const areas = (await getCollection("areas"))
    .filter((a) => a.data.display === "band")
    .sort((a, b) => a.data.order - b.data.order);
  return areas
    .flatMap((a) => a.data.media.images.map((img) => img.src))
    .filter((src) => src !== undefined)
    .map((src) => (src as unknown as { fsPath: string }).fsPath)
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
