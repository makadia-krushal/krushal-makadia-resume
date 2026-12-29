"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

/* The interactive parts of the Laracon India 2026 case study, Version 2. */

const src = (n: string) => `/images/laracon/${n}.webp`;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The hero stamp: it leans a little toward the pointer, like paper lifted at one edge. */
export function HeroStamp({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || calm()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 16).toFixed(2)}deg`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };
  return (
    <div ref={ref} className="l2-hero__tilt" onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  );
}

/** Five empty stamp slots that fill as each stage is reached. Each one is a link to its stage. */
export function StampRail({ stages }: { stages: { id: string; title: string }[] }) {
  const [at, setAt] = useState(-1); // the furthest-down stage above the middle of the screen
  const [on, setOn] = useState(false);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = window.innerHeight * 0.6;
      const tops = stages.map((s) => document.getElementById(s.id)?.getBoundingClientRect());
      setAt(tops.reduce((n, r, i) => (r && r.top < mid ? i : n), -1));
      const first = tops[0];
      const last = tops[tops.length - 1];
      setOn(!!first && !!last && first.top < mid && last.bottom > window.innerHeight * 0.7);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [stages]);

  return (
    <nav className={`l2-rail${on ? " is-on" : ""}`} aria-label="Stages of the project">
      <ol>
        {stages.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className={i <= at ? "is-in" : undefined} aria-current={i === at ? "step" : undefined} tabIndex={on ? undefined : -1}>
              <span className="sr-only">{s.title}</span>
              <i aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
      <span className="l2-rail__now" aria-hidden="true">
        {stages[at]?.title}
      </span>
    </nav>
  );
}

const INKS = [
  { name: "Orange", ground: "#ff9933", dark: false },
  { name: "Paper", ground: "#f7f8fa", dark: false },
  { name: "Ink", ground: "#1c1b1a", dark: true },
];

/** The identity's elephant on each of its three colours: choose one and it is stamped again. */
export function Inks() {
  const [i, setI] = useState(0);
  const ink = INKS[i];
  return (
    <div className="l2-inks">
      <div className="l2-inks__sheet" style={{ "--ground": ink.ground } as CSSProperties}>
        <Image
          key={ink.name}
          className={ink.dark ? "is-dark" : undefined}
          src={src("elephant-mark")}
          alt="The identity's elephant, drawn in fine ornamental linework with the Laravel mark on its saddle cloth."
          width={1000}
          height={936}
          sizes="(max-width: 800px) 80vw, 46vw"
        />
      </div>
      <div className="l2-inks__pick" role="group" aria-label="Identity colours">
        {INKS.map((k, n) => (
          <button key={k.name} type="button" aria-pressed={n === i} onClick={() => setI(n)}>
            <i style={{ background: k.ground }} aria-hidden="true" />
            {k.name}
          </button>
        ))}
      </div>
    </div>
  );
}

type Pic = { n: string; w: number; h: number; alt: string };
const KIT: { name: string; look: string; pics: Pic[] }[] = [
  {
    name: "T-shirts",
    look: "four",
    pics: [
      { n: "tee-artisan", w: 1600, h: 1292, alt: "Black attendee T-shirt, front and back, with the Artisan elephant print." },
      { n: "tee-volunteer", w: 1600, h: 1292, alt: "Yellow volunteer T-shirt, front and back." },
      { n: "tee-ship", w: 1600, h: 1292, alt: "Black T-shirt with the elephant inside a stamp outline." },
      { n: "tee-crew", w: 1600, h: 1292, alt: "Black crew T-shirt with a stamped elephant on the back." },
    ],
  },
  {
    name: "Badges",
    look: "row",
    pics: ["attendee", "speaker", "crew", "volunteer"].map((b) => ({ n: `badge-${b}`, w: 640, h: 933, alt: `The ${b} badge.` })),
  },
  { name: "Lanyard", look: "bands", pics: [{ n: "lanyard", w: 3200, h: 146, alt: "The black lanyard, with the wordmark and elephant repeating along it." }] },
  {
    name: "Tote bags",
    look: "pair",
    pics: [
      { n: "tote-story", w: 1600, h: 1200, alt: "Tote bag printed with a four-panel illustration of the conference." },
      { n: "tote-elephant", w: 1600, h: 1200, alt: "Tote bag printed with the identity's elephant." },
    ],
  },
  { name: "Passport", look: "one", pics: [{ n: "passport", w: 1600, h: 1000, alt: "The event passport, opened flat: sponsors on one side, the wordmark on the other." }] },
  { name: "Mouse pad", look: "one", pics: [{ n: "mousepad", w: 1000, h: 868, alt: "Black mouse pad with the elephant and the wordmark." }] },
  { name: "Certificate", look: "one", pics: [{ n: "certificate", w: 1600, h: 1131, alt: "Certificate of recognition with the elephant stamp." }] },
];

/** Everything made for the event, one thing on the table at a time. */
export function Kit() {
  const [at, setAt] = useState(0);
  return (
    <div className="l2-kit">
      <div className="l2-kit__table">
        {KIT.map((k, i) => (
          <div key={k.name} className={`l2-kit__item l2-kit__item--${k.look}${i === at ? " is-on" : ""}`} aria-hidden={i !== at}>
            {k.pics.map((p) => (
              <Image key={p.n} src={src(p.n)} alt={p.alt} width={p.w} height={p.h} sizes={k.look === "one" || k.look === "bands" ? "(max-width: 800px) 94vw, 60vw" : "(max-width: 800px) 48vw, 32vw"} />
            ))}
            {k.look === "bands" && [1, 2].map((n) => <Image key={n} src={src("lanyard")} alt="" width={3200} height={146} sizes="60vw" />)}
          </div>
        ))}
      </div>
      <ul className="l2-kit__list">
        {KIT.map((k, i) => (
          <li key={k.name}>
            <button type="button" className="display" aria-pressed={i === at} onClick={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
              {k.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
