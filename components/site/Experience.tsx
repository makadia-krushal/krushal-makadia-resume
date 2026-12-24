"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { journey } from "@/content/profile";
import { PxButton } from "./PxButton";
import "./Experience.css";

/*
 * The career timeline on the About page: the title stays put on the left while
 * the chapters scroll past on the right. A rail of pixels fills with the
 * scroll, and the chapter at the reading line is lit.
 * Without JS or with reduced motion every chapter simply shows at full strength.
 */

export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const measure = () => {
      raf = 0;
      // The reading line sits a little above the middle of the screen.
      const line = window.innerHeight * 0.55;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--p", String(Math.min(1, Math.max(0, (line - box.top) / box.height))));
      let now = 0;
      Array.from(el.children).forEach((child, i) => {
        if (child.getBoundingClientRect().top < line) now = i;
      });
      setActive(now);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    setLive(!calm);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="journey" className="ab__ch xp" aria-labelledby="journey-title">
      <div className="xp__side">
        <h2 id="journey-title" className="display xp__title" data-reveal>
          From fixing pixels to shaping the bigger picture.
        </h2>

        <PxButton href="/contact" icon="arrow-right">
          let&rsquo;s talk
        </PxButton>
      </div>

      <ol ref={list} className={`xp__list${live ? " is-live" : ""}`}>
        {journey.map((m, i) => (
          <li key={`${m.when}-${m.org}`} className="xp__item" data-active={i === active} data-past={i <= active} data-reveal>
            <h3 className="display xp__org">{m.org}</h3>
            <div className="xp__row">
              <p className="xp__role">
                {m.role.replace("\n", " ")}
                {m.place && <span>{m.place}</span>}
              </p>
              <span className="xp__when">{m.when}</span>
            </div>
            <ul className="xp__points">
              {m.featured && (
                <li className="xp__feature">
                  <strong>{m.featured.lead}</strong> {m.featured.text}
                </li>
              )}
              {m.points.map((pt, k) => (
                <li key={pt} style={{ "--k": k } as CSSProperties}>
                  {pt}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
