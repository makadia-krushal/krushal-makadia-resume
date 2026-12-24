"use client";

import { useEffect } from "react";
import { ButtonCursor } from "./ButtonCursor";

/*
 * A pixel cursor and a short trail of square pixels.
 *
 * The cursor itself is a real CSS cursor (one small solid square, larger over
 * links and buttons), so it never lags and keeps the normal behaviour of the
 * system pointer. The trail is drawn on one fixed canvas that never takes pointer
 * events. Particles are only made while the mouse is moving, drift outward in
 * slightly different directions, and shrink and fade away; the animation loop
 * stops by itself when none are left. Nothing runs on touch screens, and visitors
 * who prefer reduced motion get the cursor but no trail.
 */

const INK = "#1c1b1a";
const RED = "#e33529";
const DEEP = "#e33529";

/**
 * The cursor is one solid square pixel: a red square with a hard ink edge, so it
 * stays visible on red text and on the cream page alike. Over links and buttons it
 * grows. The hotspot is the middle of the square.
 */
function squareCursor(size: number, edge: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${INK}"/><rect x="${edge}" y="${edge}" width="${size - edge * 2}" height="${size - edge * 2}" fill="${RED}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

type Particle = { x: number; y: number; vx: number; vy: number; size: number; life: number; age: number; color: string };

export function PixelCursor() {
  useEffect(() => {
    // Mouse and trackpad only. Touch screens keep their normal behaviour.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    root.style.setProperty("--px-arrow", `url("${squareCursor(10, 2)}") 5 5`);
    root.style.setProperty("--px-hand", `url("${squareCursor(16, 3)}") 8 8`);
    root.classList.add("px-cursor");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        root.classList.remove("px-cursor");
      };
    }

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COLORS = [RED, RED, RED, INK, DEEP];
    const SIZES = [2, 4, 4, 6];
    const MAX = 140;
    let particles: Particle[] = [];
    let raf = 0;
    let last = 0;
    let lx = -1;
    let ly = -1;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      particles = particles.filter((p) => {
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) return false;
        const drag = Math.max(0, 1 - 2.4 * dt);
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        // fade and shrink together, easing out
        const e = t * t;
        const size = Math.max(2, Math.round((p.size * (1 - 0.7 * e)) / 2) * 2);
        ctx.globalAlpha = 1 - e;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round((p.x - size / 2) / 2) * 2, Math.round((p.y - size / 2) / 2) * 2, size, size);
        return true;
      });
      ctx.globalAlpha = 1;
      raf = particles.length ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX;
      const y = e.clientY;
      if (lx < 0) {
        lx = x;
        ly = y;
        return;
      }
      const dx = x - lx;
      const dy = y - ly;
      const dist = Math.hypot(dx, dy);
      if (dist < 5) return; // standing still, or barely moving: make nothing
      const behind = Math.atan2(dy, dx) + Math.PI;
      const n = Math.min(4, 1 + Math.floor(dist / 14));
      for (let i = 0; i < n && particles.length < MAX; i++) {
        const t = (i + Math.random()) / n;
        // mostly spread out behind the movement, some in any direction
        const a = Math.random() < 0.28 ? Math.random() * Math.PI * 2 : behind + (Math.random() - 0.5) * 2.1;
        const speed = 22 + Math.random() * 56;
        particles.push({
          x: lx + dx * t,
          y: ly + dy * t,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          size: SIZES[Math.floor(Math.random() * SIZES.length)],
          life: 0.45 + Math.random() * 0.45,
          age: 0,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
      lx = x;
      ly = y;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      lx = -1;
      ly = -1;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.remove();
      root.classList.remove("px-cursor");
    };
  }, []);

  return <ButtonCursor />;
}
