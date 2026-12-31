import { analytics } from "@/content/site";

/*
 * The footer's visitor count (components/site/Visitors.tsx).
 *
 *  GET → { count }  all visitors Umami has recorded for this site.
 *
 * Read through the website's Umami Share URL, which stays on the server (see
 * .env.example). `count` is null when the link is missing or Umami can't be
 * reached: the footer then shows nothing, never a made-up number.
 *
 * Umami does the counting (app/layout.tsx); nothing about a visitor is
 * handled or stored here. On Umami's free plan old data expires, so the total
 * covers the period Umami still keeps.
 */

export const dynamic = "force-dynamic";

/** Umami Cloud's API for the region this website's data is in. */
const API = "https://cloud.umami.is/analytics/us/api";

/** The id at the end of https://cloud.umami.is/share/<id>. */
const SHARE_ID = process.env.UMAMI_SHARE_URL?.trim().match(/\/share\/([A-Za-z0-9_-]+)/)?.[1];

/** Umami is asked at most once in this time, however many people visit. */
const FRESH_S = 300;
let last: { count: number; at: number } | null = null;

async function umami<T>(path: string, headers?: HeadersInit): Promise<T> {
  const res = await fetch(API + path, { headers, cache: "no-store", signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`Umami answered ${res.status}`);
  return (await res.json()) as T;
}

async function total(): Promise<number> {
  const share = await umami<{ websiteId?: string; token?: string }>(`/share/${SHARE_ID}`);
  if (share.websiteId !== analytics.umami.websiteId || !share.token) {
    throw new Error("the Share URL is not for this website");
  }
  const { visitors } = await umami<{ visitors?: unknown }>(
    `/websites/${share.websiteId}/stats?startAt=0&endAt=${Date.now()}`,
    { "x-umami-share-token": share.token, "x-umami-share-context": "1" },
  );
  if (typeof visitors !== "number" || !Number.isFinite(visitors)) throw new Error("no visitor total in the answer");
  return visitors;
}

const reply = (count: number | null, status = 200) =>
  Response.json(
    { count },
    {
      status,
      // A real number may be shared by the CDN; a missing one is asked for again.
      headers: { "Cache-Control": count === null ? "no-store" : `public, max-age=0, s-maxage=${FRESH_S}` },
    },
  );

export async function GET() {
  if (!SHARE_ID) return reply(null);
  if (last && Date.now() - last.at < FRESH_S * 1000) return reply(last.count);
  try {
    last = { count: await total(), at: Date.now() };
    return reply(last.count);
  } catch (e) {
    // These messages never hold the link or its token.
    console.error("[visitors]", e instanceof Error ? e.message : "unknown error");
    return last ? reply(last.count) : reply(null, 503);
  }
}
