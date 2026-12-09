"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
 * "How I work" on the About page: a pinned scroll scene.
 *
 * 900px and up (with script): the section holds still while you scroll, and
 * the scroll plays it through one principle at a time. On the left, the
 * stage: the principle's number on an 11 × 7 pixel matrix (changing number
 * flips only the pixels that differ, in a diagonal cascade; pointing at it
 * leaves a short trail of dark pixels), a pixel meter that fills as you go,
 * and the principle typed out in mono. On the right, the principle itself:
 * its words come in one after another in pixel steps, the dotted rule is laid
 * out, the sentence follows; the outgoing one leaves upwards. A red rail
 * between the two fills with the whole scene's progress.
 *
 * Phones, or without script: the principles simply stack and scroll, each
 * heading inking in word by word as it rises (plain CSS, about.css "02 · How
 * I work"); on wider screens without script the stage sits beside them.
 *
 * One passive scroll listener, at most one update per frame, and React state
 * only changes when something visible changes. The stage is decorative (the
 * list is numbered and every principle stays in the page), so assistive tech
 * skips it.
 */

/** Blocks per principle in the meter. */
const BLOCKS = 6;
/** Steps the rail fills in. */
const RAIL_STEPS = 48;
/** Pin the scene at this width and up (matches about.css). */
const PIN_QUERY = "(min-width: 900px)";

const pad = (n: number) => String(n).padStart(2, "0");
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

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

type Scene = { active: number; fill: number[]; rail: number; started: boolean };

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
  const n = principles.length;
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [pinned, setPinned] = useState(false);
  const [scene, setScene] = useState<Scene>(() => ({ active: 0, fill: principles.map(() => 0), rail: 0, started: false }));

  // Pin only on wide screens; follow the media query as the window changes.
  useEffect(() => {
    const mq = window.matchMedia(PIN_QUERY);
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const t = track.current;
    const p = pin.current;
    const ol = list.current;
    if (!t || !p || !ol) return;
    let frame = 0;
    let lastKey = "";

    /** Pinned: the scene's progress is how far the track has scrolled under
     *  the pinned frame; each principle gets an equal share of it. */
    const pinnedScene = (): Scene => {
      const top = parseFloat(getComputedStyle(p).top) || 0;
      const r = t.getBoundingClientRect();
      const span = Math.max(1, r.height - p.offsetHeight);
      const prog = clamp01((top - r.top) / span);
      const at = Math.min(n - 1, Math.floor(prog * n));
      const local = prog * n - at;
      return {
        active: at,
        fill: principles.map((_, i) => (i < at ? BLOCKS : i === at ? Math.round(local * BLOCKS) : 0)),
        rail: Math.round(prog * RAIL_STEPS) / RAIL_STEPS,
        started: prog > 0.02,
      };
    };

    /** Not pinned (wide screen without the pin, e.g. while it switches): the
     *  principle crossing the reading line is the current one. */
    const flowScene = (): Scene => {
      const line = window.innerHeight * 0.55;
      let at = 0;
      const fill = Array.from(ol.children).map((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line) at = i;
        return Math.round(clamp01((line - r.top) / Math.max(1, r.height)) * BLOCKS);
      });
      return { active: at, fill, rail: 0, started: true };
    };

    const update = () => {
      frame = 0;
      const next = pinned ? pinnedScene() : flowScene();
      const key = `${next.active}:${next.fill.join("")}:${next.rail}:${next.started}`;
      if (key === lastKey) return;
      lastKey = key;
      setScene(next);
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
  }, [pinned, n, principles]);

  const { active, fill, rail, started } = scene;

  return (
    <section
      className={`ab__ch ab__how hw${pinned ? " is-pinned" : ""}${started ? " is-started" : ""}`}
      aria-labelledby={titleId}
      style={{ "--n": n, "--rail": rail } as CSSProperties}
    >
      {label}
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>

      <div className="hw__track" ref={track}>
        <div className="hw__grid" ref={pin}>
          {/* The stage: beside the principles on wider screens. */}
          <div className="hw__stage" aria-hidden="true">
            <div className="hw__count">
              <PixelNumber value={active + 1} className="pxn--stage" />
              <span className="hw__of">/ {pad(n)}</span>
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
            <span className="hw__hint">
              <i />
              Scroll
            </span>
          </div>

          <ol className="hw__list" ref={list}>
            {principles.map((p, i) => (
              <li key={p.line} className={`hw__item${i === active ? " is-on" : ""}${i < active ? " is-past" : ""}`}>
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
      </div>
    </section>
  );
}
