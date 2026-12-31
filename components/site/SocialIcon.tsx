/*
 * Pixel icons for the places you can find Krushal, drawn on an 8 × 8 grid
 * (one cell = 2px at the 16px size, so every edge lands on a whole pixel).
 * Each icon is a single path in currentColor, so its colour follows the link.
 *
 * Shapes ("#" = filled):
 *  - linkedin : the rounded tile with "in" knocked out
 *  - dribbble : the ball with its seams knocked out
 *  - instagram: the camera outline, lens and flash dot
 *  - behance  : the "Bē" letters
 *  - mail     : an envelope
 *  - resume   : a page with a folded corner and two lines of text
 *  - attach   : a paperclip (the contact form's link to files)
 *  - eye      : an open eye, and eyeShut its blink (the footer's visitor count)
 */

export type SocialIconName = "linkedin" | "dribbble" | "instagram" | "behance" | "mail" | "resume" | "attach" | "eye" | "eyeShut";

const GLYPHS: Record<SocialIconName, string[]> = {
  linkedin: [
    ".######.",
    "#.######",
    "########",
    "#.#....#",
    "#.#.##.#",
    "#.#.##.#",
    "#.#.##.#",
    ".######.",
  ],
  dribbble: [
    "..####..",
    ".#.#..#.",
    "#..#...#",
    "#...#.##",
    "###.##.#",
    "#...#..#",
    ".#...##.",
    "..####..",
  ],
  instagram: [
    ".######.",
    "#....#.#",
    "#..##..#",
    "#.#..#.#",
    "#.#..#.#",
    "#..##..#",
    "#......#",
    ".######.",
  ],
  behance: [
    ".....###",
    "###.....",
    "#..#.###",
    "###..#.#",
    "#..#.###",
    "#..#.#..",
    "###..###",
    "........",
  ],
  mail: [
    "........",
    "########",
    "##....##",
    "#.#..#.#",
    "#..##..#",
    "#......#",
    "########",
    "........",
  ],
  resume: [
    ".#####..",
    ".#...##.",
    ".#....##",
    ".#.###.#",
    ".#.....#",
    ".#.###.#",
    ".#.....#",
    ".#######",
  ],
  attach: [
    "....##..",
    "...#..#.",
    "..#.#.#.",
    "..#.#.#.",
    "..#.#.#.",
    "..#...#.",
    "..#..#..",
    "...##...",
  ],
  eye: [
    "........",
    "..####..",
    ".#....#.",
    "#..##..#",
    "#..##..#",
    ".#....#.",
    "..####..",
    "........",
  ],
  eyeShut: [
    "........",
    "........",
    "........",
    "#......#",
    ".######.",
    "..#..#..",
    "........",
    "........",
  ],
};

/** One square sub-path per filled cell. */
const toPath = (rows: string[]) =>
  rows
    .flatMap((row, y) => [...row].map((c, x) => (c === "#" ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");

const PATHS = Object.fromEntries(
  Object.entries(GLYPHS).map(([k, rows]) => [k, toPath(rows)]),
) as Record<SocialIconName, string>;

export function SocialIcon({ name, className = "soc__i" }: { name: SocialIconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 8 8" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <path d={PATHS[name]} fill="currentColor" />
    </svg>
  );
}
