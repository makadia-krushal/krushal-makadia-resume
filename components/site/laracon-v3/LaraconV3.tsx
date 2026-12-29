import Image from "next/image";
import type { CSSProperties } from "react";
import type { CaseStudy } from "@/content/caseStudies";
import { profile, type Project } from "@/content/profile";
import { PxButton } from "../PxButton";
import { Pendulum, Rail } from "./Parts";
import "./LaraconV3.css";

/*
 * Laracon India 2026, Version 3: "One thread".
 *
 * A lanyard is the one thing everybody at the event wears, so one strap runs
 * through the whole page. The pass hangs from it at the top; it is drawn down
 * and across the page as you scroll; everything made for the event hangs from
 * it; and it ends in the hall, among the people wearing it. The strap is the
 * event's own lanyard artwork, cut to the wordmark and elephant (the full one also
 * carries a sponsor). The hero pass is drawn for this page.
 * Versions 1 and 2 are untouched.
 */

const src = (n: string) => `/images/laracon/${n}.webp`;
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** One length of strap down a section, and (optionally) its turn across the foot of it. */
function Strap({ turn }: { turn?: "left" | "right" }) {
  return (
    <span className="l3-strap" aria-hidden="true">
      <i className="l3-strap__v" />
      {turn && <i className={`l3-strap__h l3-strap__h--${turn}`} />}
    </span>
  );
}

export function LaraconV3({ study, project }: { study: CaseStudy; project: Project }) {
  const block = <T extends CaseStudy["blocks"][number]["type"]>(type: T) => study.blocks.find((b) => b.type === type) as Extract<CaseStudy["blocks"][number], { type: T }>;
  const brief = block("text");
  const own = block("list").items;
  const steps = block("steps").steps;
  const [role, craft] = project.role.split(": ");

  const head = (i: number, id: string) => (
    <header className="l3-head">
      <h2 id={id} className="display">
        {steps[i].title}
      </h2>
      <p>{steps[i].body}</p>
      {id === "l3-web" && project.link && (
        <div className="l3-head__live">
          <PxButton href={project.link.href} icon="eyes" external>
            {project.link.label}
          </PxButton>
        </div>
      )}
    </header>
  );

  return (
    <article className="l3">
      <header className="l3-hero">
        <PxButton size="s" className="l3-hero__back" href="/portfolio" icon="arrow-left">
          all work
        </PxButton>
        <div className="l3-hero__words">
          <h1 className="display">
            Laracon <span>India 2026</span>
          </h1>
          <p>{study.dek}</p>
        </div>
        <div className="l3-hero__hang">
          <Pendulum>
            <i className="l3-pend__strap" aria-hidden="true" />
            <i className="l3-pend__clip" aria-hidden="true" />
            <div className="l3-pass">
              <span className="l3-pass__word" aria-hidden="true">
                LARACON<b>.IN</b>
              </span>
              <Image src={src("elephant-mark")} alt="" width={1000} height={936} sizes="260px" priority draggable={false} />
              <p>
                <strong>{profile.name}</strong>
                <span>{craft}</span>
              </p>
              <p className="l3-pass__role">{role}</p>
            </div>
          </Pendulum>
        </div>
      </header>

      <section className="l3-sec l3-open" aria-label="Overview">
        <Strap turn="left" />
        <p className="display l3-open__line" data-reveal>
          {study.headline.before} <em>{study.headline.mark}</em>
        </p>
        <dl data-reveal style={d(1)}>
          {[
            ["Role", project.role],
            ["Platform", project.platform],
            ["Sector", project.sector],
            ["Status", project.status],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="l3-sec l3-concept" aria-labelledby="l3-concept">
        <Strap turn="right" />
        {head(0, "l3-concept")}
        <p className="l3-concept__brief" data-reveal>
          {brief.body[1]}
        </p>
        <ul>
          {own.map((o) => (
            <li key={o.body}>
              <b>{o.title}</b> {o.body}
            </li>
          ))}
        </ul>
      </section>

      <section className="l3-sec l3-id" aria-labelledby="l3-id">
        <Strap turn="left" />
        {head(1, "l3-id")}
        <div className="l3-id__walk">
          <Image src={src("elephant-mark")} alt="The identity's elephant, drawn in fine ornamental linework with the Laravel mark on its saddle cloth." width={1000} height={936} sizes="(max-width: 899px) 92vw, 62vw" />
        </div>
      </section>

      <section className="l3-sec l3-web" aria-labelledby="l3-web">
        <Strap />
        {head(2, "l3-web")}
        <Image className="l3-web__pic" data-reveal src={src("website")} alt="The Laracon India 2026 website on a desktop monitor: the hero announces the dates in Ahmedabad beside an elephant stamp." width={2000} height={1344} sizes="(max-width: 899px) 84vw, 86vw" />
      </section>

      <section aria-labelledby="l3-kit">
        <Rail>{head(3, "l3-kit")}</Rail>
      </section>

      <section className="l3-sec l3-speak" aria-label="Speaker announcement creatives">
        <Strap turn="left" />
        <ul>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <li key={n} data-reveal>
              <Image src={src(`speaker-${n}`)} alt={`Speaker announcement creative ${n} of 6, with a portrait set in an orange stamp.`} width={960} height={540} sizes="(max-width: 899px) 84vw, 42vw" />
            </li>
          ))}
        </ul>
      </section>

      <section className="l3-sec l3-venue" aria-labelledby="l3-venue">
        <Strap />
        {head(4, "l3-venue")}
        <div className="l3-venue__stage">
          <Image data-reveal src={src("stage-screen")} alt="The main stage with LARACON.IN across the screen behind a speaker." width={2000} height={1331} sizes="(max-width: 899px) 84vw, 62vw" />
          <Image data-reveal style={d(1)} src={src("curtain")} alt="A printed stage curtain listing the platinum and gold sponsors between ornamental borders." width={900} height={2250} sizes="(max-width: 899px) 40vw, 20vw" />
          <Image data-reveal src={src("stage-group")} alt="A group standing before the LARACON.IN screen and the I love Laravel letters." width={2160} height={1437} sizes="(max-width: 899px) 84vw, 62vw" />
        </div>
      </section>

      <div className="l3-end">
        <Image src={src("stage-audience")} alt="A packed auditorium at Laracon India, attendees wearing the event lanyard." width={1600} height={1064} sizes="100vw" />
      </div>
    </article>
  );
}
