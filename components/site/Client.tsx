"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { hero, profile, tickerCase } from "@/content/profile";
import { afterIntro } from "./introScript";

/**
 * Keeps the section gaps even where content can hang past its section's box by
 * an amount CSS cannot know. Two such places, each measured and handed to CSS:
 *  - Work: the last project's name sits off its picture and can hang below the
 *    project (depends on caption and picture heights) → --tail on that project,
 *    added as its bottom margin (see .xh:last-of-type in globals.css).
 *  - How I think, desktop: on short windows the last step's text can be taller
 *    than the pinned stage → --think-tail on #toolkit, added to its top padding.
 * Both rects of each pair are read at the same moment, so the difference is
 * layout only. Runs with or without reduced motion.
 */
export function SectionGaps() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("#work .xh");
    const last = items[items.length - 1];
    const name = last?.querySelector<HTMLElement>(".xh__name");
    const media = last?.querySelector<HTMLElement>(".xh__media");
    const stage = document.querySelector<HTMLElement>("#think .think__stage");
    // The step panels sit on the bottom edge of this list. Measure the list, not a
    // panel: panels that are not the current step are nudged down for their fade-in.
    const steps = document.querySelector<HTMLElement>("#think .think__steps");
    const toolkit = document.getElementById("toolkit");
    const desktop = window.matchMedia("(min-width: 900px)");
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (last && name) {
        const tail = Math.max(0, name.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom);
        last.style.setProperty("--tail", `${tail.toFixed(1)}px`);
      }
      if (stage && steps && toolkit) {
        // Only the desktop stage is pinned as one block; on smaller screens the
        // steps live inside the stage, so nothing hangs out.
        const over = desktop.matches
          ? Math.max(0, steps.getBoundingClientRect().bottom - stage.getBoundingClientRect().bottom)
          : 0;
        toolkit.style.setProperty("--think-tail", `${over.toFixed(1)}px`);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    // Re-measure whenever any of these change size (window resize, a picture
    // loading, the web font arriving, the stage following the window height).
    const ro = new ResizeObserver(schedule);
    [last, name, media, stage, steps].forEach((el) => el && ro.observe(el));
    desktop.addEventListener("change", schedule);
    measure();
    return () => {
      ro.disconnect();
      desktop.removeEventListener("change", schedule);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}

/** How long the ticker takes to glide to a stop, or back up to speed. */
const TICKER_EASE_MS = 360;

/**
 * Dark ticker bar. Closing it hands its height back to the layout.
 *
 * Names with a case study (tickerCase in content/profile.ts) are links to it;
 * the rest stay plain text. While a mouse is over a link the strip glides to
 * a stop, and it picks up speed again when the mouse leaves (the CSS
 * animation's playback rate is eased, so it never jumps). The moving strip is
 * hidden from screen readers and the keyboard (eight copies of every name);
 * the case studies are reachable from the Portfolio page and the menu.
 */
export function Ticker() {
  const [open, setOpen] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const easing = useRef(0);
  useEffect(() => {
    document.documentElement.style.setProperty("--bar", open ? "36px" : "0px");
  }, [open]);
  useEffect(() => () => cancelAnimationFrame(easing.current), []);

  /** Eases the strip's speed to `to` (0 = stopped, 1 = normal). */
  const glide = (to: number) => {
    const anim = trackRef.current?.getAnimations()[0];
    if (!anim) return; // reduced motion: there is no animation
    cancelAnimationFrame(easing.current);
    const from = anim.playbackRate;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / TICKER_EASE_MS);
      const k = 1 - (1 - t) ** 3; // ease out
      // A rate of exactly 0 can stall some browsers' timing; a hair above it
      // looks still.
      anim.playbackRate = Math.max(0.0001, from + (to - from) * k);
      if (t < 1) easing.current = requestAnimationFrame(step);
    };
    easing.current = requestAnimationFrame(step);
  };
  const isLink = (e: React.PointerEvent) => e.pointerType === "mouse" && (e.target as Element).closest?.(".ticker__link");
  const over = (e: React.PointerEvent) => {
    if (isLink(e)) glide(0);
  };
  const out = (e: React.PointerEvent) => {
    // Only when the mouse leaves a link for something that is not one.
    if (isLink(e) && !(e.relatedTarget as Element | null)?.closest?.(".ticker__link")) glide(1);
  };

  // One pass of the project names, each followed by a square pixel (the last
  // one included) so the spacing stays even where copies join.
  const line = (k: number) => (
    <span key={k}>
      {hero.ticker.map((name) => {
        const href = tickerCase(name);
        return (
          <Fragment key={name}>
            {href ? (
              <a className="ticker__link" href={href} tabIndex={-1} draggable={false}>
                {name}
              </a>
            ) : (
              name
            )}
            <i className="ticker__px" />
          </Fragment>
        );
      })}
    </span>
  );
  return (
    <div className="ticker" hidden={!open} role="region" aria-label="Announcement">
      <div className="ticker__track" aria-hidden="true" ref={trackRef} onPointerOver={over} onPointerOut={out}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map(line)}
      </div>
      <p className="sr-only">Projects: {hero.ticker.join(", ")}.</p>
      <button className="ticker__close" onClick={() => setOpen(false)} aria-label="Close announcement">
        ×
      </button>
    </div>
  );
}

/**
 * Floating envelope that opens an email to Krushal.
 *
 * One continuous sequence: the closed envelope drops in from the top and lands
 * with a small bounce, its flap folds open on the top hinge, then a small
 * line-art "pixel buddy" climbs out, smiles, waves and says hello, and stays
 * with a slow idle sway and the odd blink.
 *
 * Layers, back to front (so it really comes out of the envelope):
 *   open flap + inside of the envelope → the buddy (clipped at the envelope
 *   floor) → front pocket → closed flap → the hand gripping the rim → bubble.
 * The flap is two shapes sharing one hinge: the closed half folds up to
 * edge-on, then the open half carries on upward behind the buddy.
 *
 * All motion is CSS (see "Floating mail button" in globals.css). This component
 * only adds classes: `is-in` once the button is on screen, and a fresh wave and
 * bubble (remounted by key) on hover or when the contact section scrolls in.
 * Only the envelope and the buddy take clicks; the rest of the box lets clicks
 * through to the page.
 */
export function MailFab() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [on, setOn] = useState(false);
  const [greet, setGreet] = useState(0);
  // What the bubble says: "Hello!" unless a page asks for something else
  // (the Contact form sends "Sent!" through a "mailfab:say" event).
  const [say, setSay] = useState("Hello!");
  const last = useRef(0);

  // Wave again, at most once every few seconds so it never nags.
  const wave = () => {
    const now = Date.now();
    if (now - last.current < 4500) return;
    last.current = now;
    setSay("Hello!");
    setGreet((g) => g + 1);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Start the story as soon as the button is on screen (it always is: it's fixed).
    const self = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        // The first greeting lands ~3.6s in; hold any replay until it's done.
        last.current = Date.now() + 3500;
        setOn(true);
        self.disconnect();
      }
    });
    self.observe(el);
    // A page can make the buddy pop up and say a word, straight away.
    const onSay = (e: Event) => {
      const word = (e as CustomEvent<string>).detail;
      setSay(typeof word === "string" && word ? word.slice(0, 8) : "Hello!");
      last.current = Date.now();
      setGreet((g) => g + 1);
    };
    window.addEventListener("mailfab:say", onSay);
    // Greet again when the visitor reaches the "say hi" section.
    const lead = document.querySelector(".contact__lead");
    const hi = new IntersectionObserver(([e]) => e.isIntersecting && wave(), { threshold: 0.6 });
    if (lead) hi.observe(lead);
    return () => {
      self.disconnect();
      hi.disconnect();
      window.removeEventListener("mailfab:say", onSay);
    };
  }, []);

  const again = greet > 0 ? " re" : "";

  return (
    <a
      ref={ref}
      className={`mailfab${on ? " is-in" : ""}`}
      href={`mailto:${profile.email}`}
      aria-label="Email Krushal"
      onPointerEnter={(e) => e.pointerType === "mouse" && on && wave()}
    >
      <svg viewBox="0 0 150 124" aria-hidden="true">
        <defs>
          {/* Nothing of the buddy shows below the envelope floor. */}
          <clipPath id="mf-floor">
            <rect x="0" y="0" width="150" height="118" />
          </clipPath>
          <filter id="mf-shadow" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#e33529" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Back: the open flap and the inside of the envelope. */}
        <g className="mf__hit">
          <g className="mf__flap-open">
            <path d="M88 80 L117 56 L146 80 Z" fill="#e33529" stroke="#e33529" strokeWidth="4" strokeLinejoin="round" />
            <path d="M117 62 L96 79" stroke="#f3f3e9" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          </g>
          <rect x="86" y="76" width="62" height="46" rx="7" fill="#b9261c" />
        </g>

        {/* The buddy. Clipped at the floor, starts hidden inside the pocket. */}
        <g clipPath="url(#mf-floor)">
          <g className="mf__rise">
            <g className="mf__idle mf__hit">
              {/* Waving arm sits behind the body, so when lowered it tucks away. */}
              <g key={`arm${greet}`} className={`mf__arm${again}`}>
                <path className="mf__line" d="M104 77 Q95 74 92 63" />
                <g className="mf__hand">
                  <circle className="mf__skin" cx="91" cy="59.5" r="3.6" />
                  <path className="mf__line mf__thin" d="M88.4 57.2 L87.4 55.6 M90.6 56 L90.4 54.2 M92.9 56.4 L93.6 54.8" />
                </g>
              </g>
              {/* Other arm reaches down to the rim (its hand is drawn in front). */}
              <path className="mf__line" d="M131 79 Q137.5 81 137.5 90" />
              {/* Body: a soft, tall pixel. */}
              <rect className="mf__skin" x="102" y="44" width="30" height="72" rx="11" />
              {/* Red pixel tuft. */}
              <rect className="mf__red" x="110.5" y="39.5" width="4" height="4" rx="0.6" />
              <rect className="mf__red" x="114.8" y="39.5" width="4" height="4" rx="0.6" />
              <rect className="mf__red" x="114.8" y="35.2" width="4" height="4" rx="0.6" />
              {/* Face. */}
              <ellipse className="mf__blush" cx="108" cy="65.5" rx="2.6" ry="1.5" />
              <ellipse className="mf__blush" cx="126" cy="65.5" rx="2.6" ry="1.5" />
              <g className="mf__eyes">
                <ellipse className="mf__ink" cx="112.2" cy="58.5" rx="1.5" ry="2.1" />
                <ellipse className="mf__ink" cx="121.8" cy="58.5" rx="1.5" ry="2.1" />
              </g>
              <path className="mf__line mf__smile" d="M114.2 65.6 Q117 66.9 119.8 65.6" />
              <path className="mf__line mf__grin" d="M112.6 64.6 Q117 70 121.4 64.6" />
            </g>
          </g>
        </g>

        {/* Front pocket. */}
        <g className="mf__hit" filter="url(#mf-shadow)">
          <path className="mf__pocket" d="M86 84 L117 104 L148 84 L148 115 Q148 122 141 122 L93 122 Q86 122 86 115 Z" fill="#e33529" />
          <path d="M86.6 84.4 L117 104 L147.4 84.4" fill="none" stroke="#f3f3e9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
        </g>

        {/* Closed flap, hinged on the top edge; it folds up and hands over to the open flap. */}
        <g className="mf__flap-shut mf__hit">
          <path d="M86 83 Q86 76 93 76 H141 Q148 76 148 83 L120.6 105.4 Q117 108 113.4 105.4 Z" fill="#e33529" />
          <path d="M87.6 83.4 L117 105.6 L146.4 83.4" fill="none" stroke="#f3f3e9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        </g>

        {/* The hand holding the rim, in front of the pocket. */}
        <g className="mf__grip mf__hit">
          <path className="mf__skin" d="M134 93.4 Q134 88.6 137.6 88.6 Q141.2 88.6 141.2 93 Q138 95.4 134 93.4 Z" />
          <path className="mf__line mf__thin" d="M136.2 92.8 L136.2 94.6 M138.6 92.6 L138.6 94.4" />
        </g>

        {/* Invisible click area: the whole envelope box plus the open flap, so a
            click anywhere on the envelope (rounded corners included) opens mail. */}
        <path className="mf__area" d="M86 122 V76 H93 L117 54 L141 76 H148 V122 Z" />

        {/* Speech bubble. */}
        <g key={`hi${greet}`} className={`mf__bubble${again}`}>
          <path
            className="mf__skin"
            d="M14 8 H66 Q74 8 74 16 V28 Q74 36 66 36 H64 L72 45 L56 36 H14 Q6 36 6 28 V16 Q6 8 14 8 Z"
          />
          <text x="40" y="28" textAnchor="middle" className="mf__hello">
            {say}
          </text>
        </g>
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

    // While the homepage loading screen is up, reveals wait, so they play in view.
    let held = root.classList.contains("is-loading");
    const show = (el: Element) => {
      if (held) return;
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
          if (e.isIntersecting && !held) {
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
        const cta = document.querySelector<HTMLElement>(".state__copy .pxb");
        const lastLi = focus[focus.length - 1];
        const copyEl = document.querySelector<HTMLElement>(".state__copy");
        let end = bandMid - centre(lastLi);
        if (cta && copyEl) {
          // The baseline of the button label (the chip itself is centred on it).
          const label = cta.querySelector<HTMLElement>(".pxb__label") ?? cta;
          const ctaBase =
            cta.offsetTop + cta.offsetHeight + (label.getBoundingClientRect().bottom - cta.getBoundingClientRect().bottom) + baseOffset(label);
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
        el.style.setProperty("--op", String(Math.max(0.65, 1 - dist * 0.55).toFixed(2)));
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
    const release = afterIntro(() => {
      held = false;
      targets.forEach((el) => {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < vh()) show(el);
      });
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      release();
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
