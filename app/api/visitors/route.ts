import { createHmac } from "node:crypto";

/*
 * The footer's visitor count (components/site/Visitors.tsx).
 *
 *  GET  → { count }  reads the total.
 *  POST → { count }  counts this visitor (once), then reads the total.
 *
 * The total lives in an Upstash Redis database, reached over its REST API with
 * credentials that stay on the server (see .env.example). `count` is null when
 * there is no database or it can't be reached: the footer then shows nothing,
 * never a made-up number.
 *
 * Privacy: no cookie, and the IP address itself is never stored. A keyed hash
 * of it is kept for one day, only so that repeated requests from one place
 * can't push the number up.
 */

export const dynamic = "force-dynamic";

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

/** Visitors from before the counter existed (e.g. the total in Umami). */
const START = Math.max(0, Math.trunc(Number(process.env.VISITORS_START)) || 0);

const TOTAL = "visitors:total";
const DAY_S = 60 * 60 * 24;
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch/i;

/** `next dev` without a database: count in memory, so the footer can be worked on. */
const devOnly = process.env.NODE_ENV === "development" && !(URL_ && TOKEN);
let devTotal = 0;

async function redis<T>(...command: (string | number)[]): Promise<T> {
  if (!URL_ || !TOKEN) throw new Error("no database configured");
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new Error(`database answered ${res.status}`);
  return ((await res.json()) as { result: T }).result;
}

const total = async () => (devOnly ? devTotal : Number((await redis<string | null>("GET", TOTAL)) ?? 0));

const reply = (count: number | null, status = 200) =>
  Response.json({ count }, { status, headers: { "Cache-Control": "no-store" } });

const failed = (e: unknown) => {
  // The message never holds the address or token of the database.
  console.error("[visitors]", e instanceof Error ? e.message : "unknown error");
  return reply(null, 503);
};

export async function GET() {
  if (!devOnly && !(URL_ && TOKEN)) return reply(null);
  try {
    return reply(START + (await total()));
  } catch (e) {
    return failed(e);
  }
}

export async function POST(req: Request) {
  // Only this site's own pages may count a visit.
  if (req.headers.get("sec-fetch-site") !== "same-origin") return reply(null, 403);
  if (!devOnly && !(URL_ && TOKEN)) return reply(null);
  try {
    if (devOnly) return reply(START + ++devTotal);

    // Preview deployments and crawlers see the total without adding to it.
    const live = process.env.VERCEL_ENV === "production";
    const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (!live || !ip || BOTS.test(req.headers.get("user-agent") ?? "bot")) return reply(START + (await total()));

    const who = createHmac("sha256", TOKEN!).update(ip).digest("base64url");
    const first = await redis<"OK" | null>("SET", `visitors:seen:${who}`, 1, "EX", DAY_S, "NX");
    return reply(START + (first ? await redis<number>("INCR", TOTAL) : await total()));
  } catch (e) {
    return failed(e);
  }
}
