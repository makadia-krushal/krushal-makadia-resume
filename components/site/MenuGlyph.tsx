import type { CSSProperties } from "react";
import "./MenuGlyph.css";

/*
 * The menu's right-hand picture: an 11 x 11 pixel canvas that draws whichever
 * link you are pointing at (a house for Home, a face for About, frames for
 * Portfolio, an envelope for Contact, a page for Resume). Switching links only
 * flips the pixels that differ, each after a small delay by distance from the
 * centre, so one drawing rebuilds itself into the next.
 *
 * Purely decorative: the links already say all of this, so it is hidden from
 * assistive tech. Desktop only (see MenuGlyph.css).
 */

const N = 11;

// "#" = cream pixel, "r" = red pixel, "." = empty. 11 rows of 11.
const GLYPHS: Record<string, { art: string[]; line: string }> = {
  home: {
    line: "Start here: the work, the person, the pixels.",
    art: [
      ".....#.....",
      "....###....",
      "...##.##...",
      "..##...##..",
      ".##.....##.",
      "###########",
      ".#.......#.",
      ".#..###..#.",
      ".#..#.#..#.",
      ".#..#r#..#.",
      ".#########.",
    ],
  },
  about: {
    line: "The designer behind the pixels.",
    art: [
      "...#####...",
      "..#.....#..",
      "..#.r.r.#..",
      "..#.....#..",
      "..#.###.#..",
      "...#####...",
      "....#.#....",
      "..#######..",
      ".#.......#.",
      "#.........#",
      "###########",
    ],
  },
  portfolio: {
    line: "Case files, from the brief to the build.",
    art: [
      "#####.#####",
      "#...#.#rrr#",
      "#...#.#rrr#",
      "#...#.#rrr#",
      "#####.#####",
      "...........",
      "#####.#####",
      "#...#.#...#",
      "#...#.#...#",
      "#...#.#...#",
      "#####.#####",
    ],
  },
  contact: {
    line: "Have an idea? Let's make it together.",
    art: [
      "...........",
      "###########",
      "##.......##",
      "#.#.....#.#",
      "#..#...#..#",
      "#...#.#...#",
      "#....r....#",
      "#.........#",
      "#.........#",
      "###########",
      "...........",
    ],
  },
  resume: {
    line: "The whole story, on one page.",
    art: [
      ".#######...",
      ".#.....##..",
      ".#.....#.#.",
      ".#.....####",
      ".#.rrr....#",
      ".#........#",
      ".#.######.#",
      ".#........#",
      ".#.######.#",
      ".#........#",
      ".##########",
    ],
  },
};

/** Small fixed jitter per cell, so rebuilds read as handmade. */
const jitter = (i: number) => {
  const n = Math.sin(i * 12.9898) * 43758.5453;
  return n - Math.floor(n);
};

// Each cell's delay: by distance from the centre, plus a little jitter.
const DELAYS = Array.from({ length: N * N }, (_, i) => {
  const x = i % N;
  const y = Math.floor(i / N);
  const d = Math.hypot(x - (N - 1) / 2, y - (N - 1) / 2) / Math.hypot((N - 1) / 2, (N - 1) / 2);
  return Math.round(d * 260 + jitter(i) * 60);
});

type Props = {
  /** The page key to draw, or null for an empty canvas (menu closed). */
  glyph: string | null;
  /** 1-based position of that page in the menu, for the caption. */
  index: number;
  title: string;
};

export function MenuGlyph({ glyph, index, title }: Props) {
  const g = glyph ? GLYPHS[glyph] : undefined;
  return (
    <div className="mglyph" aria-hidden="true">
      <div className="mglyph__grid" style={{ ["--n" as string]: N } as CSSProperties}>
        {DELAYS.map((d, i) => {
          const c = g ? g.art[Math.floor(i / N)][i % N] : ".";
          return (
            <i
              key={i}
              className={c === "#" ? "on" : c === "r" ? "on red" : undefined}
              style={{ ["--pd" as string]: `${d}ms` } as CSSProperties}
            />
          );
        })}
      </div>
      <p className="mglyph__cap mono">
        <span className="mglyph__no">{String(index).padStart(2, "0")}</span>
        <span className="mglyph__title">{title}</span>
        {/* keyed so each new line fades in rather than swapping in place */}
        <span key={glyph ?? "none"} className="mglyph__line">
          {g?.line}
        </span>
      </p>
    </div>
  );
}
