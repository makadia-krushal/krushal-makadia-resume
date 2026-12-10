/* Copy for the 404 page: app/not-found.tsx and its game, components/site/EscapeArtboard.tsx. */

export const notFound = {
  label: "ERROR / 404",
  heading: "Lost in the",
  headingAccent: "artboard.",
  description: "Wrong page. Right place to kill a little time.",
  start: "Escape the artboard",
  over: "Even good designers miss a pixel sometimes.",
  record: "Look at you, pushing pixels professionally.",
  again: "Play again",
  home: "Back to home",
  resume: "Resume",
  paused: "Paused",
  keys: "Space or ↑ jump · press twice to double jump · ↓ slide · Esc pause",
  touch: "Tap to jump · tap twice to double jump · swipe down to slide",
};

/** The five environments, unlocked by score. */
export const LEVELS = [
  { at: 0, name: "Wireframe World" },
  { at: 500, name: "Component Chaos" },
  { at: 1200, name: "Pixel Panic" },
  { at: 2200, name: "Prototype Gone Wrong" },
  { at: 3500, name: "Pixel Perfect" },
] as const;

export type AchId = "first-pixel" | "grid-master" | "auto-layout" | "collector" | "perfectionist" | "senior";

export const ACHIEVEMENTS: { id: AchId; title: string; line: string }[] = [
  { id: "first-pixel", title: "First Pixel", line: "One down. A few million to go." },
  { id: "grid-master", title: "Grid Master", line: "Everything snaps into place. Including you." },
  { id: "auto-layout", title: "Auto Layout Expert", line: "Five slides under. Hugs contents, fills the gaps." },
  { id: "collector", title: "Component Collector", line: "Fifty pixels. That's basically a design system." },
  { id: "perfectionist", title: "Pixel Perfectionist", line: "Level 05. Zero misalignment detected." },
  { id: "senior", title: "Senior Pixel Pusher", line: "5,000 points. Promotion approved." },
];
