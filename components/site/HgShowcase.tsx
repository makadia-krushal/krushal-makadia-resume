"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import type { Shot } from "@/content/highgrove";

/*
 * The solution showcase on the Highgrove case study: four design decisions as
 * tabs, each with its screen in a browser frame.
 *
 * - While it is on screen, it moves to the next tab when the active tab's
 *   progress bar fills (a CSS animation, so the timing lives in one place).
 *   Hovering or focusing it pauses; reduced motion has no animation, so it
 *   never advances on its own.
 * - Tabs follow the WAI-ARIA tabs pattern: arrow keys, Home and End move
 *   between them; only the active tab is in the tab order.
 */

export type ShowcaseItem = { title: string; body: string; where: string; shot: Shot; caption?: string };

const pad = (n: number) => String(n).padStart(2, "0");

export function HgShowcase({ items }: { items: ShowcaseItem[] }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Only advance while the showcase is actually being looked at.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((i: number, focus = false) => {
    const n = (i + items.length) % items.length;
    setActive(n);
    if (focus) tabs.current[n]?.focus();
  }, [items.length]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key], true);
  };

  // On narrow screens the tabs scroll sideways: keep the active one in view
  // (scrolling only the strip, never the page).
  useEffect(() => {
    const tab = tabs.current[active];
    const strip = tab?.parentElement;
    if (!tab || !strip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: tab.offsetLeft - strip.offsetLeft - parseFloat(getComputedStyle(strip).paddingLeft || "0"), behavior: "smooth" });
  }, [active]);

  const running = inView && !paused;
  const item = items[active];

  return (
    <div
      ref={root}
      className={`hgs${running ? " is-running" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="hgs__tabs" role="tablist" aria-label="Design decisions">
        {items.map((it, i) => (
          <button
            key={it.title}
            ref={(b) => {
              tabs.current[i] = b;
            }}
            type="button"
            role="tab"
            id={`hgs-tab-${i}`}
            aria-selected={i === active}
            aria-controls="hgs-panel"
            tabIndex={i === active ? 0 : -1}
            className={`hgs__tab${i === active ? " is-active" : ""}`}
            onClick={() => go(i)}
            onKeyDown={onKey}
          >
            <span className="hgs__no mono">{pad(i + 1)}</span>
            <span className="hgs__name">{it.title}</span>
            <span className="hgs__track" aria-hidden="true">
              {/* key restarts the fill each time this tab becomes active */}
              {i === active && <i key={active} onAnimationEnd={() => go(active + 1)} />}
            </span>
          </button>
        ))}
      </div>

      <div className="hgs__stage" role="tabpanel" id="hgs-panel" aria-labelledby={`hgs-tab-${active}`}>
        <div className="hgs__copy" key={active}>
          <p className="hgs__step mono">
            Decision {pad(active + 1)} <span>/ {pad(items.length)}</span>
          </p>
          <h3>{item.title}</h3>
          <p className="hgs__body">{item.body}</p>
          {item.caption && <p className="hgs__cap">{item.caption}</p>}
        </div>

        <div className="hgs__screens">
          {items.map((it, i) => (
            <div key={it.title} className={`hgs__screen hgc-browser${i === active ? " is-active" : ""}`} aria-hidden={i !== active}>
              <div className="hgc-browser__bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>{it.where}</span>
              </div>
              <div className="hgc-browser__screen">
                <Image src={it.shot.src} alt={it.shot.alt} width={it.shot.width} height={it.shot.height} sizes="(max-width: 900px) 92vw, 62vw" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
