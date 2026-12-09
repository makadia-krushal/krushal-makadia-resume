/**
 * ─────────────────────────────────────────────────────────────────────────
 *  ABOUT PAGE (/about)
 * ─────────────────────────────────────────────────────────────────────────
 *  Same rule as the rest of the site: every fact comes from the resume
 *  (public/Krushal_Makadia_UIUX_4Years.pdf) or from copy already on the site
 *  (content/profile.ts). Anything personal the resume does not cover is a
 *  yellow "To add" note until it is filled in.
 *
 *  The page in order: who I am → the journey (the career section that used
 *  to be on the homepage) → how I work → what I do → off the clock (the
 *  photo board) → an invitation to work together.
 */

/** Where a piece sits on the board: x, w in % of its width, y in % of its height, r in degrees. */
export type BoardSpot = { x: number; y: number; w: number; r: number };
export type BoardPhoto = {
  id: string;
  /** Your photo, e.g. "/images/life/road.jpg". Leave unset for the pixel placeholder. */
  src?: string;
  /** What is in the photo (required once src is set). */
  alt?: string;
  /** The frame’s shape, width / height. The photo is cropped to it. */
  ratio: string;
  caption: string;
  /** Picks the placeholder’s pixel scene. */
  scene: number;
  tape: "red" | "cream";
  at: BoardSpot;
  tall: BoardSpot;
};
export type BoardNote = { id: string; text: string; at: BoardSpot; tall: BoardSpot };
export type BoardSticker = { id: string; kind: "stamp" | "heart" | "star"; text?: string; at: BoardSpot; tall: BoardSpot };

export const about = {
  meta: {
    title: "About · Krushal Makadia",
    description:
      "Krushal Makadia is a UI/UX and product designer in Ahmedabad, India, with 4+ years across digital products, design systems, brands and event design.",
  },

  /* Opening */
  hero: {
    // Two lines, broken exactly here.
    title: ["Built pixel", "by pixel."],
    // The handwritten aside beside the title.
    note: "still being built",
    intro: [
      "I’m Krushal, a UI/UX and product designer from Ahmedabad, India. For more than four years I’ve designed digital products, web and mobile experiences, design systems, brands and marketing, and lately a conference you can walk through.",
      "Today I’m at ViitorCloud Technologies and lead the visual identity for Laracon India 2026 and 2027. I like owning a thing end to end: the first flow, the last pixel and the people in between.",
    ],
    facts: [
      { k: "Based in", v: "Ahmedabad, India" },
      { k: "Designing for", v: "4+ years" },
      { k: "Now at", v: "ViitorCloud Technologies" },
      { k: "Leading", v: "Laracon India 2026 & 2027" },
    ],
  },

  /* 02 · How I work: four lines, each backed by copy already on the site */
  approach: {
    title: "How I like to work.",
    principles: [
      {
        line: "Start with the person.",
        body: "User research and UX strategy come first: who it is for, and what the business actually needs from it.",
      },
      {
        line: "Keep the whole system consistent.",
        body: "Design systems and component libraries keep brand and visual consistency across every touchpoint.",
      },
      {
        line: "Own it end to end.",
        body: "From the first sketch to the final execution, working closely with stakeholders and developers.",
      },
      {
        line: "Let AI speed up the making.",
        body: "Claude, ChatGPT, Codex and Google Flow help with ideation, exploration and faster production. The design decisions stay mine.",
      },
    ],
  },

  /* 03 · What I do: the disciplines (from profile.ts) */
  range: {
    title: "One designer, many surfaces.",
    lead: "I design digital experiences, visual identities, event collateral and physical spaces.",
    hint: "Point at a discipline",
  },

  /*
   * 04 · Off the clock: the photo board (components/site/PhotoBoard.tsx)
   *
   * Photos pinned to a board with tape and handwritten captions. Visitors can
   * drag them around; [REFRESH] puts them back.
   *
   * TO ADD YOUR OWN PHOTOS (nothing else needs to change):
   *   1. Put the file in public/images/life/ (e.g. public/images/life/road.jpg).
   *   2. On the photo below, set `src: "/images/life/road.jpg"` and write a
   *      real `alt` (what is in the picture).
   *   3. Replace the caption. Captions in [brackets] are prompts, not facts.
   * Until `src` is set, a pixel-art placeholder is drawn in its place. Each
   * frame keeps its `ratio`, so any photo is cropped to fit (object-fit:
   * cover) and the layout and animations never move. Choose the photo with
   * the ratio in mind, or change `ratio` (e.g. "4/5", "3/2", "1/1").
   *
   * Positions: `at` is the wide board (tablets and desktops, 600px and up),
   * `tall` the narrow one on phones. x and w are % of the board's
   * width, y is % of its height, r is the tilt in degrees.
   */
  offClock: {
    title: ["A little less designer,", "a little more human."],
    lead: "Who I am away from work and screens. The places, the habits and the small obsessions.",
    hint: "Drag things around",
    reset: "[REFRESH]",
    todo: "Your own photos and captions: see offClock in content/about.ts.",
    photos: [
      {
        id: "road",
        ratio: "4/3",
        caption: "[ rode from ___ to ___ and back ]",
        scene: 1,
        tape: "red",
        at: { x: 2, y: 4, w: 22, r: -4 },
        tall: { x: 2, y: 1.1, w: 54, r: -3 },
      },
      {
        id: "first-trip",
        ratio: "3/4",
        caption: "[ first solo trip, 20__ ]",
        scene: 2,
        tape: "cream",
        at: { x: 23.5, y: 1.5, w: 15, r: 5 },
        tall: { x: 53, y: 9.2, w: 44, r: 4 },
      },
      {
        id: "place",
        ratio: "4/3",
        caption: "[ the place I’d go back to tomorrow ]",
        scene: 3,
        tape: "cream",
        at: { x: 39.5, y: 9, w: 24, r: -2 },
        tall: { x: 3, y: 18.9, w: 56, r: 2 },
      },
      {
        id: "weekends",
        ratio: "1/1",
        caption: "[ weekends look like this ]",
        scene: 4,
        tape: "red",
        at: { x: 65, y: 3, w: 16, r: 6 },
        tall: { x: 53, y: 30.4, w: 44, r: -5 },
      },
      {
        id: "obsessed",
        ratio: "3/4",
        caption: "[ currently obsessed with ___ ]",
        scene: 5,
        tape: "cream",
        at: { x: 83, y: 11, w: 15, r: -5 },
        tall: { x: 4, y: 38.7, w: 46, r: -3 },
      },
      {
        id: "bad-at",
        ratio: "4/3",
        caption: "[ still bad at ___, still trying ]",
        scene: 6,
        tape: "cream",
        at: { x: 4, y: 51, w: 22.5, r: 3 },
        tall: { x: 45, y: 49.3, w: 52, r: 4 },
      },
      {
        id: "best",
        ratio: "1/1",
        caption: "[ the best ___ I’ve ever had ]",
        scene: 7,
        tape: "red",
        at: { x: 27.5, y: 55, w: 17.5, r: -6 },
        tall: { x: 4, y: 62.7, w: 46, r: -4 },
      },
      {
        id: "home",
        ratio: "4/5",
        caption: "[ home ]",
        scene: 8,
        tape: "cream",
        at: { x: 46.5, y: 52, w: 15.5, r: 4 },
        tall: { x: 53, y: 71.2, w: 44, r: 5 },
      },
    ] as BoardPhoto[],
    // Loose notes and stickers pinned between the photos.
    notes: [
      {
        id: "note-1",
        text: "[ a sentence about you that isn’t about work ]",
        at: { x: 64.5, y: 57, w: 15.5, r: -3 },
        tall: { x: 3, y: 81.7, w: 46, r: -3 },
      },
      {
        id: "note-2",
        text: "[ books, films or songs on repeat ]",
        at: { x: 82, y: 66, w: 14.5, r: 4 },
        tall: { x: 51, y: 92.4, w: 44, r: 4 },
      },
    ] as BoardNote[],
    stickers: [
      { id: "stamp", kind: "stamp", text: "Off the clock", at: { x: 58.5, y: 1.5, w: 8, r: 12 }, tall: { x: 66, y: 0.4, w: 26, r: 10 } },
      { id: "heart", kind: "heart", at: { x: 24, y: 46, w: 4, r: -10 }, tall: { x: 41, y: 29.5, w: 10, r: 8 } },
      { id: "star", kind: "star", at: { x: 62.5, y: 87, w: 3.6, r: 14 }, tall: { x: 40, y: 60.5, w: 9, r: -10 } },
    ] as BoardSticker[],
  },

  /* The ending (components/site/CollabCta.tsx) */
  collab: {
    label: "Available for collaborations",
    lines: ["Have something in mind?", "Let’s make it happen."],
    body: "From a rough idea to something ready for the world, I’d love to be part of what you’re building.",
    button: "Let’s work together",
  },
};
