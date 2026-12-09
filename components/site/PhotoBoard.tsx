"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { BoardNote, BoardPhoto, BoardSpot, BoardSticker } from "@/content/about";

/*
 * The "off the clock" photo board on the About page.
 *
 * Photos, notes and stickers are pinned to an ink board with tape, each at its
 * own spot and tilt (positions live in content/about.ts: one set for the wide
 * board (600px and up), one for the tall board on phones; CSS picks the set, so the server and
 * the browser always agree).
 *
 * Motion:
 *  - Reveal: when the board scrolls into view it rises in, then the pieces are
 *    pinned one after another: each drops a few pixels onto the board in
 *    stepped frames, like the rest of the site's pixel motion.
 *  - Hover (mouse only): a piece lifts and gives a small two-step wiggle.
 *  - Drag: with a mouse, grab anywhere on a piece; on touch, grab its tape (so
 *    the page still scrolls). The piece comes to the front and lifts while it
 *    moves. With a keyboard, focus a piece's tape and use the arrow keys
 *    (Shift for bigger steps). [REFRESH] sends everything back.
 *  - Reduced motion: no drop-in, no wiggle; dragging still works.
 *
 * Photos: a piece with `src` shows that photo, cropped to its frame (`ratio`);
 * without one it draws a pixel-art placeholder (PixelScene) marked "your
 * photo here". Swapping in a real photo changes nothing else.
 */

type Kind = "photo" | "note" | "sticker";
type Offset = { dx: number; dy: number };

const spotVars = (at: BoardSpot, tall: BoardSpot, order: number, tallOrder: number) =>
  ({
    "--x": at.x,
    "--y": at.y,
    "--w": at.w,
    "--r": `${at.r}deg`,
    "--tx": tall.x,
    "--ty": tall.y,
    "--tw": tall.w,
    "--tr": `${tall.r}deg`,
    "--o": order,
    "--to": tallOrder,
  }) as CSSProperties;

export function PhotoBoard({
  photos,
  notes,
  stickers,
  hint,
  reset,
}: {
  photos: BoardPhoto[];
  notes: BoardNote[];
  stickers: BoardSticker[];
  hint: string;
  reset: string;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [offsets, setOffsets] = useState<Record<string, Offset>>({});
  const [stack, setStack] = useState<Record<string, number>>({});
  const [moving, setMoving] = useState<string | null>(null);
  const top = useRef(100);
  // Where the drag began, and how far the piece’s centre may travel each way (px) so it stays on the board.
  const drag = useRef<{ id: string; x: number; y: number; start: Offset; w: number; h: number; lim: [number, number, number, number] } | null>(null);

  // Reveal once, when about a third of the board is on screen.
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The wide and tall boards place pieces differently, so moved pieces go
  // home when the layout switches.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 600px)");
    const back = () => setOffsets({});
    mq.addEventListener("change", back);
    return () => mq.removeEventListener("change", back);
  }, []);

  const raise = useCallback((id: string) => {
    top.current += 1;
    setStack((s) => ({ ...s, [id]: top.current }));
  }, []);

  const begin = (id: string) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const handle = (e.target as HTMLElement).closest(".pb__tape");
    // On touch, only the tape grabs, so the page still scrolls.
    if (e.pointerType !== "mouse" && !handle) return;
    const board = boardRef.current?.getBoundingClientRect();
    if (!board) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2 - board.left;
    const cy = r.top + r.height / 2 - board.top;
    drag.current = {
      id,
      x: e.clientX,
      y: e.clientY,
      start: offsets[id] ?? { dx: 0, dy: 0 },
      w: board.width,
      h: board.height,
      lim: [-cx + 12, board.width - cx - 12, -cy + 12, board.height - cy - 12],
    };
    raise(id);
    setMoving(id);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const mx = Math.min(d.lim[1], Math.max(d.lim[0], e.clientX - d.x));
    const my = Math.min(d.lim[3], Math.max(d.lim[2], e.clientY - d.y));
    const dx = d.start.dx + (mx / d.w) * 100;
    const dy = d.start.dy + (my / d.h) * 100;
    setOffsets((o) => ({ ...o, [d.id]: { dx, dy } }));
  };
  const end = (e: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    drag.current = null;
    setMoving(null);
  };
  const nudge = (id: string) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 5 : 1;
    const dir: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const d = dir[e.key];
    if (!d) return;
    e.preventDefault();
    raise(id);
    setOffsets((o) => {
      const cur = o[id] ?? { dx: 0, dy: 0 };
      return { ...o, [id]: { dx: cur.dx + d[0] * step, dy: cur.dy + d[1] * step } };
    });
  };

  const tidy = () => {
    setOffsets({});
    setStack({});
  };

  // Shared props for every piece.
  const piece = (id: string, kind: Kind, at: BoardSpot, tall: BoardSpot, order: number, tallOrder: number) => {
    const o = offsets[id];
    const style = spotVars(at, tall, order, tallOrder);
    if (o) Object.assign(style, { "--dx": o.dx, "--dy": o.dy });
    if (stack[id]) Object.assign(style, { zIndex: stack[id] });
    return {
      className: `pb__piece pb__piece--${kind}${moving === id ? " is-moving" : ""}`,
      style,
      onPointerDown: begin(id),
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
    };
  };

  // Pinning order: photos first, top row to bottom row, then notes, then stickers.
  const tallOrder = (y: number, list: { tall: BoardSpot }[]) => list.filter((p) => p.tall.y < y).length;
  const all = [...photos, ...notes, ...stickers];
  const moved = Object.keys(offsets).length > 0;

  return (
    <div className="pb">
      <p id="pb-help" className="sr-only">
        Each photo and note can be moved: focus its tape and use the arrow keys, holding Shift for bigger steps.
      </p>
      <div ref={boardRef} className={`pb__board${shown ? " is-in" : ""}${moving ? " is-busy" : ""}`}>
        <ul className="pb__surface" aria-label="Photos and notes">
          {photos.map((p, i) => (
            <li key={p.id} {...piece(p.id, "photo", p.at, p.tall, i, tallOrder(p.tall.y, all))}>
              <figure className="pb__paper" style={{ "--ratio": p.ratio } as CSSProperties}>
                <span className="pb__img">
                  {p.src ? (
                    <Image src={p.src} alt={p.alt ?? ""} fill sizes="(min-width: 600px) 24vw, 56vw" draggable={false} />
                  ) : (
                    <>
                      <PixelScene seed={p.scene} ratio={p.ratio} />
                      <span className="pb__soon">your photo here</span>
                    </>
                  )}
                </span>
                <figcaption className="pb__cap hand">{p.caption}</figcaption>
              </figure>
              <Tape tone={p.tape} label={`Move the photo: ${p.caption}`} onKeyDown={nudge(p.id)} />
            </li>
          ))}
          {notes.map((n, i) => (
            <li key={n.id} {...piece(n.id, "note", n.at, n.tall, photos.length + i, tallOrder(n.tall.y, all))}>
              <p className="pb__note hand">{n.text}</p>
              <Tape tone={i % 2 ? "red" : "cream"} label={`Move the note: ${n.text}`} onKeyDown={nudge(n.id)} />
            </li>
          ))}
          {stickers.map((s, i) => (
            <li
              key={s.id}
              {...piece(s.id, "sticker", s.at, s.tall, photos.length + notes.length + i, tallOrder(s.tall.y, all))}
              aria-hidden="true"
            >
              <Sticker kind={s.kind} text={s.text} />
            </li>
          ))}
        </ul>
        <button type="button" className={`pb__reset${moved ? " is-on" : ""}`} onClick={tidy} aria-label="Put everything back">
          {reset}
        </button>
      </div>
      <p className="pb__hint" aria-hidden="true">
        <span className="pb__hint-i" />
        {hint}
      </p>
    </div>
  );
}

/** A strip of tape across the top of a piece; also its drag and keyboard handle. */
function Tape({ tone, label, onKeyDown }: { tone: "red" | "cream"; label: string; onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void }) {
  return (
    <button type="button" className={`pb__tape pb__tape--${tone}`} aria-label={label} aria-describedby="pb-help" onKeyDown={onKeyDown}>
      <span />
    </button>
  );
}

/* ── Stickers, drawn on the same 8 × 8 pixel grid as the site's icons ───────── */
const GLYPHS = {
  heart: [".##.##..", "#######.", "#######.", "#######.", ".#####..", "..###...", "...#....", "........"],
  star: ["...#....", "...#....", "#######.", ".#####..", "..###...", ".##.##..", ".#...#..", "........"],
};
const glyphPath = (rows: string[]) =>
  rows.flatMap((row, y) => [...row].map((c, x) => (c === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("");

function Sticker({ kind, text }: { kind: BoardSticker["kind"]; text?: string }) {
  if (kind === "stamp") {
    return (
      <span className="pb__stamp">
        <span>{text}</span>
      </span>
    );
  }
  return (
    <svg className={`pb__glyph pb__glyph--${kind}`} viewBox="-1 -1 9 9" shapeRendering="crispEdges">
      {/* A white die-cut edge, then the glyph. */}
      <path d={glyphPath(GLYPHS[kind])} fill="none" stroke="var(--spring)" strokeWidth="1.6" strokeLinejoin="miter" />
      <path d={glyphPath(GLYPHS[kind])} fill="currentColor" />
    </svg>
  );
}

/* ── Placeholder: a small pixel landscape, different for every frame ───────── */
type Palette = { sky: string[]; far: string; near: string; ground: string; sun: string; sea?: boolean; stars?: boolean };
const PALETTES: Palette[] = [
  { sky: ["#F2C9A0", "#ECB28C", "#E39A76"], far: "#B9705A", near: "#7A4239", ground: "#3B2A27", sun: "#FFF1D6" },
  { sky: ["#D7E4E5", "#C3D7DA", "#AFC9CF"], far: "#7FA3AE", near: "#628B97", ground: "#E6D8BB", sun: "#FFF6E0", sea: true },
  { sky: ["#E2E6E4", "#CDD6D7", "#B8C6C9"], far: "#8E9DA3", near: "#5F6E73", ground: "#3F4B47", sun: "#F7F3E8" },
  { sky: ["#F6E5C8", "#F1D6AE", "#EAC795"], far: "#D9A46E", near: "#C38653", ground: "#A6673C", sun: "#E33529" },
  { sky: ["#30333F", "#2A2C38", "#232530"], far: "#3D4050", near: "#2C2E3A", ground: "#1B1C23", sun: "#F3F3E9", stars: true },
  { sky: ["#E5E9DA", "#D5DDC6", "#C3D0B2"], far: "#93A682", near: "#617957", ground: "#3E513A", sun: "#F8F4E6" },
  { sky: ["#F6D6C5", "#F0B097", "#E68166"], far: "#C65A45", near: "#82342B", ground: "#3B1D19", sun: "#FBEBD8", sea: true },
  { sky: ["#EFEBDF", "#E6E1D2", "#DCD5C3"], far: "#BDB3A0", near: "#8E8371", ground: "#5A5145", sun: "#E33529" },
];

/** Small seeded random numbers, so the server and the browser draw the same scene. */
function rng(seed: number) {
  let a = seed * 9301 + 49297;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function PixelScene({ seed, ratio }: { seed: number; ratio: string }) {
  const [rw, rh] = ratio.split("/").map(Number);
  const W = 32;
  const H = Math.max(12, Math.round((W * rh) / rw));
  const p = PALETTES[(seed - 1 + PALETTES.length) % PALETTES.length];
  const rand = rng(seed);
  const rects: { x: number; y: number; w: number; h: number; c: string }[] = [];

  // Sky in three bands.
  const horizon = Math.round(H * (p.sea ? 0.58 : 0.62));
  const band = Math.ceil(horizon / 3);
  p.sky.forEach((c, i) => rects.push({ x: 0, y: i * band, w: W, h: band + 1, c }));
  if (p.stars) {
    for (let i = 0; i < 10; i++) rects.push({ x: Math.floor(rand() * W), y: Math.floor(rand() * horizon * 0.7), w: 1, h: 1, c: "#F3F3E9" });
  }
  // Sun (or moon): a 3 × 3 block with its corners cut.
  const sx = 4 + Math.floor(rand() * (W - 10));
  const sy = 2 + Math.floor(rand() * Math.max(1, horizon * 0.35));
  rects.push({ x: sx + 1, y: sy, w: 2, h: 4, c: p.sun }, { x: sx, y: sy + 1, w: 4, h: 2, c: p.sun });

  if (p.sea) {
    // A flat sea with a few glints, then a strip of shore.
    rects.push({ x: 0, y: horizon, w: W, h: H - horizon, c: p.far });
    rects.push({ x: 0, y: horizon + 2, w: W, h: H - horizon, c: p.near });
    for (let i = 0; i < 6; i++) rects.push({ x: Math.floor(rand() * (W - 3)), y: horizon + 1 + Math.floor(rand() * 4), w: 2, h: 1, c: p.sky[0] });
    const shore = H - Math.max(3, Math.round(H * 0.16));
    let y = shore;
    for (let x = 0; x < W; x++) {
      y = Math.min(H - 2, Math.max(shore - 2, y + Math.round(rand() * 2 - 1)));
      rects.push({ x, y, w: 1, h: H - y, c: p.ground });
    }
  } else {
    // Two ridges (a random walk each), then the ground.
    const ridge = (base: number, amp: number, c: string) => {
      let y = base - Math.floor(rand() * amp);
      for (let x = 0; x < W; x++) {
        y = Math.min(base + 1, Math.max(base - amp, y + Math.round(rand() * 2 - 1) * (rand() > 0.4 ? 1 : 0)));
        rects.push({ x, y, w: 1, h: H - y, c });
      }
    };
    ridge(horizon - 1, Math.round(H * 0.28), p.far);
    ridge(horizon + 2, Math.round(H * 0.16), p.near);
    rects.push({ x: 0, y: H - Math.max(2, Math.round(H * 0.14)), w: W, h: H, c: p.ground });
  }

  return (
    <svg className="pb__scene" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
      ))}
    </svg>
  );
}
