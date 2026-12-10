import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { highgrove as c, screens, type Shot } from "@/content/highgrove";
import { CaseVideo } from "./CaseVideo";
import { PxButton } from "./PxButton";
import "./HighgroveCase.css";

/*
 * The Highgrove Beds case study, kept short: hero, challenge, role & process,
 * the solution (key screens + decisions), and the outcome.
 *
 * Screens sit in a light browser frame. Motion uses the site's ScrollFX:
 * anything with data-reveal gets .in when it scrolls into view, and the CSS
 * turns that into a rise for text and a wipe for screens. All of it switches
 * off for reduced motion.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** A screen in a minimal browser frame: a thin top bar with three square dots and a label. */
function Browser({ shot, label, sizes, children }: { shot?: Shot; label: string; sizes: string; children?: ReactNode }) {
  return (
    <div className="hgc-browser">
      <div className="hgc-browser__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{label}</span>
      </div>
      <div className="hgc-browser__screen">
        {children ?? (shot && <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} />)}
      </div>
    </div>
  );
}

/** Section label: a number and a short name, over a hairline. */
function Label({ n, ink, children }: { n: number; ink?: boolean; children: ReactNode }) {
  return (
    <p className={`hgc-label mono${ink ? " hgc-label--ink" : ""}`} data-reveal>
      <span>{pad(n)}</span>
      {children}
    </p>
  );
}

export function HighgroveCase() {
  const { hero, challenge, approach, solution, outcome } = c;
  return (
    <article className="hgc">
      {/* 01 · Hero */}
      <header className="hgc-hero">
        <PxButton size="s" className="case__back" href="/portfolio" icon="arrow-left">
          all work
        </PxButton>
        <p className="mono hgc-hero__kicker">{hero.kicker}</p>
        <h1 className="display hgc-hero__title">
          <span>{hero.title}</span>
          <em>{hero.line}</em>
        </h1>
        <div className="hgc-hero__row">
          <p className="hgc-hero__summary">{hero.summary}</p>
          <dl className="hgc-meta">
            {hero.meta.map(([k, v]) => (
              <div key={k}>
                <dt className="mono">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* The intro video on a laptop drawn in CSS: lid with bezel and camera, a 16:9 screen
            that matches the 1280×720 video exactly (no crop), and an aluminium base. */}
        <figure className="hgc-hero__visual">
          <div className="hgc-laptop">
            <div className="hgc-laptop__lid">
              <span className="hgc-laptop__cam" aria-hidden="true" />
              <div className="hgc-laptop__screen">
                <CaseVideo {...hero.video} className="hgc-video" />
              </div>
            </div>
            <div className="hgc-laptop__base" aria-hidden="true">
              <i />
            </div>
          </div>
        </figure>
      </header>

      {/* 02 · Challenge: heading left, the number and three challenges right */}
      <section className="hgc-sec hgc-m" aria-labelledby="hgc-challenge">
        <Label n={2}>The challenge</Label>
        <div className="hgc-m__grid">
          <div className="hgc-m__side">
            <h2 id="hgc-challenge" className="display hgc-h2" data-reveal>
              {challenge.heading}
            </h2>
          </div>
          <div>
            <p className="hgc-lead" data-reveal style={d(1)}>
              {challenge.lead}
            </p>
            <p className="hgc-m__stat" data-reveal style={d(2)}>
              <strong className="display">{challenge.stat}</strong>
              <span className="mono">{challenge.statLabel}</span>
            </p>
            <ol className="hgc-m__list">
              {challenge.notes.map((n, i) => (
                <li key={n.title} data-reveal style={d(i)}>
                  <span className="mono">{pad(i + 1)}</span>
                  <h3>{n.title}</h3>
                  <p>{n.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 03 · Role & process */}
      <section className="hgc-sec" aria-labelledby="hgc-approach">
        <Label n={3}>Role & process</Label>
        <div className="hgc-split">
          <h2 id="hgc-approach" className="display hgc-h2" data-reveal>
            {approach.heading}
          </h2>
          <p className="hgc-lead" data-reveal style={d(1)}>
            {approach.lead}
          </p>
        </div>
        <ol className="hgc-steps">
          {approach.steps.map((s, i) => (
            <li key={s.title} data-reveal style={d(i)}>
              <span className="hgc-steps__no mono">{pad(i + 1)}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 04 · Solution: two screens side by side, then the decisions in a quiet grid */}
      <section className="hgc-sec hgc-m" aria-labelledby="hgc-solution">
        <Label n={4}>The solution</Label>
        <div className="hgc-split hgc-split--wide">
          {/* Two set lines; each stays whole so the heading never runs to three */}
          <h2 id="hgc-solution" className="display hgc-h2 hgc-h2--2l" data-reveal>
            {solution.headingLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="hgc-lead" data-reveal style={d(1)}>
            {solution.intro}
          </p>
        </div>
        <div className="hgc-m__shots">
          <figure>
            <div className="hgc-reveal" data-reveal>
              <Browser shot={screens.configurator} label="Orders · Configure full set" sizes="(max-width: 900px) 92vw, 50vw" />
            </div>
            <figcaption className="hgc-cap" data-reveal>
              <b className="mono">A</b>
              {solution.configure}
            </figcaption>
          </figure>
          <figure>
            <div className="hgc-reveal" data-reveal style={d(2)}>
              <Browser shot={screens.review} label="Orders · Place order" sizes="(max-width: 900px) 92vw, 50vw" />
            </div>
            <figcaption className="hgc-cap" data-reveal style={d(2)}>
              <b className="mono">B</b>
              {solution.review}
            </figcaption>
          </figure>
        </div>
        <ol className="hgc-m__decisions">
          {solution.decisions.map((it, i) => (
            <li key={it.title} data-reveal style={d(i)}>
              <span className="mono">{pad(i + 1)}</span>
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 05 · Outcome: one sentence, three results, a short reflection */}
      <section className="hgc-sec hgc-m" aria-labelledby="hgc-outcome">
        <Label n={5}>Outcome</Label>
        <h2 id="hgc-outcome" className="hgc-m__statement" data-reveal>
          {outcome.statement}
        </h2>
        <ul className="hgc-m__results">
          {outcome.points.map((p, i) => (
            <li key={p.title} data-reveal style={d(i)}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
        <div className="hgc-m__close">
          <p className="hgc-m__reflect" data-reveal>
            {outcome.reflection}
          </p>
          <p className="hgc-m__note mono" data-reveal style={d(1)}>
            {outcome.note}
          </p>
        </div>
      </section>
    </article>
  );
}
