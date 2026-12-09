import type { CSSProperties } from "react";

/*
 * A veil of cream pixels over a line of type. It dissolves left to right (with
 * a little jitter, a few pixels flashing red) when the line scrolls in. Put it
 * inside an element with the classes "veil-line" and data-reveal; the CSS is
 * "Pixel veil" in globals.css. Cells are 0.34em, so the veil scales with the
 * type it covers.
 */

/** A fixed 0..1 value per cell, so the pattern is the same on every render. */
const jitter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

export function PixelVeil({
  cols = 36,
  rows = 4,
  seed = 0,
  end = false,
}: {
  /** Columns of 0.34em: 36 cover about 12em. */
  cols?: number;
  /** Rows of 0.34em: 3 cover one line of display type, 9 cover three. */
  rows?: number;
  /** Changes the jitter pattern, so neighbouring lines do not dissolve alike. */
  seed?: number;
  /** Anchor the veil to the right edge (for right-aligned lines). */
  end?: boolean;
}) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = jitter(x + seed * 50, y);
      const d = Math.round(x * 18 + r * 260);
      cells.push(<i key={`${x}-${y}`} className={r > 0.86 ? "is-red" : undefined} style={{ "--d": `${d}ms` } as CSSProperties} />);
    }
  }
  return (
    <span className={`veil${end ? " veil--end" : ""}`} style={{ "--cols": cols } as CSSProperties} aria-hidden="true">
      {cells}
    </span>
  );
}
