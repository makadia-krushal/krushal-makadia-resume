"use client";

import { useEffect, useRef } from "react";

/*
 * Homepage loading screen: "Welcome!" built from square pixels, then the whole
 * screen breaks into a grid of tiles that clear away to reveal the page.
 *
 * Whether it plays is decided before first paint by INTRO_SCRIPT (in the root
 * layout), which adds `is-loading` to <html> on a first visit or a refresh of
 * the homepage, but not when arriving from another page of the site or through
 * back/forward. While `is-loading` is set, CSS shows the solid overlay (so
 * there is no flash of the page), locks scrolling, and holds every CSS
 * animation on the page at its first frame. Removing the class at the end lets
 * the homepage's own entrance play; JS-driven entrances wait for `afterIntro`.
 *
 * Everything is drawn on one canvas (a few thousand rectangles a frame at most),
 * so there are no DOM nodes per pixel and no animation library.
 */

const BG = "#1c1b1a";
const TEXT = "#f3f3e9";
const RED = "#e33529";
const WORD = "Welcome!";
const LEAD = "Welcome"; // everything before the "!", which is drawn in red

// Timeline in ms, from the first frame.
const FORM_AT = 120; // first text pixel starts
const FORM_SPREAD = 480; // last text pixel starts this much later
const FORM_DUR = 560; // each text pixel's flight
const OUT_AT = 1450; // text starts dissolving (holds ~300ms once formed)
const OUT_SPREAD = 300;
const OUT_DUR = 440;
const TILES_AT = 1820; // screen starts breaking apart
const SPREAD = 620; // last tile starts this much later (same wave as the menu)
const TILE = 400; // each tile's exit
const END = TILES_AT + SPREAD + TILE + 40;

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 4);
const EASE_IN = (t: number) => t * t * t;
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

type Px = { x: number; y: number; d: number; ox: number; oy: number; d2: number; vx: number; vy: number; red: boolean; bang: boolean };
type Tile = { x: number; y: number; d: number; red: boolean };

function finish(el: HTMLElement | null) {
  const root = document.documentElement;
  if (el) el.style.display = "none";
  document.querySelectorAll("[data-intro-inert]").forEach((n) => {
    n.removeAttribute("inert");
    n.removeAttribute("data-intro-inert");
  });
  root.classList.remove("is-revealing");
  if (root.classList.contains("is-loading")) {
    root.classList.remove("is-loading");
    window.dispatchEvent(new Event("intro:done"));
  }
}

export function Intro() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const alive = useRef(false);

  useEffect(() => {
    alive.current = true;
    const root = document.documentElement;
    const el = wrap.current;
    const cv = canvas.current;
    if (!root.classList.contains("is-loading") || !el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return finish(el);

    // Keep keyboard focus and clicks off the page underneath.
    Array.from(document.body.children).forEach((n) => {
      if (n !== el && !n.contains(el) && !n.hasAttribute("inert") && n.tagName !== "SCRIPT") {
        n.setAttribute("inert", "");
        n.setAttribute("data-intro-inert", "");
      }
    });
    const block = (e: Event) => e.preventDefault();
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer = 0;
    let dead = false;

    // The display face, as the page sets it (Impact, else Anton).
    const probe = document.createElement("span");
    probe.style.fontFamily = "var(--display)";
    el.appendChild(probe);
    const family = getComputedStyle(probe).fontFamily;
    probe.remove();

    let W = 0;
    let H = 0;
    let cell = 4;
    let px: Px[] = [];
    let tiles: Tile[] = [];
    let tileSize = 56;
    let dpr = 1;

    // Every rectangle is snapped to whole device pixels, so neighbouring tiles and
    // pixels meet exactly (no hairline seams, also at 125% or 150% zoom).
    const rect = (x: number, y: number, w: number, h: number) => {
      const x0 = Math.round(x * dpr);
      const y0 = Math.round(y * dpr);
      const x1 = Math.round((x + w) * dpr);
      const y1 = Math.round((y + h) * dpr);
      if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    };

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);

      // Size the word to the screen, then pick a pixel size from it.
      ctx.font = `400 100px ${family}`;
      const w100 = ctx.measureText(WORD).width || 400;
      const target = Math.min(W * (W < 700 ? 0.8 : 0.6), 1100, (H * 0.34 * w100) / 100);
      const size = (100 * target) / w100;
      // Fine pixels: the word reads as type at rest, and as pixels only in motion.
      cell = Math.max(2, Math.round(size / 40));

      // Draw the word small (one canvas pixel per cell) and read which cells it covers.
      const cols = Math.ceil(target / cell) + 4;
      const rows = Math.ceil((size * 1.3) / cell) + 4;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `400 ${size / cell}px ${family}`;
      o.textBaseline = "middle";
      o.textAlign = "center";
      o.fillStyle = "#000";
      o.fillText(WORD, cols / 2, rows / 2);
      const data = o.getImageData(0, 0, cols, rows).data;
      const on = (x: number, y: number) => data[(y * cols + x) * 4 + 3] > 112;

      // Where the "!" begins: the end of "Welcome", nudged to the nearest empty
      // column so no pixel of the "e" or the "!" lands on the wrong side.
      const fullW = o.measureText(WORD).width;
      const edge = Math.round(cols / 2 - fullW / 2 + o.measureText(LEAD).width);
      const empty = (x: number) => {
        for (let y = 0; y < rows; y++) if (on(x, y)) return false;
        return true;
      };
      let bangFrom = edge;
      for (let i = 0; i <= 3; i++) {
        if (edge - i >= 0 && empty(edge - i)) { bangFrom = edge - i; break; }
        if (edge + i < cols && empty(edge + i)) { bangFrom = edge + i; break; }
      }

      const lit: [number, number][] = [];
      let x0 = cols;
      let x1 = 0;
      let y0 = rows;
      let y1 = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++)
          if (on(x, y)) {
            lit.push([x, y]);
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
          }

      // Centre the pixels themselves (not the font box) in the viewport, on whole pixels.
      const left = Math.round((W - (x1 - x0 + 1) * cell) / 2);
      const top = Math.round((H - (y1 - y0 + 1) * cell) / 2);
      const span = Math.max(1, x1 - x0);
      px = lit.map(([x, y]) => {
        const nx = (x - x0) / span;
        const a = Math.random() * Math.PI * 2;
        const r = cell * (2 + Math.random() * 6);
        return {
          x: left + (x - x0) * cell,
          y: top + (y - y0) * cell,
          // Gathers left to right, loosely, so it reads as the word being written.
          d: FORM_AT + (0.62 * nx + 0.38 * Math.random()) * FORM_SPREAD,
          ox: Math.cos(a) * r,
          oy: Math.sin(a) * r,
          d2: OUT_AT + (0.55 * nx + 0.45 * Math.random()) * OUT_SPREAD,
          vx: (Math.random() - 0.5) * cell * 5,
          vy: -cell * (2 + Math.random() * 6),
          red: Math.random() > 0.92,
          bang: x > bangFrom,
        };
      });

      // The tile grid matches the menu: ~22 across, 40 to 72px, a wave out from
      // the centre whose jitter grows with distance.
      tileSize = Math.round(Math.min(72, Math.max(40, W / 22)));
      const tc = Math.ceil(W / tileSize);
      const tr = Math.ceil(H / tileSize);
      // Centre the grid so partial tiles fall evenly at both edges.
      const gx = Math.floor((W - tc * tileSize) / 2);
      const gy = Math.floor((H - tr * tileSize) / 2);
      const cx0 = W / 2;
      const cy0 = H / 2;
      const far = Math.hypot(W / 2, H / 2);
      tiles = [];
      const redAt = new Set<number>();
      for (let y = 0; y < tr; y++)
        for (let x = 0; x < tc; x++) {
          const cx = gx + (x + 0.5) * tileSize;
          const cy = gy + (y + 0.5) * tileSize;
          const t = Math.hypot(cx - cx0, cy - cy0) / far;
          const r = Math.random();
          // A few red accents, never two side by side.
          const red = r > 0.95 && !redAt.has((y - 1) * tc + x) && !(x > 0 && redAt.has(y * tc + x - 1));
          if (red) redAt.add(y * tc + x);
          tiles.push({
            x: gx + x * tileSize,
            y: gy + y * tileSize,
            d: TILES_AT + Math.min(SPREAD, t * SPREAD * 0.9 + r * t * SPREAD * 0.1),
            red,
          });
        }
    };

    const drawWord = (now: number) => {
      for (const p of px) {
        if (now < p.d) continue;
        // The "!" is red from its first pixel to its last.
        ctx.fillStyle = p.bang ? RED : TEXT;
        let x = p.x;
        let y = p.y;
        let s = cell;
        if (now < p.d + FORM_DUR) {
          const k = EASE_OUT((now - p.d) / FORM_DUR);
          x += p.ox * (1 - k);
          y += p.oy * (1 - k);
          s = cell * (0.25 + 0.75 * k);
          ctx.globalAlpha = Math.min(1, k * 1.6);
        } else if (now >= p.d2) {
          const k = clamp01((now - p.d2) / OUT_DUR);
          if (k >= 1) continue;
          const e = EASE_IN(k);
          x += p.vx * e;
          y += p.vy * e;
          s = cell * (1 - e);
          ctx.globalAlpha = 1 - e * e;
          if (p.red && k < 0.6) ctx.fillStyle = RED;
        } else {
          ctx.globalAlpha = 1;
        }
        const h = (cell - s) / 2;
        rect(x + h, y + h, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const drawTiles = (now: number) => {
      for (const t of tiles) {
        if (now < t.d) {
          ctx.fillStyle = BG;
          rect(t.x, t.y, tileSize, tileSize);
          continue;
        }
        const k = (now - t.d) / TILE;
        if (k >= 1) continue;
        // Each tile shrinks to its centre; a few flash red as they go, like the menu.
        // Fast at first (so a tile never sits as a hairline outline), then settling.
        const s = tileSize * Math.pow(1 - k, 1.6);
        const h = (tileSize - s) / 2;
        ctx.fillStyle = t.red && k < 0.5 ? RED : BG;
        rect(t.x + h, t.y + h, s, s);
      }
    };

    let start = -1;
    const frame = (time: number) => {
      if (dead) return;
      if (start < 0) start = time;
      const now = time - start;
      ctx.clearRect(0, 0, cv.width, cv.height);
      drawTiles(now);
      drawWord(now);
      // The scrollbar gutter (outside the canvas) clears with the edge tiles.
      if (now >= TILES_AT + SPREAD * 0.75) root.classList.add("is-revealing");
      if (now >= END) {
        stop();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    // Stops the animation without clearing the screen (used on unmount).
    const cancel = () => {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("resize", layout);
    };
    const stop = () => {
      cancel();
      finish(el);
    };
    // In development React mounts effects twice; the second mount restarts the
    // animation. Only a real unmount (no remount right after) clears the screen.
    const unmount = () => {
      cancel();
      alive.current = false;
      window.setTimeout(() => {
        if (!alive.current) finish(el);
      }, 0);
    };

    // Reduced motion: the word, still, then a short fade.
    if (reduced) {
      el.classList.add("is-still");
      timer = window.setTimeout(() => {
        el.classList.add("is-gone");
        timer = window.setTimeout(stop, 320);
      }, 1100);
      return unmount;
    }

    // Wait for the display face (Impact is usually installed; Anton is preloaded),
    // but never more than half a second.
    const fontReady = Promise.race([
      document.fonts?.load(`400 100px ${family}`, WORD).catch(() => undefined),
      new Promise((r) => setTimeout(r, 500)),
    ]);
    fontReady.then(() => {
      if (dead) return;
      layout();
      // From here the canvas paints the black; the overlay's own fill steps back.
      el.classList.add("is-drawing");
      window.addEventListener("resize", layout);
      raf = requestAnimationFrame(frame);
    });

    return unmount;
  }, []);

  return (
    <div ref={wrap} className="intro" aria-hidden="true">
      <canvas ref={canvas} className="intro__cv" />
      {/* Static word for reduced motion; one inner span keeps it a single grid item. */}
      <p className="intro__word">
        <span>
          {LEAD}
          <span className="intro__bang">{WORD.slice(LEAD.length)}</span>
        </span>
      </p>
    </div>
  );
}
