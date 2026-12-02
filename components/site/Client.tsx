"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { hero, profile } from "@/content/profile";

/** Dark ticker bar. Closing it hands its height back to the layout. */
export function Ticker() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    document.documentElement.style.setProperty("--bar", open ? "36px" : "0px");
  }, [open]);
  const line = (k: number) => (
    <span key={k}>
      {hero.ticker} <b aria-hidden="true">♥</b> {profile.location} <b aria-hidden="true">♥</b> UI/UX · Product · Visual{" "}
      <b aria-hidden="true">♥</b>
    </span>
  );
  return (
    <div className="ticker" hidden={!open} role="region" aria-label="Announcement">
      <div className="ticker__track" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7].map(line)}
      </div>
      <p className="sr-only">
        {hero.ticker}. {profile.location}.
      </p>
      <button className="ticker__close" onClick={() => setOpen(false)} aria-label="Close announcement">
        ×
      </button>
    </div>
  );
}

/** Floating red envelope that opens an email to Krushal. */
export function MailFab() {
  return (
    <a className="mailfab" href={`mailto:${profile.email}`} aria-label="Email Krushal">
      <svg viewBox="0 0 62 46" aria-hidden="true">
        <rect x="1" y="1" width="60" height="44" rx="8" fill="#e33529" />
        <path d="M4 6 L31 27 L58 6" fill="none" stroke="#f3f3e9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M31 37c-6-4-9-7-9-10.500a4.800 4.800 0 0 1 9-2.300 4.800 4.800 0 0 1 9 2.300c0 3.500-3 6.500-9 10.500z" fill="#f3f3e9" />
      </svg>
    </a>
  );
}

/**
 * Scroll effects, all driven by the scroll position:
 *  - [data-reveal] fades and rises in once
 *  - [data-focus] sharpens as it nears the middle of the screen
 *  - [data-count] counts up when revealed
 * Items already on screen are shown before the .fx class hides the rest,
 * so there is no flash. Reduced motion skips all of it.
 */
export function ScrollFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const vh = () => window.innerHeight;
    const counters = new WeakMap<Element, number>();

    const count = (el: HTMLElement) => {
      const to = Number(el.dataset.to);
      if (!Number.isFinite(to) || counters.has(el)) return;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / 1300);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${el.dataset.prefix ?? ""}${Math.round(to * eased)}${el.dataset.suffix ?? ""}`;
        if (p < 1) counters.set(el, requestAnimationFrame(step));
      };
      counters.set(el, requestAnimationFrame(step));
    };

    const show = (el: Element) => {
      el.classList.add("in");
      el.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
      if (el instanceof HTMLElement && el.dataset.count !== undefined) count(el);
    };

    const targets = Array.from(document.querySelectorAll("[data-reveal], [data-mask]"));
    // Anything already visible appears immediately.
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < vh()) show(el);
    });
    root.classList.add("fx");

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    targets.filter((el) => !el.classList.contains("in")).forEach((el) => io.observe(el));

    // Blur-to-sharp focus list.
    // Phrases that react when they reach the middle of the screen.
    const mids = Array.from(document.querySelectorAll<HTMLElement>("[data-mid]"));
    const focus = Array.from(document.querySelectorAll<HTMLElement>("[data-focus]"));
    // Distance from an element's bottom edge to its text baseline (negative), read
    // with a zero-size inline probe and cached until the window is resized.
    const baseCache = new Map<HTMLElement, number>();
    let baseWidth = 0;
    const baseOffset = (el: HTMLElement) => {
      if (baseWidth !== window.innerWidth) {
        baseCache.clear();
        baseWidth = window.innerWidth;
      }
      let v = baseCache.get(el);
      if (v === undefined) {
        const probe = document.createElement("span");
        probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        el.appendChild(probe);
        v = probe.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom;
        probe.remove();
        baseCache.set(el, v);
      }
      return v;
    };
    let raf = 0;
    const update = () => {
      raf = 0;
      // Fallback for the observer: reveal anything that has scrolled into view.
      targets.forEach((el) => {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < vh() * 0.95) show(el);
      });
      mids.forEach((el) => {
        const r = el.getBoundingClientRect();
        el.classList.toggle("mid", r.top + r.height / 2 <= vh() * 0.52);
      });
      // Desktop: scroll progress through the tall section moves the list up past
      // the fixed text block, from just below the focus window to its last item
      // sitting in it. The section is pinned meanwhile, so both sides stay put and
      // leave together afterwards.
      const sec = document.querySelector<HTMLElement>(".state");
      const list = document.querySelector<HTMLElement>(".state__list");
      if (sec && list && focus.length && window.matchMedia("(min-width: 900px)").matches) {
        const barPx = parseFloat(getComputedStyle(root).getPropertyValue("--bar")) || 0;
        const bandMid = barPx + 64 + vh() * 0.18 + vh() * 0.0975;
        const centre = (el: HTMLElement) => list.offsetTop + el.offsetTop + el.offsetHeight / 2;
        const start = bandMid + vh() * 0.38 - centre(focus[0]);
        // The list stops when the baseline of its last item ("AI-assisted design")
        // sits on the baseline of the left block's final line (the "see the work"
        // link). The pinned stretch ends right there, so the page moves on at that
        // exact point with both sides leaving together.
        const cta = document.querySelector<HTMLElement>(".state__copy .bracket");
        const lastLi = focus[focus.length - 1];
        const copyEl = document.querySelector<HTMLElement>(".state__copy");
        let end = bandMid - centre(lastLi);
        if (cta && copyEl) {
          const ctaBase = cta.offsetTop + cta.offsetHeight + baseOffset(cta);
          const lastBase = list.offsetTop + lastLi.offsetTop + lastLi.offsetHeight + baseOffset(lastLi);
          end = ctaBase - lastBase;
          // The pinned stage is only as tall as its text block (down to the CTA line),
          // so the next section starts a fixed distance below that line.
          sec.style.setProperty("--stage-h", `${ctaBase.toFixed(0)}px`);
        }
        const travel = Math.max(1, start - end);
        sec.style.setProperty("--travel", `${travel.toFixed(0)}px`);
        const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / travel));
        list.style.transform = `translateY(${(start + (end - start) * p).toFixed(1)}px)`;
      } else if (list) {
        list.style.transform = "";
      }
      // Desktop: text is sharp only inside a fixed window beside the sticky
      // heading (top = bar + nav + 18vh, height = 19.5vh). An item is sharp while
      // it sits inside the window and blurs as it moves past either edge.
      // Mobile: the list is in the normal flow, so it sharpens at mid-screen.
      const desktop = window.matchMedia("(min-width: 900px)").matches;
      const bar = parseFloat(getComputedStyle(root).getPropertyValue("--bar")) || 0;
      const bandTop = bar + 64 + vh() * 0.18;
      const bandBottom = bandTop + vh() * 0.195;
      const mid = desktop ? (bandTop + bandBottom) / 2 : vh() * 0.5;
      // Blur per item, then soften the ones that follow the sharp item:
      // next -50%, the one after -30%, the one after that -10%.
      const AFTER = [1, 0.5, 0.7, 0.9];
      const blurs: number[] = [];
      let active = 0;
      let best = Infinity;
      focus.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const off = Math.abs(r.top + r.height / 2 - mid);
        const dist = off / (vh() * 0.32);
        const outside = desktop
          ? Math.max(0, off - Math.max(0, (bandBottom - bandTop - r.height) / 2))
          : Math.max(0, off - vh() * 0.08);
        blurs[i] = Math.min(8, outside * 0.3);
        if (off < best) {
          best = off;
          active = i;
        }
        el.style.setProperty("--op", String(Math.max(0.35, 1 - dist * 0.55).toFixed(2)));
      });
      // The sharp item turns red; the rest stay ink.
      focus.forEach((el, i) => el.classList.toggle("is-on", i === active && blurs[i] < 1.5));
      focus.forEach((el, i) => {
        const k = i - active;
        const factor = k >= 1 && k <= 3 ? AFTER[k] : 1;
        el.style.setProperty("--blur", `${(blurs[i] * factor).toFixed(1)}px`);
      });


      // "How I think": scroll progress through the section picks the step (0 to 6);
      // that step's drawing draws in and only that step's text shows.
      //  - Desktop: the whole stage (heading, drawing, step) is pinned.
      //  - Tablets and phones: the heading scrolls by, then the drawing and the step
      //    are pinned together under the header (.think__pin).
      const think = document.querySelector<HTMLElement>(".think");
      if (think) {
        const panels = Array.from(think.querySelectorAll<HTMLElement>("[data-i]"));
        const desktop = window.matchMedia("(min-width: 900px)").matches;
        const top = think.getBoundingClientRect().top;
        let prog = 0;
        if (desktop) {
          const stage = think.querySelector<HTMLElement>(".think__stage");
          const stageH = stage ? stage.offsetHeight : vh();
          const total = Math.max(1, think.offsetHeight - 150 - stageH);
          // 150 is the section's top padding; the stage pins when it reaches its sticky offset.
          const stickyTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
          prog = (-top + 150 - stickyTop) / total;
        } else {
          const intro = think.querySelector<HTMLElement>(".think__intro");
          const pin = think.querySelector<HTMLElement>(".think__pin");
          if (intro && pin) {
            // The section's height is built from these (see .think in the CSS), so
            // the pinned stretch is exactly seven equal steps long.
            const secTop = parseFloat(getComputedStyle(think).paddingTop) || 0;
            const introH = intro.offsetHeight;
            const pinH = pin.offsetHeight;
            const set = (name: string, px: number) => {
              const v = `${Math.round(px)}px`;
              if (think.style.getPropertyValue(name) !== v) think.style.setProperty(name, v);
            };
            set("--sec-top", secTop);
            set("--intro-h", introH);
            set("--pin-h", pinH);
            const stickyTop = parseFloat(getComputedStyle(pin).top) || 0;
            // The pin is held from when it reaches its sticky offset until the
            // section's end pushes it up.
            const start = secTop + introH - stickyTop;
            const total = Math.max(1, think.offsetHeight - secTop - introH - pinH);
            prog = (-top - start) / total;
          }
        }
        prog = Math.min(0.9999, Math.max(0, prog));
        const count = think.querySelectorAll(".think__panel").length || 1;
        const step = Math.min(count - 1, Math.floor(prog * count));
        panels.forEach((el) => {
          const i = Number(el.dataset.i);
          el.classList.toggle("on", i <= step);
          el.classList.toggle("cur", i === step);
        });
        think.classList.toggle("fin", step === count - 1);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      root.classList.remove("fx");
    };
  }, []);
  return null;
}


/** A link that tells CSS where the pointer is (--mx / --my, in px), so a cue can follow it. */
export function FollowLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
    el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
  };
  return (
    <a ref={ref} href={href} className={className} onPointerMove={move} aria-label={label}>
      {children}
    </a>
  );
}

type Group = { group: string; items: string[]; accent?: boolean };

/**
 * The toolkit as five drawers. One opens at a time; the panel height animates
 * (grid rows 0fr to 1fr) and the pills ease in one after another. Each header is
 * a real button with aria-expanded, so it works with keyboard and touch.
 */
export function Drawers({ groups }: { groups: Group[] }) {
  // Every drawer starts open; each one still opens and closes on its own.
  const [open, setOpen] = useState<Set<number>>(() => new Set(groups.map((_, i) => i)));
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  return (
    <div className="drw">
      {groups.map((g, i) => {
        const isOpen = open.has(i);
        return (
          <div key={g.group} className={"drw__item" + (isOpen ? " open" : "") + (g.accent ? " drw__item--ai" : "")}>
            <h3 className="drw__head">
              <button type="button" id={`drw-btn-${i}`} aria-expanded={isOpen} aria-controls={`drw-panel-${i}`} onClick={() => toggle(i)}>
                <span className="drw__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="drw__name">{g.group}</span>
                <span className="drw__count">{g.items.length} items</span>
                <span className="drw__icon" aria-hidden="true" />
              </button>
            </h3>
            <div className="drw__panel" id={`drw-panel-${i}`} role="region" aria-labelledby={`drw-btn-${i}`}>
              <div className="drw__inner">
                <ul className="chips">
                  {g.items.map((item, j) => (
                    <li key={item} style={{ ["--i" as string]: j }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}


/**
 * The drawing frame beside "How I think". It tells CSS where the pointer is
 * (--px / --py, from -1 to 1) so the current drawing can lean towards it, and a
 * few of its parts can follow it.
 */
export function SceneFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };
  return (
    <svg ref={ref} className={className} viewBox="0 0 400 400" aria-hidden="true" onPointerMove={move} onPointerLeave={leave}>
      {children}
    </svg>
  );
}
