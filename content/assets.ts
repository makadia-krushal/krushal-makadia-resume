/**
 * IMAGE REGISTRY - the only place project image sources live.
 * Every image is referenced by its key. To swap one, drop the file into
 * /public/images and change its entry here.
 *
 * concept: true  → an illustrative visual made for this site. It is NOT a
 *                  client screenshot, so it is kept out of the image sitemap.
 *                  Replace it with real screens when they can be shared.
 */

export type Asset = {
  src: string;
  alt: string;
  width: number;
  height: number;
  concept?: boolean;
};

const img = (name: string, width: number, height: number, alt: string): Asset => ({
  src: `/images/work/${name}.webp`,
  alt,
  width,
  height,
});

const concept = (name: string, width: number, height: number, shows: string): Asset => ({
  ...img(name, width, height, `Concept visual, not client work: ${shows}.`),
  concept: true,
});

export const assets = {
  // ── Intro ────────────────────────────────────────────────────────────
  // Krushal-Makadia: the illustrated portrait, shown on hover (public/images/krushal-makadia.webp).
  portrait: {
    src: "/images/krushal-makadia.webp",
    alt: "Illustrated portrait of Krushal standing with his hands in his pockets in front of a large Adobe event sign, wearing a black T-shirt, jeans and a conference lanyard.",
    width: 900,
    height: 1350,
  },
  // Krushal-Makadia-Sketch: the line drawing, shown by default; it fades to the
  // illustration above on hover (public/images/krushal-makadia-sketch.webp).
  portraitSketch: {
    src: "/images/krushal-makadia-sketch.webp",
    alt: "Black-and-white line drawing of Krushal standing with his hands in his pockets in front of a large Adobe event sign.",
    width: 900,
    height: 1350,
  },

  // ── Projects ─────────────────────────────────────────────────────────
  laraconShowcase: img("laracon-main", 2000, 1250, "Mockup of the Laracon India 2026 identity: the event website on a laptop beside the passport, attendee badge, mouse pad and lanyard."),
  // The homepage card only; the portfolio page and the case study keep laraconShowcase / laraconMain.
  laraconHome: img("laracon-home", 1856, 1160, "Mockup of the Laracon India 2026 website on a desktop monitor, its hero showing the event title, dates and an orange elephant stamp, beside a small desktop computer."),
  laraconMain: img("laracon-main", 2000, 1250, "Mockup of the Laracon India 2026 identity: the event website on a laptop beside the passport, attendee badge, mouse pad and lanyard."),
  laraconDetail: img("laracon-detail", 1600, 1200, "Mockup of the Laracon India 2026 identity: an attendee badge on its lanyard next to the event passport."),
  // The other homepage cards: the project's own screens on a device, framed 16:10 for the card.
  highgroveHome: img("highgrove-home", 2000, 1250, "Mockup of the Highgrove Beds ordering system on a tablet standing on a wooden table: the Add New Orders screen with a bed and its base options."),
  highgroveMain: img("highgrove-main", 2000, 1250, "The Highgrove Beds ordering screens on a laptop and a tablet on a wooden desk."),
  credentialMain: img("highgrove-main", 2000, 1250, "The Highgrove Beds ordering screens on a laptop and a tablet on a wooden desk."),
  credentialDetail: img("highgrove-detail", 1600, 1200, "The Highgrove Beds full set configurator on a tablet."),
  shopHome: img("silvonar-home", 2000, 1250, "Mockup of the silver jewellery store design on a phone and a laptop, in front of a diamond-set leaf ring on dark blue fabric."),
  shopMain: concept("silvonar-main", 2000, 1250, "a sterling silver jewellery store on a laptop, beside silver rings"),
  shopDetail: concept("silvonar-detail", 1600, 1200, "a silver ring product page on a phone, beside rings"),
  shopCover: concept("silvonar-cover", 2000, 1125, "a jewellery store on a tablet, laptop and phone"),
  legalHome: img("legal-home", 2000, 1250, "Mockup of the legal case management dashboard on a desktop monitor, showing cases by stage, meetings, deadlines and firm members."),
  legalMain: concept("legal-main", 2000, 1250, "a legal document workspace on a laptop, beside books and papers"),
  legalDetail: concept("legal-detail", 1600, 1200, "a legal document search screen on a tablet"),
  realtyHome: img("realty-home", 2000, 1250, "Mockup of the 360-degree property tour on a laptop, showing the lounge, in front of the Centroid tower."),
  realtyMain: concept("realty-main", 2000, 1250, "a scale model of two residential towers beside a tablet showing a property tour"),
  realtyDetail: concept("realty-detail", 1600, 1200, "a property tour on a phone, lying on a floor plan"),
  vistaCover: concept("vista-cover", 2000, 1125, "a virtual property tour on a monitor and a tablet"),
  posCover: concept("pos-cover", 2000, 1125, "a restaurant point-of-sale terminal, handheld device and ticket printer"),
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;

/** A muted, looping clip that stands in for a picture (see components/site/CaseVideo.tsx). */
export type VideoSpec = { src: string; poster: string; width: number; height: number; label: string };
