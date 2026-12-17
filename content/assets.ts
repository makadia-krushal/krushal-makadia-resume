/**
 * ─────────────────────────────────────────────────────────────────────────
 *  IMAGE REGISTRY - the only place image sources live.
 * ─────────────────────────────────────────────────────────────────────────
 *  Every image on the site is referenced by its key below. To swap in a
 *  final asset:
 *    1. Drop the file into /public/images (e.g. /public/images/portrait.png)
 *    2. Change `src` to "/images/portrait.png", update width/height/alt
 *    3. Set `temp: false`
 *  No component needs to change.
 *
 *  temp: true  → a TEMPORARY stock photo from Unsplash (free licence),
 *                used only to block out the composition. It is NOT
 *                Krushal's work and NOT a client screenshot. While
 *                SHOW_TEMP_BADGES is true these render with a small
 *                "temp image" tag so nobody mistakes them for real work.
 *
 *  Portrait tip: the halftone portrait looks best with a PNG that has a
 *  transparent background (a cut-out). Any photo works, though.
 */

export type Asset = {
  src: string;
  alt: string;
  width: number;
  height: number;
  temp: boolean;
  /** Credit line for temporary stock images. */
  credit?: string;
};

/** Toggle the small "temp image" tags rendered on placeholder images. */
export const SHOW_TEMP_BADGES = false;

const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;

/** Builds a temporary stock-photo entry. Alt text never claims it is real work. */
const temp = (id: string, standIn: string, width: number, height: number): Asset => ({
  src: unsplash(id, width),
  alt: `Temporary stock photo, standing in for ${standIn}.`,
  width,
  height,
  temp: true,
  credit: "Unsplash",
});

export const assets = {
  // ── Intro ────────────────────────────────────────────────────────────
  // Krushal-Makadia: the illustrated portrait, shown on hover (public/images/krushal-makadia.webp).
  portrait: {
    src: "/images/krushal-makadia.webp",
    alt: "Illustrated portrait of Krushal standing with his hands in his pockets in front of a large Adobe event sign, wearing a black T-shirt, jeans and a conference lanyard.",
    width: 900,
    height: 1350,
    temp: false,
  },
  // Krushal-Makadia-Sketch: the line drawing, shown by default; it fades to the
  // illustration above on hover (public/images/krushal-makadia-sketch.webp).
  portraitSketch: {
    src: "/images/krushal-makadia-sketch.webp",
    alt: "Black-and-white line drawing of Krushal standing with his hands in his pockets in front of a large Adobe event sign.",
    width: 900,
    height: 1350,
    temp: false,
  },

  // ── My story ─────────────────────────────────────────────────────────
  firstDesk: temp("1498050108023-c5249f4df085", "an early workspace", 900, 600),
  notebook: temp("1517842645767-c639042777db", "a sketchbook", 700, 467),

  // ── Journey ──────────────────────────────────────────────────────────
  office: temp("1497366216548-37526070297c", "a studio workspace", 900, 600),
  team: temp("1522071820081-009f0129c71c", "a design team at work", 900, 600),

  // ── Selected work · one pair or trio per project ────────────────────
  // Replace each with real screens or event photography when ready.
  // Laracon India 2026: the event website on a desktop monitor (homepage showcase)
  laraconShowcase: {
    src: "/images/laracon/showcase.webp",
    alt: "The Laracon India 2026 website on a desktop monitor, under the LARACON.IN wordmark: the hero reads Laracon India 2026, 31 January to 1 February 2026, Ahmedabad, beside an orange stamp illustration of a decorated elephant.",
    width: 2000,
    height: 1344,
    temp: false,
  },
  laraconMain: temp("1540575467063-178a50c2df87", "Laracon India stage and event visuals", 1600, 1000),
  laraconDetail: temp("1505373877841-8d25f7d46678", "Laracon India on-ground collateral", 900, 675),
  laraconExtra: temp("1521737604893-d14cc237f11d", "Laracon India community moments", 900, 675),

  // Highgrove Beds: the ordering portal on a tablet (same file as the case study hero)
  highgroveMain: {
    src: "/images/highgrove/hero.webp",
    alt: "The Highgrove Beds ordering portal on a tablet held in both hands, under the Highgrove logo: the Add New Order screen with photo tiles for Mattress, Base, HeadBoard and Full Set.",
    width: 2000,
    height: 1125,
    temp: false,
  },
  credentialMain: temp("1450101499163-c8848c66ca85", "the public-sector credentialing platform screens", 1600, 1000),
  credentialDetail: temp("1551836022-d5d88e9218df", "a credentialing flow detail", 900, 675),

  shopMain: temp("1556742049-0cfed4f6a45d", "the e-commerce redesign screens", 1600, 1000),
  shopDetail: temp("1556742502-ec7c0e9f34b1", "an e-commerce product page detail", 900, 675),

  vistaMain: temp("1560448204-e02f11c3d0e2", "a Vista 360° virtual property tour", 1600, 1000),
  vistaDetail: temp("1512917774080-9991f1c4c750", "a Vista 360° amenities or floor-plan view", 900, 675),

  posMain: temp("1517248135467-4c7edcad34c4", "the restaurant order-management and POS screens", 1600, 1000),
  posDetail: temp("1414235077428-338989a2e8c0", "a POS hardware touchpoint", 900, 675),

  // ── How I think ──────────────────────────────────────────────────────
  processWall: temp("1552664730-d307ca884978", "a process wall of notes and sketches", 1100, 733),
  sketching: temp("1581291518857-4e27b48ff24e", "wireframe sketches", 900, 600),

  // ── Toolkit ──────────────────────────────────────────────────────────
  screens: temp("1559028012-481c04fa702d", "a design tool on a large monitor", 1100, 866),
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;

/** A muted, looping clip that stands in for a picture (see components/site/CaseVideo.tsx). */
export type VideoSpec = { src: string; poster: string; width: number; height: number; label: string };
