"use client";

import { useEffect, useRef, type MouseEvent } from "react";

/*
 * PxButton: the portfolio's one button.
 *
 * A pixel chip (a soft ink fill with one-pixel notched corners) holding a pixel
 * icon and the label, set letter by letter. The motion follows a hand-made
 * "tool and type" idea:
 *
 *  - Rest: the icon gives a one-pixel hiccup every few seconds (eyes blink).
 *  - Hover: the fill deepens, then the icon winds up, strikes, and recovers,
 *    about once a second. Each strike knocks the letters a little, hardest
 *    under the cursor, and the knocks build up while you stay.
 *  - Leave: everything springs home, letter by letter.
 *  - Press: the chip dips; on touch screens a tap plays one strike, and the
 *    button plays one strike by itself when it first scrolls into view.
 *  - Eyes: the pupils follow the cursor whenever the button is on screen,
 *    one pixel at a time.
 *
 * Motion state lives in CSS variables and two attributes (data-phase on the
 * button, is-knock while letters move), so nothing re-renders in React. All of
 * it is skipped for visitors who prefer reduced motion.
 *
 * Sizes (size prop; tokens --btn-* in globals.css, "Buttons: sizes"):
 *  - "s" small, 36px: compact and secondary controls (back links, close).
 *  - "m" medium, 44px (default): standard actions, navigation, project links.
 *  - "l" large, 52px: primary calls to action and form submits.
 * Every size keeps a hit area of at least 44 x 44px.
 */

export type PxSize = "s" | "m" | "l";

export type PxIcon = "hammer" | "arrow-right" | "arrow-up" | "arrow-left" | "eyes" | "close";

// The way each icon strikes, which is also the way the letters get knocked.
const STRIKE: Record<PxIcon, [number, number]> = {
  hammer: [0, 1],
  "arrow-right": [1, 0],
  "arrow-up": [0, -1],
  "arrow-left": [-1, 0],
  eyes: [0, 0],
  close: [0, 0],
};

const WIND = 330; // ms leaning back before the strike
const HIT = 60; // ms from the start of the strike to the letters moving
const CYCLE = 1050; // ms between strikes while hovered
const MAX_SHIFT = 6; // px a letter can be knocked
const MAX_TURN = 14; // deg a letter can be turned

/** Pixel icons on a 7 x 7 grid (eyes: 14 x 6), one unit per pixel. */
function Glyph({ icon }: { icon: PxIcon }) {
  if (icon === "eyes") {
    // Two square eyes; each pupil is a 2 x 2 block that moves a pixel at a time.
    return (
      <svg className="pxb__svg" viewBox="0 0 14 6" width="28" height="12" shapeRendering="crispEdges" aria-hidden="true">
        {[0, 8].map((x) => (
          <g key={x} className="pxb__eye" transform={`translate(${x} 0)`}>
            <path className="pxb__ring" d="M1 0h4v1h1v4h-1v1h-4v-1h-1v-4h1z M1 1v4h4v-4z" fillRule="evenodd" />
            <rect className="pxb__pupil" x="2" y="2" width="2" height="2" />
            {/* a closed eye is one line of pixels */}
            <rect className="pxb__lid" x="0" y="3" width="6" height="1" />
          </g>
        ))}
      </svg>
    );
  }
  const shapes =
    icon === "close" ? (
      // a pixel cross
      <>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <rect x={i} y={i} width="1" height="1" />
            {i !== 3 && <rect x={6 - i} y={i} width="1" height="1" />}
          </g>
        ))}
      </>
    ) : icon === "hammer" ? (
      // head across the top, handle down the middle
      <path d="M0 0h6v1h1v1h-7z M3 2h1v5h-1z" />
    ) : (
      // an arrow pointing right; the other directions turn it
      <>
        {[[3, 0], [4, 1], [5, 2], [5, 4], [4, 5], [3, 6]].map(([x, y]) => (
          <rect key={x * 7 + y} x={x} y={y} width="1" height="1" />
        ))}
        <rect x="0" y="3" width="7" height="1" />
      </>
    );
  return (
    <svg className="pxb__svg" viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
      {shapes}
    </svg>
  );
}

/**
 * A link by default. Without `href` it renders a real <button> (a form submit,
 * for example) with the same chip, icon and motion.
 */
export function PxButton({
  href,
  icon,
  children,
  className = "",
  external = false,
  type = "button",
  disabled = false,
  onClick,
  aria,
  size = "m",
}: {
  href?: string;
  icon: PxIcon;
  children: string;
  className?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  /** Clicks on the button or link (a link can call preventDefault to stay put). */
  onClick?: (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Extra attributes, e.g. aria-haspopup on a link that opens a dialog. */
  aria?: { "aria-haspopup"?: "dialog"; "aria-controls"?: string; "aria-expanded"?: boolean };
  /** s (36px), m (44px, default) or l (52px): see the note at the top. */
  size?: PxSize;
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Each button idles on its own clock, so a page of them never ticks in step.
    el.style.setProperty("--idle-delay", `${(-Math.random() * 4).toFixed(2)}s`);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const letters = Array.from(el.querySelectorAll<HTMLElement>(".pxb__l"));
    const pos = letters.map(() => ({ x: 0, y: 0, r: 0 }));
    const [dx, dy] = STRIKE[icon];
    let pointerX: number | null = null;
    let hot = false;
    let timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const clearTimers = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const phase = (p: "rest" | "wind" | "strike") => {
      el.dataset.phase = p;
    };
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

    // One strike: letters nearest the cursor (or the icon, without one) move most.
    const knock = () => {
      if (!dx && !dy) return;
      const origin = pointerX ?? el.querySelector(".pxb__icon")!.getBoundingClientRect().right;
      el.classList.add("is-knock");
      letters.forEach((l, i) => {
        if (l.textContent === " ") return;
        const r = l.getBoundingClientRect();
        const w = 0.3 + 0.7 * Math.exp(-Math.abs(r.left + r.width / 2 - origin) / 26);
        const push = (2 + Math.random() * 3) * w;
        const side = (Math.random() - 0.5) * 2 * w;
        const p = pos[i];
        p.x = clamp(p.x * 0.55 + dx * push + dy * side, MAX_SHIFT);
        p.y = clamp(p.y * 0.55 + dy * push + dx * side, MAX_SHIFT);
        p.r = clamp(p.r * 0.5 + (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 9) * w, MAX_TURN);
        // Whole pixels and whole degrees keep the type crisp, like set type knocked askew.
        l.style.setProperty("--x", `${Math.round(p.x)}px`);
        l.style.setProperty("--y", `${Math.round(p.y)}px`);
        l.style.setProperty("--r", `${Math.round(p.r)}deg`);
      });
      later(() => el.classList.remove("is-knock"), 90);
    };

    const settle = () => {
      pos.forEach((p) => Object.assign(p, { x: 0, y: 0, r: 0 }));
      letters.forEach((l) => {
        l.style.removeProperty("--x");
        l.style.removeProperty("--y");
        l.style.removeProperty("--r");
      });
    };

    const strike = (wind: number) => {
      phase("wind");
      later(() => {
        phase("strike");
        later(knock, HIT);
        later(() => phase("rest"), HIT + 50);
      }, wind);
    };

    const loop = () => {
      if (!hot) return;
      strike(WIND);
      later(loop, CYCLE);
    };

    const blink = () => {
      el.classList.add("is-blink");
      later(() => el.classList.remove("is-blink"), 130);
    };

    // ── Pointer (mouse and pen) ──
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hot = true;
      pointerX = e.clientX;
      clearTimers();
      if (icon === "eyes") blink();
      else later(loop, 40);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") pointerX = e.clientX;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hot = false;
      pointerX = null;
      clearTimers();
      phase("rest");
      el.classList.remove("is-knock");
      settle();
    };

    // ── Touch and keyboard: one strike, then home ──
    const once = (x: number | null) => {
      if (hot) return;
      clearTimers();
      pointerX = x;
      if (icon === "eyes") {
        blink();
        return;
      }
      strike(200);
      later(() => {
        pointerX = null;
        settle();
      }, 200 + HIT + 520);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch") once(e.clientX);
    };
    const focus = () => {
      if (el.matches(":focus-visible")) once(null);
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("focus", focus);

    // ── Eyes follow the cursor while the button is on screen ──
    const eyes = Array.from(el.querySelectorAll<SVGGElement>(".pxb__eye"));
    let raf = 0;
    let last: [number, number] | null = null;
    const look = () => {
      raf = 0;
      if (!last) return;
      const [x, y] = last;
      eyes.forEach((eye) => {
        const r = eye.getBoundingClientRect();
        const ex = x - (r.left + r.width / 2);
        const ey = y - (r.top + r.height / 2);
        const d = Math.hypot(ex, ey) || 1;
        // One pixel of travel each way, only once the cursor is clearly to a side.
        const px = Math.abs(ex / d) > 0.38 ? Math.sign(ex) : 0;
        const py = Math.abs(ey / d) > 0.38 ? Math.sign(ey) : 0;
        eye.style.setProperty("--px", `${px}px`);
        eye.style.setProperty("--py", `${py}px`);
      });
    };
    const track = (e: PointerEvent) => {
      last = [e.clientX, e.clientY];
      if (!raf) raf = requestAnimationFrame(look);
    };
    let tracking = false;
    const setTracking = (on: boolean) => {
      if (on === tracking) return;
      tracking = on;
      if (on) window.addEventListener("pointermove", track, { passive: true });
      else window.removeEventListener("pointermove", track);
    };

    // On screen: eyes start watching; on touch screens every button greets once.
    let greeted = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (icon === "eyes" && fine) setTracking(e.isIntersecting);
        if (e.isIntersecting && !fine && !greeted && e.intersectionRatio > 0.9) {
          greeted = true;
          later(() => once(null), 350);
        }
      },
      { threshold: [0, 0.9] },
    );
    io.observe(el);

    // Idle blink for the eyes, at an uneven pace.
    let idle = 0;
    if (icon === "eyes") {
      const next = () => {
        idle = window.setTimeout(() => {
          if (!hot) blink();
          next();
        }, 3200 + Math.random() * 2600);
      };
      next();
    }

    return () => {
      clearTimers();
      clearTimeout(idle);
      cancelAnimationFrame(raf);
      setTracking(false);
      io.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("focus", focus);
    };
  }, [icon]);

  const inner = (
    <>
      <span className="pxb__icon" aria-hidden="true">
        <span className="pxb__idle">
          <Glyph icon={icon} />
        </span>
      </span>
      <span className="pxb__label" aria-hidden="true">
        {/* Letters are grouped by word, so a label that has to wrap (narrow
            phones, large system text) breaks between words, never inside one.
            --i keeps counting across words for the letter-knock timing. */}
        {(() => {
          let n = 0;
          return children.split(" ").map((word, w) => (
            <span key={w}>
              {w > 0 && " "}
              <span className="pxb__w">
                {Array.from(word).map((c) => {
                  const i = n++;
                  return (
                    <span key={i} className="pxb__l" style={{ ["--i" as string]: i }}>
                      {c}
                    </span>
                  );
                })}
              </span>
            </span>
          ));
        })()}
      </span>
    </>
  );
  const cls = `pxb pxb--${size} pxb--${icon} ${className}`.trim();
  if (!href) {
    return (
      <button ref={ref} type={type} className={cls} data-phase="rest" aria-label={children} disabled={disabled} onClick={onClick} {...aria}>
        {inner}
      </button>
    );
  }
  return (
    <a
      ref={ref}
      href={href}
      className={cls}
      data-phase="rest"
      aria-label={children}
      onClick={onClick}
      {...aria}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {inner}
    </a>
  );
}
