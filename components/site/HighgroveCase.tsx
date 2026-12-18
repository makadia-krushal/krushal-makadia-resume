import type { CSSProperties, ReactNode } from "react";
import { highgrove as c, screens } from "@/content/highgrove";
import Image from "next/image";
import { PxButton } from "./PxButton";
import { HgNav } from "./HgNav";
import { HgShowcase, type ShowcaseItem } from "./HgShowcase";
import "./HighgroveCase.css";

/*
 * The Highgrove Beds case study, laid out as a product story:
 *
 *   hero         centred title over the portal shown on a tablet
 *   intro        the line and summary side by side, then the facts as a row
 *   section bar  sticky, marks the section being read
 *   01 challenge an ink band (heading, 700,000+, context), then three cards
 *   02 process   centred heading and role, five numbered step cards
 *   03 solution  an ink band: the four decisions as tabs, each with its screen
 *   04 outcome   the statement, the reflection as a quote, three results
 *
 * Motion uses the site's ScrollFX: anything with data-reveal gets .in when it
 * scrolls into view (text rises, bands open). All of it switches off for
 * reduced motion.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const d = (n: number) => ({ "--d": n }) as CSSProperties;

const sections = [
  { id: "challenge", label: "The challenge" },
  { id: "process", label: "Role & process" },
  { id: "solution", label: "The solution" },
  { id: "outcome", label: "Outcome" },
];

/** Section label: number and name, as in the section bar. */
function Label({ n, children }: { n: number; children: ReactNode }) {
  return (
    <p className="hgc-label mono" data-reveal>
      <span>{pad(n)}</span>
      {children}
    </p>
  );
}

/* Small pixel icons for the three challenge cards, drawn on a 5 x 5 grid:
   options (stacked layers), price (a tag), repetitive work (a loop). */
const ICONS: Record<number, string[]> = {
  0: ["11111", "00000", "11111", "00000", "11111"],
  1: ["11100", "11110", "11011", "01111", "00111"],
  2: ["01110", "10001", "10101", "10001", "01110"],
};
function PxIcon({ i }: { i: number }) {
  return (
    <span className="hgc-px" aria-hidden="true">
      {ICONS[i].join("").split("").map((v, k) => (
        <i key={k} className={v === "1" ? "on" : undefined} />
      ))}
    </span>
  );
}

export function HighgroveCase() {
  const { hero, challenge, approach, solution, outcome } = c;
  const [role, company] = [hero.meta[1][1], hero.meta[2][1]];

  // Each decision with its screen; the two flow captions ride along on their screens.
  const captions: Partial<Record<keyof typeof screens, string>> = {
    configurator: solution.configure,
    review: solution.review,
  };
  const showcase: ShowcaseItem[] = solution.decisions.map((it) => ({
    title: it.title,
    body: it.body,
    where: it.where,
    shot: screens[it.shot],
    caption: captions[it.shot],
  }));

  return (
    <article className="hgc">
      {/* Hero: centred title, then the portal on a tablet, as one framed plate */}
      <header className="hgc-hero">
        <PxButton size="s" className="case__back" href="/portfolio" icon="arrow-left">
          all work
        </PxButton>
        <p className="mono hgc-hero__kicker">{hero.kicker}</p>
        <h1 className="display hgc-hero__title">{hero.title}</h1>
        <p className="hgc-hero__sub">
          {hero.subtitle.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        {/* The image keeps its own 16:9 shape; it opens from the centre on load. */}
        <figure className="hgc-hero__visual">
          <div className="hgc-hero__plate">
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              width={hero.image.width}
              height={hero.image.height}
              sizes="(max-width: 1440px) 100vw, 1440px"
              quality={90}
              priority
            />
          </div>
          <figcaption className="hgc-hero__cap mono">
            <span>{hero.image.where}</span>
            <span>{hero.image.caption}</span>
          </figcaption>
        </figure>
      </header>

      {/* Intro: the line left, the summary right, then the facts as one row */}
      <section className="hgc-intro" aria-label="Overview">
        <div className="hgc-intro__row">
          <p className="display hgc-intro__line" data-reveal>
            {hero.line}
          </p>
          <p className="hgc-intro__summary" data-reveal style={d(1)}>
            {hero.summary}
          </p>
        </div>
        <dl className="hgc-facts">
          {hero.meta.map(([k, v], i) => (
            <div key={k} data-reveal style={d(i)}>
              <dt className="mono">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <HgNav items={sections} />

      {/* 01 · Challenge: an ink band, then the three challenges as cards */}
      <section id="challenge" className="hgc-sec" aria-labelledby="hgc-challenge">
        <div className="hgc-band" data-reveal>
          <Label n={1}>The challenge</Label>
          <div className="hgc-why">
            <div>
              <h2 id="hgc-challenge" className="display hgc-h2" data-reveal>
                {challenge.heading}
              </h2>
              <p className="hgc-why__stat" data-reveal style={d(1)}>
                <strong className="display" data-count data-to="700" data-suffix=",000+">
                  {challenge.stat}
                </strong>
                <span className="mono">{challenge.statLabel}</span>
              </p>
            </div>
            <p className="hgc-why__lead" data-reveal style={d(2)}>
              {challenge.lead}
            </p>
          </div>
        </div>
        <ol className="hgc-cards">
          {challenge.notes.map((n, i) => (
            <li key={n.title} className="hgc-card" data-reveal style={d(i)}>
              <div className="hgc-card__top">
                <PxIcon i={i} />
                <span className="mono">{pad(i + 1)}</span>
              </div>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 02 · Role & process: centred heading and role, then five step cards */}
      <section id="process" className="hgc-sec" aria-labelledby="hgc-approach">
        <div className="hgc-center">
          <Label n={2}>Role &amp; process</Label>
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
              <span className="hgc-steps__no display">{pad(i + 1)}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 · Solution: an ink band with the decisions as tabs and their screens */}
      <section id="solution" className="hgc-sec" aria-labelledby="hgc-solution">
        <div className="hgc-band" data-reveal>
          <div className="hgc-center">
            <Label n={3}>The solution</Label>
            <h2 id="hgc-solution" className="display hgc-h2 hgc-h2--2l" data-reveal>
              {solution.headingLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <p className="hgc-lead" data-reveal style={d(1)}>
              {solution.intro}
            </p>
          </div>
          <div className="hgc-band__stage" data-reveal style={d(2)}>
            <HgShowcase items={showcase} />
          </div>
        </div>
      </section>

      {/* 04 · Outcome: the statement, then the reflection as a quote beside the results */}
      <section id="outcome" className="hgc-sec hgc-out" aria-labelledby="hgc-outcome">
        <div className="hgc-center">
          <Label n={4}>Outcome</Label>
          <h2 id="hgc-outcome" className="hgc-out__statement" data-reveal>
            {outcome.statement}
          </h2>
        </div>
        <div className="hgc-out__grid">
          <figure className="hgc-out__quote" data-reveal>
            <span className="hgc-out__qmark" aria-hidden="true" />
            <blockquote>
              <p>{outcome.reflection}</p>
            </blockquote>
            <figcaption>
              <b>Krushal Makadia</b>
              <span className="mono">
                {role}, {company}
              </span>
            </figcaption>
          </figure>
          <ol className="hgc-out__results">
            {outcome.points.map((p, i) => (
              <li key={p.title} data-reveal style={d(i + 1)}>
                <span className="mono">{pad(i + 1)}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="hgc-out__note mono" data-reveal>
          <i aria-hidden="true" />
          {outcome.note}
        </p>
      </section>
    </article>
  );
}
