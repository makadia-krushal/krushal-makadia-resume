"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/*
 * Footer sign-off: "Handmade with ♥ and 🧠 and 🤖", with the three marks drawn
 * as tiny pixel glyphs in the site palette.
 *
 * Each glyph is a grid of 1-unit squares (drawn at --p px each, see globals.css
 * "Footer sign-off"). When the line scrolls in (ScrollFX adds .in to
 * [data-reveal]) the squares pop in one by one, glyph after glyph. After that
 * each one idles quietly: the heart beats, the brain sparks, the robot's
 * antenna blinks and its eyes blink. Hover (or a tap on touch) wakes a glyph
 * up and shows a small label saying what it stands for.
 *
 * Legend for the rows: X body colour, C cream highlight, S spark (body colour
 * that flashes red), R red light, E eye (cream), space = empty.
 */

type Kind = "heart" | "brain" | "robot";

const GLYPHS: { kind: Kind; label: string; rows: string[] }[] = [
  {
    kind: "heart",
    label: "love",
    rows: [
      " XX XX ",
      "XCXXXXX",
      "XXXXXXX",
      " XXXXX ",
      "  XXX  ",
      "   X   ",
    ],
  },
  {
    kind: "brain",
    label: "thinking",
    rows: [
      // Seen from above: two hemispheres, a few folds, three spark points.
      " XXX XXX ",
      "XXSX XX X",
      "X XX XXXX",
      "XXXX XSXX",
      "XX X XX X",
      " XSX XXX ",
    ],
  },
  {
    kind: "robot",
    label: "a little AI",
    rows: [
      "   R   ",
      "   X   ",
      " XXXXX ",
      "XXEXEXX",
      " XXXXX ",
      " X X X ",
      " XXXXX ",
    ],
  },
];

const CLASS: Record<string, string> = { X: "x", C: "c", S: "s", R: "r", E: "e" };

function Glyph({ kind, label, rows, at }: { kind: Kind; label: string; rows: string[]; at: number }) {
  const [poke, setPoke] = useState(false);
  const timer = useRef(0);
  const w = rows[0].length;
  const h = rows.length;

  // Squares in reading order; sparks get their own index so they flash in turn.
  let i = 0;
  let spark = 0;
  const px: ReactNode[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const cls = CLASS[ch];
      if (!cls) return;
      const style = { "--i": i++, ...(ch === "S" ? { "--k": spark++ } : {}) } as CSSProperties;
      px.push(<rect key={`${x}-${y}`} className={cls} x={x} y={y} width={1} height={1} style={style} />);
    }),
  );

  // Touch has no hover: a tap wakes the glyph for a moment instead.
  useEffect(() => () => clearTimeout(timer.current), []);
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    clearTimeout(timer.current);
    setPoke(true);
    timer.current = window.setTimeout(() => setPoke(false), 1600);
  };

  return (
    <span
      className={`so so--${kind}${poke ? " is-poke" : ""}`}
      data-label={label}
      style={{ "--at": `${at}s`, "--w": w, "--h": h } as CSSProperties}
      onPointerDown={onPointerDown}
    >
      <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges">
        {px}
      </svg>
    </span>
  );
}

/**
 * In the footer (the default) the line plays when it scrolls into view. In the
 * menu (`menu`) it is drawn for the black panel and plays each time the menu
 * opens: `active` adds the same "in" class ScrollFX would, and `delay` (s)
 * holds the pixels back until the menu links have risen in.
 */
export function Signoff({ menu = false, active = false, delay = 0 }: { menu?: boolean; active?: boolean; delay?: number }) {
  const cls = menu ? `signoff signoff--menu${active ? " in" : ""}` : "signoff";
  return (
    <p className={cls} {...(menu ? {} : { "data-reveal": true })}>
      <span className="sr-only">Handmade with love, thinking and a little AI.</span>
      <span className="signoff__line" aria-hidden="true">
        {/* Each word stays with its mark, so a narrow screen never leaves a
            mark alone on a line. */}
        <span className="signoff__pair">
          Handmade with
          <Glyph {...GLYPHS[0]} at={delay + 0.25} />
        </span>
        <span className="signoff__pair">
          and
          <Glyph {...GLYPHS[1]} at={delay + 0.6} />
        </span>
        <span className="signoff__pair">
          and
          <Glyph {...GLYPHS[2]} at={delay + 0.95} />
        </span>
      </span>
    </p>
  );
}
