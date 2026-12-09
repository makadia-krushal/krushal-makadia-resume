"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
 * "How I work" on the About page: a deck of principle cards.
 *
 * Each principle is a full card in its own colour (ink, red, pink, blue). As
 * you scroll, each card slides up over the one before and sticks a tab's
 * height below it, so the earlier cards stay visible as a row of tabs (their
 * number and line in mono): the deck itself shows how far you have read. A
 * covered card sinks back a little (scaled and shaded with how much of it is
 * covered).
 *
 * As a card comes in, its pixel numeral is laid in along the diagonal, the
 * heading's words come up one after another in pixel steps, and the sentence
 * follows. Pointing at a numeral leaves a short trail of pixels.
 *
 * The stacking is plain CSS (position: sticky), so it works without script
 * and on every screen size; the script only adds the reveals and the
 * sink-back (one passive scroll listener, one update per frame, written
 * straight to the cards' style, no React re-renders). Everything stays in the
 * page as a numbered list with real headings; the tabs and numerals are
 * decorative copies, so assistive tech skips them.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Card colours, in order (about.css "02 · How I work"). */
const TONES = ["ink", "red", "cherub", "sail"] as const;

/** A card reveals once its top passes this share of the viewport. */
const REVEAL_AT = 0.78;

/** 5 × 7 pixel digits. */
const DIGITS: Record<string, string[]> = {
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};
const COLS = 11; // two digits of 5, one blank column between
const ROWS = 7;

/** A two-digit number on a pixel matrix; --k (column + row) staggers the
 *  pixels along the diagonal. */
function PixelNumber({ value }: { value: number }) {
  const [a, b] = pad(value).slice(-2);
  const cells = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const digit = x < 5 ? a : x > 5 ? b : null;
      const on = digit !== null && DIGITS[digit][y][x < 5 ? x : x - 6] === "1";
      cells.push(<i key={`${x}-${y}`} className={on ? "is-on" : undefined} style={{ "--k": x + y } as CSSProperties} />);
    }
  }
  return (
    <span className="pxn" aria-hidden="true">
      {cells}
    </span>
  );
}

export type Principle = { line: string; body: string };

export function Principles({
  label,
  title,
  titleId,
  principles,
}: {
  /** The chapter label (rendered by the page). */
  label: ReactNode;
  /** The section's heading. */
  title: string;
  titleId: string;
  principles: Principle[];
}) {
  const n = principles.length;
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = section.current;
    const ol = list.current;
    if (!root || !ol) return;
    const cards = Array.from(ol.children) as HTMLElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    // Script is here: cards start hidden and reveal as they come in.
    root.classList.add("is-live");

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rects = cards.map((c) => c.getBoundingClientRect());
      cards.forEach((card, i) => {
        const r = rects[i];
        // Reveal once, as the card comes up the screen.
        if (!card.classList.contains("is-in") && r.top < vh * REVEAL_AT) card.classList.add("is-in");
        // How much of this card the next one covers (0 → 1), in 20 steps.
        const next = rects[i + 1];
        const cover = next && !still.matches ? clamp01((r.bottom - next.top) / Math.max(1, r.height)) : 0;
        card.style.setProperty("--cover", String(Math.round(cover * 20) / 20));
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    still.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      still.removeEventListener("change", queue);
    };
  }, [n]);

  return (
    <section ref={section} className="ab__ch ab__how hw" aria-labelledby={titleId} style={{ "--n": n } as CSSProperties}>
      {label}
      <div className="hw__head">
        <h2 id={titleId} className="display ab__h2" data-reveal>
          {title}
        </h2>
        <p className="hw__count" aria-hidden="true">
          {pad(n)} principles
        </p>
      </div>

      <ol className="hw__deck" ref={list}>
        {principles.map((p, i) => (
          <li
            key={p.line}
            className={`hw__card hw__card--${TONES[i % TONES.length]}`}
            style={{ "--i": i } as CSSProperties}
          >
            {/* The tab: what stays in view once the next card covers this one. */}
            <div className="hw__tab" aria-hidden="true">
              <span className="hw__tab-no">{pad(i + 1)}</span>
              <span className="hw__tab-line">{p.line}</span>
              <span className="hw__tab-of">
                Principle {pad(i + 1)} / {pad(n)}
              </span>
            </div>

            <div className="hw__face">
              <PixelNumber value={i + 1} />
              <h3 className="display hw__line">
                {p.line.split(" ").map((word, w) => (
                  <Fragment key={w}>
                    {w > 0 && " "}
                    <span className="hw__w" style={{ "--w": w } as CSSProperties}>
                      {word}
                    </span>
                  </Fragment>
                ))}
              </h3>
              <p className="hw__body">{p.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
