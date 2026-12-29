"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* The moving parts of the Laracon India 2026 case study, Version 3. */

const src = (n: string) => `/images/laracon/${n}.webp`;
const CALM = "(prefers-reduced-motion: reduce)";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * The hero pass on its strap: a real pendulum. It swings to rest on load, sways
 * a little with the scroll, and can be pulled aside and let go. The loop stops
 * once it hangs still. With reduced motion it simply hangs.
 */
export function Pendulum({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(CALM).matches) return;
    let a = 15; // degrees, clockwise
    let v = 0;
    let raf = 0;
    let last = 0;
    let grab: { id: number; off: number } | null = null;
    let y0 = window.scrollY;

    const paint = () => el.style.setProperty("--a", `${a.toFixed(3)}deg`);
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      if (!grab) {
        v += (-15 * a - 1.05 * v) * dt;
        a += v * dt;
      }
      paint();
      if (!grab && Math.abs(a) < 0.02 && Math.abs(v) < 0.05) {
        a = v = 0;
        raf = 0;
        paint();
      } else raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    // Where the pointer is, as an angle around the point the strap hangs from.
    const angle = (e: PointerEvent) => {
      const r = el.parentElement!.getBoundingClientRect();
      return (-Math.atan2(e.clientX - (r.left + r.width / 2), Math.max(40, e.clientY - r.top)) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      grab = { id: e.pointerId, off: a - angle(e) };
      v = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-held");
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const next = clamp(angle(e) + grab.off, -38, 38);
      v = clamp((next - a) * 30, -160, 160);
      a = next;
    };
    const up = () => {
      grab = null;
      el.classList.remove("is-held");
      wake();
    };
    const scroll = () => {
      const dy = window.scrollY - y0;
      y0 = window.scrollY;
      if (y0 > window.innerHeight || grab) return;
      v = clamp(v + dy * 0.09, -60, 60);
      wake();
    };
    wake();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <div ref={ref} className="l3-pend">
      {children}
    </div>
  );
}

type Thing = { n: string; w: number; h: number; name: string; alt: string; size: "s" | "m" | "l" };
const THINGS: Thing[] = [
  { n: "tee-artisan", w: 1600, h: 1292, size: "l", name: "Attendee T-shirt", alt: "Black attendee T-shirt, front and back, with the Artisan elephant print." },
  { n: "badge-attendee", w: 640, h: 933, size: "s", name: "Attendee badge", alt: "Attendee badge with an orange band." },
  { n: "tote-elephant", w: 1600, h: 1200, size: "l", name: "Tote bag", alt: "Tote bag printed with the identity's elephant." },
  { n: "badge-speaker", w: 640, h: 933, size: "s", name: "Speaker badge", alt: "Speaker badge with a blue band." },
  { n: "tee-volunteer", w: 1600, h: 1292, size: "l", name: "Volunteer T-shirt", alt: "Yellow volunteer T-shirt, front and back." },
  { n: "mousepad", w: 1000, h: 868, size: "m", name: "Mouse pad", alt: "Black mouse pad with the elephant and the wordmark." },
  { n: "badge-crew", w: 640, h: 933, size: "s", name: "Crew badge", alt: "Crew badge with a purple band." },
  { n: "tee-crew", w: 1600, h: 1292, size: "l", name: "Crew T-shirt", alt: "Black crew T-shirt with a stamped elephant on the back." },
  { n: "passport", w: 1600, h: 1000, size: "m", name: "Event passport", alt: "The event passport, opened flat: sponsors on one side, the wordmark on the other." },
  { n: "badge-volunteer", w: 640, h: 933, size: "s", name: "Volunteer badge", alt: "Volunteer badge with a pink band." },
  { n: "tote-story", w: 1600, h: 1200, size: "l", name: "Story tote", alt: "Tote bag printed with a four-panel illustration of the conference." },
  { n: "certificate", w: 1600, h: 1131, size: "m", name: "Certificate", alt: "Certificate of recognition with the elephant stamp." },
];

/**
 * Everything made for the event, hanging from one strap. On wide screens the
 * page's own scroll pulls the strap sideways and each piece swings with the
 * pull. On phones, or with reduced motion, it is a strip you swipe.
 */
export function Rail({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 900px) and (min-height: 560px)");
    const calm = window.matchMedia(CALM);
    const pick = () => setPinned(wide.matches && !calm.matches);
    pick();
    wide.addEventListener("change", pick);
    calm.addEventListener("change", pick);
    return () => {
      wide.removeEventListener("change", pick);
      calm.removeEventListener("change", pick);
    };
  }, []);

  useEffect(() => {
    const box = root.current;
    const line = track.current;
    if (!pinned || !box || !line) return;
    const items = Array.from(line.querySelectorAll<HTMLElement>("li"));
    // Each piece has its own weight, so they never swing in step.
    const s = items.map((_, i) => ({ a: 0, v: 0, k: 26 + ((i * 7) % 5) * 5, pull: 0.7 + ((i * 3) % 4) * 0.2 }));
    let travel = 0;
    let raf = 0;
    let last = 0;
    let x0 = 0;

    const measure = () => {
      travel = Math.max(0, line.scrollWidth - document.documentElement.clientWidth);
      box.style.setProperty("--travel", `${travel}px`);
    };
    const at = () => clamp(-box.getBoundingClientRect().top, 0, travel);
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const x = at();
      const speed = clamp((x - x0) / dt, -2600, 2600);
      x0 = x;
      line.style.transform = `translate3d(${-x}px,0,0)`;
      let busy = speed !== 0;
      s.forEach((p, i) => {
        const to = (speed / 2600) * 13 * p.pull;
        p.v += (p.k * (to - p.a) - 3.2 * p.v) * dt;
        p.a += p.v * dt;
        if (Math.abs(p.a) > 0.02 || Math.abs(p.v) > 0.05) busy = true;
        items[i].style.setProperty("--a", `${p.a.toFixed(3)}deg`);
      });
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    measure();
    x0 = at();
    wake();
    ro.observe(line);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      line.style.transform = "";
      box.style.removeProperty("--travel");
      items.forEach((el) => el.style.removeProperty("--a"));
    };
  }, [pinned]);

  return (
    <div ref={root} className={`l3-rail${pinned ? " is-pinned" : ""}`}>
      <div className="l3-rail__view">
        {children}
        <div className="l3-rail__scroll" tabIndex={pinned ? undefined : 0} role="group" aria-label="Event collateral">
          <div ref={track} className="l3-rail__track">
            <span className="l3-rail__strap" aria-hidden="true" />
            <ul>
              {THINGS.map((t, i) => (
                <li key={t.n} className={`l3-hang l3-hang--${t.size}`} style={{ "--drop": `${[34, 78, 20, 56][i % 4]}px` } as React.CSSProperties}>
                  <figure>
                    <Image src={src(t.n)} alt={t.alt} width={t.w} height={t.h} sizes={t.size === "s" ? "(max-width: 899px) 50vw, 24vw" : "(max-width: 899px) 80vw, 44vw"} />
                    <figcaption>{t.name}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
