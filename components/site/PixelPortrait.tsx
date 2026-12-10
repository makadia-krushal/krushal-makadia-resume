"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./introScript";

/**
 * The hero portrait, built from pixels. It is a grid of 12 x 18 square cells. The
 * sketch is the picture; any cell the pointer is near flips to the finished
 * illustration, so the pointer carries a ragged, square-edged patch of colour with
 * it. Cells fade back slowly once the pointer has moved on, which leaves a short
 * dissolving trail. On load a diagonal wave of cells flips once, as a hint.
 *
 * The sketch is also in the page as a plain <img>, so the picture is there before
 * (and without) the script. Visitors who prefer reduced motion keep just that.
 */
const COLS = 12;
const ROWS = 18;

export function PixelPortrait({
  sketch,
  final,
  alt,
  width,
  height,
  className,
}: {
  sketch: string;
  final: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = wrap.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const a = new Image();
    const b = new Image();
    a.src = sketch;
    b.src = final;

    const lit = new Float32Array(COLS * ROWS);
    // a fixed random threshold per cell gives the patch its ragged, pixel edge
    const edge = Float32Array.from({ length: COLS * ROWS }, () => 0.62 + Math.random() * 0.5);
    const RADIUS = 2.5; // in cells
    let W = 0;
    let H = 0;
    let px = -99;
    let py = -99;
    let inside = false;
    let introStart = -1;
    const INTRO = 2.4; // seconds
    let raf = 0;
    let last = 0;
    let ready = false;

    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      cv.width = W;
      cv.height = H;
    };

    const paint = () => {
      ctx.globalAlpha = 1;
      ctx.drawImage(a, 0, 0, W, H);
      const cw = W / COLS;
      const ch = H / ROWS;
      const sw = b.naturalWidth / COLS;
      const sh = b.naturalHeight / ROWS;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const v = lit[r * COLS + c];
          if (v < 0.02) continue;
          ctx.globalAlpha = v;
          const x0 = Math.floor(c * cw);
          const y0 = Math.floor(r * ch);
          const x1 = Math.floor((c + 1) * cw);
          const y1 = Math.floor((r + 1) * ch);
          ctx.drawImage(b, c * sw, r * sh, sw, sh, x0, y0, x1 - x0, y1 - y0);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const wave = introStart >= 0 ? ((now - introStart) / 1000 / INTRO) * 1.5 - 0.25 : -9;
      let busy = introStart >= 0 && wave < 1.3;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          const d = Math.hypot(c + 0.5 - px, r + 0.5 - py);
          const near = inside && d < RADIUS * edge[i];
          const diag = (c / COLS + r / ROWS) / 2;
          const swept = Math.abs(diag - wave) < 0.07 * edge[i] * 1.6;
          if (near || swept) lit[i] = Math.min(1, lit[i] + dt * 16);
          else lit[i] = Math.max(0, lit[i] - dt * 1.5);
          if (lit[i] > 0.005) busy = true;
        }
      }
      paint();
      raf = busy || inside ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf && ready) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * COLS;
      py = ((e.clientY - r.top) / r.height) * ROWS;
      inside = true;
      wake();
    };
    const leave = () => {
      inside = false;
      wake();
    };

    let release = () => {};
    let loaded = 0;
    const onLoad = () => {
      if (++loaded < 2) return;
      ready = true;
      size();
      paint();
      cv.style.opacity = "1";
      // the intro wave starts after the portrait has finished appearing
      // (held until the homepage loading screen has cleared)
      release = afterIntro(() => {
        window.setTimeout(() => {
          introStart = performance.now();
          wake();
        }, 1700);
      });
    };
    a.onload = onLoad;
    b.onload = onLoad;

    const onResize = () => {
      size();
      if (ready) paint();
    };
    window.addEventListener("resize", onResize);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerup", leave);
    return () => {
      release();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerup", leave);
    };
  }, [sketch, final]);

  return (
    <div ref={wrap} className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {/* The portrait is the largest thing on the first screen: fetch it first. */}
      <link rel="preload" as="image" href={sketch} type="image/webp" fetchPriority="high" />
      <img src={sketch} alt={alt} width={width} height={height} fetchPriority="high" decoding="async" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
