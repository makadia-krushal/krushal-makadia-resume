"use client";

import { useEffect } from "react";

/*
 * Pixel page transitions, in the menu's own language.
 *
 * Leaving: a click on a link to another page of this site grows ink tiles out
 * of the click point (each starts as a small red pixel, like the menu's), and
 * the browser navigates once the screen is covered.
 *
 * Arriving: the next page starts covered (PAGE_TRANSITION_SCRIPT adds
 * .px-arrive to <html> before first paint), then the tiles shrink back to
 * pixels and vanish, nearest the top-left first.
 *
 * It is plain DOM, not React state: the overlay is created only while it
 * plays. Skipped entirely for reduced motion, for new-tab / modified clicks,
 * downloads, the PDF, other sites, mailto links and same-page anchors.
 */

const KEY = "px-nav";
const SPREAD = 300; // ms between the first and the last tile starting
const TILE = 300; // ms each tile takes to grow or shrink

/** Runs before first paint (inline in the root layout): keeps an arriving page covered. */
export const PAGE_TRANSITION_SCRIPT = `(function(){try{
if(sessionStorage.getItem("${KEY}")!=="1")return;
sessionStorage.removeItem("${KEY}");
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
document.documentElement.classList.add("px-arrive");
setTimeout(function(){document.documentElement.classList.remove("px-arrive")},4000);
}catch(e){}})();`;

const jitter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** A full-screen layer of tiles; each tile's delay grows with its distance from (ox, oy). */
function buildLayer(ox: number, oy: number, mode: "in" | "out") {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const size = Math.round(Math.min(72, Math.max(40, w / 22)));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) || 1;
  const layer = document.createElement("div");
  layer.className = `pxt pxt--${mode}`;
  layer.setAttribute("aria-hidden", "true");
  layer.style.setProperty("--s", `${size}px`);
  layer.style.setProperty("--tile", `${TILE}ms`);
  const frag = document.createDocumentFragment();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = jitter(x, y);
      const t = Math.hypot((x + 0.5) * size - ox, (y + 0.5) * size - oy) / far;
      const d = Math.round(Math.min(SPREAD, t * SPREAD * 0.85 + r * SPREAD * 0.15));
      const i = document.createElement("i");
      if (r > 0.9) i.className = "red";
      i.style.cssText = `--x:${x};--y:${y};--d:${d}ms`;
      frag.appendChild(i);
    }
  }
  layer.appendChild(frag);
  return layer;
}

/** Should this click leave the page with a transition? Returns the URL if so. */
function target(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.target === "_blank" || a.hasAttribute("download")) return null;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return null;
  }
  if (url.origin !== location.origin) return null;
  if (/\.(pdf|png|jpe?g|webp|zip)$/i.test(url.pathname)) return null;
  // Same page (an anchor on it, or the page itself): let the browser scroll.
  if (url.pathname === location.pathname && url.search === location.search) return null;
  return url;
}

export function PageTransition() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let leaving = false;
    let timers: number[] = [];

    // ── Arriving: uncover ──
    if (root.classList.contains("px-arrive")) {
      const layer = buildLayer(0, 0, "out");
      document.body.appendChild(layer);
      // The layer is in place (fully grown), so the cover can go.
      root.classList.remove("px-arrive");
      requestAnimationFrame(() => layer.classList.add("is-go"));
      // Not tied to the effect's cleanup: in development React runs effects
      // twice, and a cancelled timer would leave the spent layer on the page.
      window.setTimeout(() => layer.remove(), SPREAD + TILE + 80);
    }

    // ── Leaving: cover, then go ──
    const onClick = (e: MouseEvent) => {
      if (leaving || reduced.matches) return;
      const url = target(e);
      if (!url) return;
      e.preventDefault();
      leaving = true;
      const layer = buildLayer(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, "in");
      document.body.appendChild(layer);
      requestAnimationFrame(() => layer.classList.add("is-go"));
      timers.push(
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {
            /* storage blocked: the next page simply opens uncovered */
          }
          window.location.assign(url.href);
        }, SPREAD + TILE),
      );
    };

    // Coming back with the back button can restore this page from the cache
    // with the cover still on: take it off.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      leaving = false;
      document.querySelectorAll(".pxt").forEach((el) => el.remove());
      root.classList.remove("px-arrive");
    };

    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
      timers.forEach(clearTimeout);
      timers = [];
    };
  }, []);
  return null;
}
