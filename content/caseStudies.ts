/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CASE STUDY PAGES (/work/[slug])
 * ─────────────────────────────────────────────────────────────────────────
 *  Long-form content for each project. Source: Krushal_Makadia_UIUX_4Years.pdf
 *  only. The resume describes each project in a few lines, so these pages
 *  say exactly that and mark everything else with a yellow "To add" note.
 *  Nothing is invented: no results, quotes, screens or client names.
 *
 *  Slugs match `projects[].id` in profile.ts. The facts strip (role,
 *  platform, status) and the outcome counts are read from there, so they
 *  stay in one place. Covers are TEMPORARY stock photos (content/assets.ts).
 */

import type { AssetKey, VideoSpec } from "./assets";

export type Figure = { asset: AssetKey; caption: string };

export type Block =
  | { type: "text"; heading: string; body: string[]; highlight?: string }
  | { type: "list"; heading: string; intro?: string; items: { title?: string; body: string }[] }
  | { type: "steps"; heading: string; intro?: string; steps: { title: string; body: string }[]; note?: string }
  | { type: "split"; heading: string; columns: { title: string; items: string[] }[]; outro?: string }
  | { type: "todo"; text: string };

export type CaseStudy = {
  slug: string;
  /** Kicker above the headline. */
  kicker: string;
  /** Headline; the `mark` part gets the highlighter. */
  headline: { before: string; mark: string; after?: string };
  /**
   * Optional: keep the headline on one line on screens 1024px and wider. The
   * value is the headline's width in em in the display face (measured, plus a
   * little slack); the size shrinks from 80px just enough to fit. Smaller
   * screens wrap as usual.
   */
  headlineLineEm?: number;
  dek: string;
  cover: Figure;
  /** Hand-written margin note beside the cover. */
  note: string;
  /** Optional: shown in place of the cover image. */
  video?: VideoSpec;
  blocks: Block[];
};

const TEMP = "Temporary stock photo. Replace with real work.";

export const caseStudies: CaseStudy[] = [
  /* ── 01 · Laracon India 2026 ───────────────────────────────── */
  {
    slug: "laracon",
    kicker: "Case file 01 · Laracon India · Event design",
    headline: { before: "One identity,", mark: "from the website to the stage" },
    headlineLineEm: 18.6,
    dek: "I lead the complete visual identity for Laracon India 2026, an international Laravel developer conference, across digital and on-ground touchpoints.",
    cover: { asset: "laraconMain", caption: TEMP },
    note: "screen → badge → stage",
    blocks: [
      {
        type: "text",
        heading: "The brief",
        body: [
          "Laracon India is an international Laravel developer conference. The job: lead and execute its complete visual identity, spanning website design through on-ground event collateral.",
          "It is a large, community-driven event, so the identity has to work as one experience across everything people see and touch.",
        ],
        highlight: "one experience",
      },
      {
        type: "list",
        heading: "What I own",
        items: [
          { title: "Digital.", body: "The website and digital creatives." },
          { title: "Physical.", body: "T-shirts, badges, lanyards and stage backdrops." },
          { title: "People.", body: "Partnering with organisers and stakeholders end to end, from early concept through on-ground execution." },
        ],
      },
      {
        type: "steps",
        heading: "From concept to the venue",
        steps: [
          { title: "Concept", body: "Early direction with organisers and stakeholders." },
          { title: "Identity", body: "The visual language that every touchpoint shares." },
          { title: "Website", body: "The digital front door for the conference." },
          { title: "Event collateral", body: "T-shirts, badges, lanyards, stage backdrops and digital creatives." },
          { title: "On-ground execution", body: "Seeing the identity through at the event itself." },
        ],
      },
      { type: "todo", text: "Real visuals: the logo, website screens and event photography. Add them in content/assets.ts." },
      { type: "todo", text: "Results you can share: attendance, speakers or press, once public." },
    ],
  },

  /* ── 02 · Highgrove Beds ──────────────────────────────────────────── */
  {
    slug: "credentialing",
    kicker: "Case file 02 · Bedding manufacturer · Enterprise dashboard",
    headline: { before: "An ordering dashboard", mark: "for 700,000+ products" },
    dek: "An enterprise dashboard for Highgrove Beds, a UK-based bedding manufacturer, designed at ViitorCloud to make a huge catalogue and everyday orders simple.",
    cover: { asset: "credentialMain", caption: TEMP },
    note: "700,000+ products, made simple",
    video: {
      src: "/video/highgrove-case-16x9.mp4",
      poster: "/video/highgrove-case-16x9-poster.webp",
      width: 1280,
      height: 720,
      label: "Highgrove Beds intro: the logo, then the sign-in, dashboard, order and checkout screens of the ordering portal",
    },
    blocks: [
      {
        type: "text",
        heading: "The brief",
        body: [
          "Highgrove Beds is a UK-based bedding manufacturer. It needed an intuitive enterprise dashboard to manage over 700,000 products, simplifying complex data and everyday operations.",
          "I designed the end-to-end experience, from information architecture and user flows to high-fidelity interfaces.",
        ],
        highlight: "over 700,000 products",
      },
      {
        type: "list",
        heading: "What I designed",
        items: [
          { title: "Sign in and dashboard.", body: "A branded sign-in, then a dashboard that opens on the latest sales orders." },
          { title: "Ordering.", body: "A guided flow: start from a mattress, base, headboard or full set, then configure it option by option." },
          { title: "Place the order.", body: "A review with line items, discounts, sub total, VAT and total, a shipping address and clear Add More and Place Order actions." },
          { title: "Catalogue management.", body: "Screens to create full-set products, manage product variations and set prices by group." },
        ],
      },
      {
        type: "steps",
        heading: "From a huge catalogue to a simple flow",
        steps: [
          { title: "Information architecture", body: "Organising a catalogue of over 700,000 products so people can find their way." },
          { title: "User flows", body: "Mapping the steps from sign-in to a placed order." },
          { title: "High-fidelity interfaces", body: "The screens shown above, built to stay clear as the data grows." },
        ],
      },
      { type: "todo", text: "Results you can share after launch, and the client's OK to show more screens." },
    ],
  },

  /* ── 03 · E-commerce redesign ─────────────────────────────────────── */
  {
    slug: "ecommerce",
    kicker: "Case file 03 · E-commerce · Redesign",
    headline: { before: "A full e-commerce site,", mark: "redesigned" },
    dek: "A full e-commerce site redesign delivered at ViitorCloud, from user flows and wireframes to responsive, production-ready UI.",
    cover: { asset: "shopMain", caption: TEMP },
    note: "browse → choose → buy",
    blocks: [
      {
        type: "text",
        heading: "The brief",
        body: [
          "A complete redesign of an e-commerce site. The goal of my work is user-centred, scalable and business-focused experiences, while keeping visual and brand consistency strong.",
          "I took it end to end: concept, design and final execution, in close collaboration with stakeholders and developers.",
        ],
        highlight: "user-centred, scalable and business-focused",
      },
      {
        type: "steps",
        heading: "How the design moved",
        steps: [
          { title: "Flows", body: "User flows through the site." },
          { title: "Wireframes", body: "Structure and layout, before any styling." },
          { title: "High-fidelity", body: "Prototypes with the visual design in place." },
          { title: "Responsive", body: "Layouts that adapt across screen sizes." },
          { title: "Delivery", body: "Production-ready UI handed to developers." },
        ],
      },
      { type: "todo", text: "The client's name, before/after screens and any results (conversion, speed, etc.)." },
    ],
  },

  /* ── 04 · Vista 360° virtual property experiences ───────────────────── */
  {
    slug: "vista60",
    kicker: "Case file 04 · Unada Labs · Real estate",
    headline: { before: "Walk the property", mark: "before you visit it" },
    dek: "Immersive Vista 360° virtual property experiences that let prospective buyers explore real-estate projects digitally before visiting the site.",
    cover: { asset: "vistaMain", caption: TEMP },
    note: "sky-high → interiors → amenities",
    blocks: [
      {
        type: "text",
        heading: "The brief",
        body: [
          "At Unada Labs I designed and contributed to Vista 360°, immersive virtual property experiences. They let buyers explore a real-estate project digitally before they ever stand on the actual site.",
          "The experiences covered sky-high views, apartments, interiors, amenities, floor layouts and property environments, held together by intuitive navigation and visual storytelling.",
        ],
        highlight: "intuitive navigation and visual storytelling",
      },
      {
        type: "list",
        heading: "What was in the experience",
        items: [
          { title: "Sky-high views", body: "The property in its surroundings." },
          { title: "Apartments and interiors", body: "What it feels like inside." },
          { title: "Amenities and environments", body: "Everything around the home." },
          { title: "Floor layouts", body: "How the space is organised." },
        ],
      },
      {
        type: "text",
        heading: "Across many clients",
        body: [
          "I also mapped and contributed UI/UX across projects for eight client accounts: Global & Co., Casagrand, Skyi, Rajyash, Sora & Saki, Sattva Lummina, Centroid - Sanghavi Realty and Legal Discovery.",
        ],
      },
      { type: "todo", text: "Screens or walk-through captures you are allowed to show." },
    ],
  },

  /* ── 05 · Zorior order-management & POS ───────────────────────────── */
  {
    slug: "zorior",
    kicker: "Case file 05 · Zorior · Restaurant tech",
    headline: { before: "Order management", mark: "that keeps up with a kitchen" },
    dek: "UI/UX workflows for an international restaurant order-management and POS product, across software interfaces and hardware touchpoints.",
    cover: { asset: "posMain", caption: TEMP },
    note: "fast for staff under pressure",
    blocks: [
      {
        type: "text",
        heading: "The brief",
        body: [
          "At Zorior I designed intuitive UI/UX workflows for an international restaurant order-management and POS product, to simplify order processing and day-to-day operations for restaurant staff.",
          "I contributed to the end-to-end product ecosystem: the software interfaces and the related hardware touchpoints, with a focus on usability, efficiency and visual consistency.",
        ],
        highlight: "usability, efficiency, and visual consistency",
      },
      {
        type: "split",
        heading: "Two surfaces, one product",
        columns: [
          { title: "Software", items: ["Order management workflows", "POS interfaces for staff"] },
          { title: "Hardware", items: ["Related touchpoints in the ecosystem"] },
        ],
      },
      { type: "todo", text: "Real screens and the result for staff (speed, fewer errors), if you can share them." },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
