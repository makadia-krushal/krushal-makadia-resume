"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
 * "How I work" on the About page: a scroll scene.
 *
 * On tablets in landscape and desktops (900px and up) it is two columns. The
 * left one, the stage, stays pinned while you read: the current principle's
 * number drawn on an 11 × 7 pixel matrix (moving to the next one flips only
 * the pixels that differ, in a diagonal cascade), and a pixel meter, a row of
 * blocks per principle, that fills as you read through each one, and the
 * current principle typed out beneath it. Pointing at the numeral leaves a
 * short trail of dark pixels. The principles scroll past on the right along a
 * thin rail that lights red beside the current one.
 *
 * On phones the stage is left out; each principle carries a small pixel
 * number of its own. Everywhere, each heading inks in word by word as it rises
 * and eases back once it has been read; that part is plain CSS (about.css,
 * "02 · How I work"), so it needs no script.
 *
 * One passive scroll listener, at most one update per frame, and React state
 * only changes when a block or the current principle actually changes. The
 * pixel numbers are decorative (the list is numbered), so assistive tech skips
 * them. Without script the stage shows 01 and an empty meter.
 */

/** Blocks per principle in the meter. */
const BLOCKS = 6;
/** The reading line: how far down the screen counts as "being read". */
const READ_AT = 0.55;

const pad = (n: number) => String(n).padStart(2, "0");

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

/** A two-digit number on a pixel matrix. Cells keep their place between
 *  numbers, so a change only flips the pixels that differ. */
function PixelNumber({ value, className }: { value: number; className: string }) {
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
    <span className={`pxn ${className}`} aria-hidden="true">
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
  /** The section's heading, for screen readers. */
  title: string;
  titleId: string;
  principles: Principle[];
}) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [fill, setFill] = useState<number[]>(() => principles.map(() => 0));

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const items = Array.from(ol.children) as HTMLElement[];
    let frame = 0;
    let lastKey = "";

    const update = () => {
      frame = 0;
      const line = window.innerHeight * READ_AT;
      let now = 0;
      const next = items.map((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line) now = i;
        const p = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
        return Math.round(p * BLOCKS);
      });
      const key = `${now}:${next.join("")}`;
      if (key === lastKey) return;
      lastKey = key;
      setActive(now);
      setFill(next);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [principles.length]);

  return (
    <section className="ab__ch ab__how hw" aria-labelledby={titleId}>
      {label}
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>

      <div className="hw__grid">
        {/* The stage: pinned beside the list on wider screens. */}
        <div className="hw__stage" aria-hidden="true">
          <div className="hw__count">
            <PixelNumber value={active + 1} className="pxn--stage" />
            <span className="hw__of">/ {pad(principles.length)}</span>
          </div>
          <div className="hw__meter">
            {principles.map((p, i) => (
              <span key={p.line} className={`hw__seg${i === active ? " is-on" : ""}`}>
                {Array.from({ length: BLOCKS }, (_, b) => (
                  <i key={b} className={b < fill[i] ? "is-full" : undefined} />
                ))}
              </span>
            ))}
          </div>
          {/* Keyed on the principle, so it is typed out afresh each time. */}
          <p key={active} className="hw__now" style={{ "--n": principles[active].line.length } as CSSProperties}>
            <span className="hw__type">{principles[active].line}</span>
          </p>
        </div>

        <ol className="hw__list" ref={list}>
          {principles.map((p, i) => (
            <li key={p.line} className={`hw__item${i === active ? " is-on" : ""}`}>
              <span className="hw__no">
                <PixelNumber value={i + 1} className="pxn--item" />
              </span>
              <p className="display hw__line" data-reveal>
                {p.line.split(" ").map((word, w) => (
                  <Fragment key={w}>
                    {w > 0 && " "}
                    <span className="hw__w" style={{ "--w": w } as CSSProperties}>
                      {word}
                    </span>
                  </Fragment>
                ))}
              </p>
              <p className="hw__body" data-reveal style={{ "--d": 1 } as CSSProperties}>
                {p.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
