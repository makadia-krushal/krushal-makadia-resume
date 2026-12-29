import Image from "next/image";
import type { CSSProperties } from "react";
import type { CaseStudy } from "@/content/caseStudies";
import type { Project } from "@/content/profile";
import { PxButton } from "../PxButton";
import { HeroStamp, Inks, Kit, StampRail } from "./Parts";
import "./LaraconV2.css";

/*
 * Laracon India 2026, Version 2: "Stamped".
 *
 * The event's identity is built on postage stamps and it gave its attendees a
 * passport, so the page is one: each stage of the project is an entry that gets
 * its stamp when you arrive. Words come from content/caseStudies.ts and
 * content/profile.ts; pictures are the event's own (public/images/laracon).
 * Version 1 (../LaraconCase.tsx) is untouched.
 */

const src = (n: string) => `/images/laracon/${n}.webp`;
const d = (n: number) => ({ "--d": n }) as CSSProperties;
const SPEAKERS = [1, 2, 3, 4, 5, 6];

/** The round postmark from the event's stamps, drawn as live text on a circle. */
function Postmark({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg className={`l2-mark ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id={id} d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
      </defs>
      <circle cx="100" cy="100" r="94" />
      <circle cx="100" cy="100" r="60" />
      <text>
        <textPath href={`#${id}`} textLength="455">
          LARACON.IN · 2026 · AHMEDABAD · INDIA ·
        </textPath>
      </text>
    </svg>
  );
}

export function LaraconV2({ study, project }: { study: CaseStudy; project: Project }) {
  const block = <T extends CaseStudy["blocks"][number]["type"]>(type: T) => study.blocks.find((b) => b.type === type) as Extract<CaseStudy["blocks"][number], { type: T }>;
  const brief = block("text");
  const own = block("list").items;
  const steps = block("steps").steps;
  const ids = ["concept", "identity", "website", "collateral", "venue"];
  const stages = steps.map((s, i) => ({ id: ids[i], title: s.title }));

  /** A stage's name and line, with the postmark that lands on it. */
  const entry = (i: number) => (
    <header className="l2-entry">
      <h2 id={`${ids[i]}-h`} className="display" data-reveal>
        {steps[i].title}
      </h2>
      <p data-reveal style={d(1)}>
        {steps[i].body}
      </p>
      {ids[i] === "website" && project.link && (
        <div className="l2-entry__live" data-reveal style={d(2)}>
          <PxButton href={project.link.href} icon="eyes" external>
            {project.link.label}
          </PxButton>
        </div>
      )}
      <div className="l2-entry__mark" data-reveal>
        <Postmark id={`pm-${ids[i]}`} />
      </div>
    </header>
  );

  return (
    <article className="l2">
      <header className="l2-hero">
        <PxButton size="s" className="l2-hero__back" href="/portfolio" icon="arrow-left">
          all work
        </PxButton>
        <h1 className="display l2-hero__title">
          <span>Laracon</span> <span>India 2026</span>
        </h1>
        <HeroStamp>
          <div className="l2-stamp l2-hero__stamp">
            <div>
              <Image src={src("elephant-mark")} alt="The Laracon India 2026 stamp: an ornamental elephant printed on orange." width={1000} height={936} sizes="(max-width: 800px) 70vw, 34vw" priority />
            </div>
          </div>
          <Postmark id="pm-hero" className="l2-hero__mark" />
        </HeroStamp>
      </header>

      <section className="l2-open" aria-label="Overview">
        <p className="display l2-open__line">
          {`${study.headline.before} ${study.headline.mark}`.split(" ").map((w, i, all) => (
            <span key={i} style={{ "--i": i / all.length } as CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>
        <p className="l2-open__dek" data-reveal>
          {study.dek}
        </p>
        <dl className="l2-facts" data-reveal>
          {[
            ["Role", project.role],
            ["Platform", project.platform],
            ["Sector", project.sector],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="l2-facts__status">
            <dt>Status</dt>
            <dd>
              <span className="display">{project.status}</span>
            </dd>
          </div>
        </dl>
      </section>

      <StampRail stages={stages} />

      <section id="concept" className="l2-sec" aria-labelledby="concept-h">
        {entry(0)}
        <div className="l2-brief">
          <p data-reveal>{brief.body[1]}</p>
          <ul>
            {own.map((o, i) => (
              <li key={o.body} data-reveal style={d(i)}>
                <b className="display">{o.title?.replace(/\.$/, "")}</b>
                <span>{o.body}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="identity" className="l2-sec" aria-labelledby="identity-h">
        {entry(1)}
        <Inks />
      </section>

      <section id="website" className="l2-sec l2-web" aria-labelledby="website-h">
        {entry(2)}
        <div className="l2-web__pic">
          <Image src={src("website")} alt="The Laracon India 2026 website on a desktop monitor: the hero announces the dates in Ahmedabad beside an elephant stamp." width={2000} height={1344} sizes="100vw" />
        </div>
      </section>

      <section id="collateral" className="l2-sec" aria-labelledby="collateral-h">
        {entry(3)}
        <Kit />
        <ul className="l2-album" tabIndex={0} aria-label="Speaker announcement creatives, scrolls sideways">
          {SPEAKERS.map((n) => (
            <li key={n} className="l2-stamp">
              <Image src={src(`speaker-${n}`)} alt={`Speaker announcement creative ${n} of 6, with a portrait set in an orange stamp.`} width={960} height={540} sizes="(max-width: 800px) 82vw, 44vw" />
            </li>
          ))}
        </ul>
      </section>

      <section id="venue" className="l2-sec l2-venue" aria-labelledby="venue-h">
        {entry(4)}
        <div className="l2-venue__open">
          <Image src={src("stage-group")} alt="The Laracon India 2026 stage: a group standing before the LARACON.IN screen and the I love Laravel letters." width={2160} height={1437} sizes="100vw" />
        </div>
        <div className="l2-venue__pair">
          <Image data-reveal src={src("curtain")} alt="A printed stage curtain listing the platinum and gold sponsors between ornamental borders." width={900} height={2250} sizes="(max-width: 800px) 40vw, 24vw" />
          <Image data-reveal style={d(1)} src={src("stage-screen")} alt="The main stage with LARACON.IN across the screen behind a speaker." width={2000} height={1331} sizes="(max-width: 800px) 94vw, 66vw" />
          <Image data-reveal style={d(1)} src={src("stage-audience")} alt="A packed auditorium at Laracon India, attendees wearing event lanyards." width={1600} height={1064} sizes="(max-width: 800px) 94vw, 40vw" />
        </div>
      </section>
    </article>
  );
}
