import type { CSSProperties } from "react";

/*
 * A grid of cream cells over a picture. When the picture's frame scrolls in
 * (data-reveal → .in), the cells step away in a diagonal wave from one corner,
 * a few flashing red, so the picture is uncovered a pixel block at a time.
 * Without JS or with reduced motion the mask is not drawn at all. CSS: ".pxm"
 * in app/portfolio/portfolio.css.
 */

const jitter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

export function PixelMask({ cols = 12, rows = 8, from = "tl" }: { cols?: number; rows?: number; from?: "tl" | "tr" }) {
  const cells = [];
  const span = cols + rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dx = from === "tl" ? x : cols - 1 - x;
      const r = jitter(x + cols * 7, y);
      const d = Math.round(((dx + y) / span) * 700 + r * 160);
      cells.push(<i key={`${x}-${y}`} className={r > 0.9 ? "is-red" : undefined} style={{ "--d": `${d}ms` } as CSSProperties} />);
    }
  }
  return (
    <span className="pxm" style={{ "--cols": cols, "--rows": rows } as CSSProperties} aria-hidden="true">
      {cells}
    </span>
  );
}
