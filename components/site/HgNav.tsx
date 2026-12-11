"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

/*
 * The case study's sticky section bar: it sits under the header and marks the
 * section being read. Links are plain anchors (they work without JS); with JS
 * a click scrolls so the section starts just below the header and this bar.
 */

export type NavItem = { id: string; label: string };

const pad = (n: number) => String(n).padStart(2, "0");

export function HgNav({ items }: { items: NavItem[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const els = items.map((it) => document.getElementById(it.id)).filter((el): el is HTMLElement => !!el);
    // A section counts as current while it crosses the band 35–55% down the screen.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(e.target.id);
        });
      },
      { rootMargin: "-35% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  // On phones the bar scrolls sideways: keep the current section's link in view.
  useEffect(() => {
    const ol = list.current;
    const a = ol?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!ol || !a || ol.scrollWidth <= ol.clientWidth) return;
    const li = a.parentElement as HTMLElement;
    ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: "smooth" });
  }, [current]);

  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const bar = e.currentTarget.closest("nav")?.getBoundingClientRect().height ?? 0;
    const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 64;
    const tick = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar")) || 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - head - tick - bar + 1 });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav className="hgn" aria-label="Case study sections">
      <ol ref={list}>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={current === it.id ? "true" : undefined} onClick={(e) => jump(e, it.id)}>
              <span className="mono">{pad(i + 1)}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
