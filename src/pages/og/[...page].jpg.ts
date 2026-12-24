// Builds /og/<page>.jpg, the share card for each page in src/lib/og.ts.
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import type { MarkName } from "../../design/marks";
import { renderOgCard, type OgCard } from "../../lib/og-card";
import { ogPages } from "../../lib/og";

export const getStaticPaths = (async () =>
  (await ogPages()).map(({ path, card }) => ({
    params: { page: path },
    props: { card },
  }))) satisfies GetStaticPaths;

// Every area's mark, in the home page's order, to show the site's range
async function areaMarks(): Promise<MarkName[]> {
  const areas = await getCollection("areas");
  return areas
    .sort((a, b) => a.data.order - b.data.order)
    .map((a) => a.data.mark);
}

export const GET: APIRoute<{ card: OgCard }> = async ({ props }) => {
  const jpeg = await renderOgCard(props.card, {
    areas: await areaMarks(),
    headshot: "src/assets/me.jpg",
  });
  return new Response(new Uint8Array(jpeg), {
    headers: { "content-type": "image/jpeg" },
  });
};
