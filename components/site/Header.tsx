"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { pages as nav, profile } from "@/content/profile";
import { Km } from "./Km";
import { MenuGlyph } from "./MenuGlyph";
import { Signoff } from "./Signoff";
import { SocialIcon, type SocialIconName } from "./SocialIcon";

/** The menu’s bottom bar: where to find me (the resume is already a menu item, so mail takes its place). */
const social: { label: string; href: string; icon: SocialIconName }[] = [
  { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
  { label: "Dribbble", href: profile.links.dribbble, icon: "dribbble" },
  { label: "Instagram", href: profile.links.instagram, icon: "instagram" },
  { label: "Behance", href: profile.links.behance, icon: "behance" },
  { label: "Mail", href: `mailto:${profile.email}`, icon: "mail" },
];

/*
 * Logo + pixel menu.
 *
 * The menu button is a 3 x 3 grid of square pixels. Opening it sends the four
 * edge pixels outward (what stays is a pixel "x" to close with) and builds the
 * whole menu out of square tiles: each tile starts as a small red pixel and grows
 * into a cream square, in a wave that spreads from the button. Once the screen is
 * covered the links rise in one by one. Closing plays it all backwards: links
 * out, tiles shrink back to pixels farthest-first so the wave converges on the
 * button, and the edge pixels fly home.
 *
 * Timing lives in the constants below and is passed to CSS as variables, so the
 * script and the stylesheet always agree. Only transform, opacity and colour are
 * animated, and tiles exist only while the menu is open.
 */

type Phase = "closed" | "open" | "closing";
type Tile = { x: number; y: number; d: number; ink: boolean };

const SPREAD = 520; // ms between the first and the last tile starting
const TILE = 420; // ms each tile takes to grow (or shrink)
const LINKS_IN = 560; // ms after opening when the first link rises
const LINK_STEP = 60; // ms between links
const LINKS_OUT = 280; // ms the links take to leave before the tiles collapse
// ms after opening when the bottom bar rises: just after the last link starts
const BAR_IN = LINKS_IN + nav.length * LINK_STEP;

/** Small fixed jitter per tile, so the wave reads as handmade, not mechanical. */
const jitter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n); // 0..1, the same every time for the same tile
};

/** Tiles covering the screen, each with a start delay by distance from (ox, oy). */
function buildTiles(ox: number, oy: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  // About 22 tiles across, but never smaller than 40px or larger than 72px.
  const size = Math.round(Math.min(72, Math.max(40, w / 22)));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
  const tiles: Tile[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = (x + 0.5) * size;
      const cy = (y + 0.5) * size;
      const r = jitter(x, y);
      const t = Math.hypot(cx - ox, cy - oy) / far; // 0 at the button, 1 at the far corner
      // The jitter grows with distance, so the wave leaves the button cleanly and
      // only loosens up as it travels.
      const d = Math.min(SPREAD, t * SPREAD * 0.9 + r * t * SPREAD * 0.1);
      tiles.push({ x, y, d: Math.round(d), ink: r > 0.88 });
    }
  }
  return { size, tiles };
}

export function Header() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [grid, setGrid] = useState<{ size: number; tiles: Tile[] } | null>(null);
  const [settled, setSettled] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const open = phase === "open";
  // The page you are on is marked in the menu (and announced as the current page).
  const path = usePathname();
  const isCurrent = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  // The link being pointed at (hover or keyboard focus); the picture on the
  // right draws it, and falls back to the page you are on.
  const [pointed, setPointed] = useState<number | null>(null);
  const currentIndex = Math.max(0, nav.findIndex((n) => isCurrent(n.href)));
  const shown = pointed ?? currentIndex;

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Where the wave starts: the centre of the pixel button. */
  const origin = () => {
    const r = btn.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth, y: 0 };
  };

  const openMenu = useCallback(() => {
    clearTimeout(timer.current);
    const o = origin();
    setGrid(buildTiles(o.x, o.y));
    setSettled(false);
    setPointed(null);
    setPhase("open");
    // Once every tile has grown and the links are in, the tiles hold still
    // (so a resize can rebuild them without replaying the wave).
    timer.current = window.setTimeout(
      () => setSettled(true),
      reduced() ? 0 : Math.max(SPREAD + TILE, LINKS_IN + nav.length * LINK_STEP + 500),
    );
  }, []);

  const closeMenu = useCallback(() => {
    clearTimeout(timer.current);
    setSettled(false);
    setPhase("closing");
    timer.current = window.setTimeout(
      () => {
        setPhase("closed");
        setGrid(null);
      },
      reduced() ? 0 : LINKS_OUT + SPREAD + TILE + 60,
    );
  }, []);

  // The page behind does not scroll while the menu is open.
  useEffect(() => {
    document.body.classList.toggle("locked", open);
    return () => document.body.classList.remove("locked");
  }, [open]);

  // Escape closes; a resize while open rebuilds the tiles for the new screen.
  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    const onResize = () => {
      const o = origin();
      setGrid(buildTiles(o.x, o.y));
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [phase, closeMenu]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const vars = {
    "--spread": `${SPREAD}ms`,
    "--tile": `${TILE}ms`,
    "--links-in": `${LINKS_IN}ms`,
    "--link-step": `${LINK_STEP}ms`,
    "--links-out": `${LINKS_OUT}ms`,
    "--bar-in": `${BAR_IN}ms`,
    "--n": nav.length,
  } as CSSProperties;

  return (
    <>
      <header className="head">
        <Km />
        {/* A quiet designer's note that the site is still being polished. Each
            sentence is kept whole, so phones show it on two short lines. */}
        <p className={`status${phase !== "closed" ? " is-away" : ""}`}>
          <i className="status__px" aria-hidden="true" />
          <span>
            <span className="status__part">still aligning a few pixels.</span>{" "}
            <span className="status__part">feel free to explore.</span>
          </span>
        </p>
        <button
          ref={btn}
          className="pxbtn"
          data-phase={phase}
          style={vars}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => (open ? closeMenu() : openMenu())}
        >
          {/* 3 x 3 pixels, row by row. Edge pixels (1, 3, 5, 7) leave when open. */}
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} className="pxbtn__px" style={{ ["--i" as string]: i }} aria-hidden="true" />
          ))}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </header>
      <nav
        id="menu"
        className={`menu${phase !== "closed" ? ` is-${phase}` : ""}${settled ? " is-settled" : ""}`}
        style={vars}
        aria-label="Sections"
        aria-hidden={!open}
      >
        {grid && (
          <div className="menu__px" aria-hidden="true" style={{ ["--s" as string]: `${grid.size}px` }}>
            {grid.tiles.map((t) => (
              <i
                key={`${t.x}-${t.y}`}
                className={t.ink ? "ink" : undefined}
                style={
                  {
                    "--x": t.x,
                    "--y": t.y,
                    "--d": `${t.d}ms`,
                    "--dr": `${SPREAD - t.d}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
        <ol onMouseLeave={() => setPointed(null)}>
          {nav.map((n, i) => (
            <li key={n.key} style={{ ["--li" as string]: i }}>
              <a
                href={n.href}
                onMouseEnter={() => setPointed(i)}
                onFocus={() => setPointed(i)}
                onBlur={() => setPointed(null)}
                className={isCurrent(n.href) ? "is-current" : undefined}
                aria-current={isCurrent(n.href) ? "page" : undefined}
                onClick={closeMenu}
                tabIndex={open ? 0 : -1}
                {...(n.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {n.title}
                <small>{String(i + 1).padStart(2, "0")}</small>
              </a>
            </li>
          ))}
        </ol>
        <MenuGlyph glyph={open ? nav[shown].key : null} index={shown + 1} title={nav[shown].title} />
        {/* Bottom bar: where to find me, and the handmade sign-off. It rises in
            after the last link and leaves with the links. */}
        <div className="menu__bar">
          <ul className="menu__social" aria-label="Elsewhere">
            {social.map((s) => (
              <li key={s.label}>
                <a
                  className="soc"
                  href={s.href}
                  tabIndex={open ? 0 : -1}
                  {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <SocialIcon name={s.icon} />
                  <span className="soc__t">{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <Signoff menu active={phase !== "closed"} delay={BAR_IN / 1000} />
        </div>
      </nav>
    </>
  );
}
