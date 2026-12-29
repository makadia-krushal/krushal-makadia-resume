import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { CaseStudy } from "@/content/caseStudies";
import type { Project } from "@/content/profile";
import { laracon } from "@/content/laracon";
import { PixelMask } from "./PixelMask";
import { PxButton } from "./PxButton";
import "./LaraconCase.css";

/*
 * The Laracon India 2026 case study, told as a story: the challenge, my part,
 * the process, the decisions and the outcome. Writing leads (about 60% of the
 * page) and six pictures support it (about 40%); each one is there to show a
 * decision. Words come from content/laracon.ts, content/caseStudies.ts and
 * content/profile.ts; pictures are the event's own (public/images/laracon).
 */

const src = (n: string) => `/images/laracon/${n}.webp`;
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** A framed picture that is unmasked as it scrolls in. */
function Shot({ name, alt, w, h, className = "", sizes = "94vw", from = "tl", priority }: { name: string; alt: string; w: number; h: number; className?: string; sizes?: string; from?: "tl" | "tr"; priority?: boolean }) {
  return (
    <div className={`lc-shot ${className}`} data-reveal>
      <Image src={src(name)} alt={alt} width={w} height={h} sizes={sizes} priority={priority} />
      <PixelMask cols={12} rows={8} from={from} />
    </div>
  );
}

/** A chapter opening: its name on one side, the point of it on the other. */
function Head({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <header className="lc-head">
      <h2 id={id} className="display" data-reveal>
        {title}
      </h2>
      <p data-reveal style={d(1)}>
        {children}
      </p>
    </header>
  );
}

/** Short titled notes in columns. */
function Points({ items, className = "" }: { items: { title: string; body: string }[]; className?: string }) {
  return (
    <ul className={`lc-points ${className}`}>
      {items.map((p, i) => (
        <li key={p.title} data-reveal style={d(i)}>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** One creative decision in words; the picture that shows it sits beside it. */
function Decision({ title, body, children }: { title: string; body: string[]; children?: ReactNode }) {
  return (
    <div className="lc-why" data-reveal>
      <h3 className="display">{title}</h3>
      {body.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {children}
    </div>
  );
}

/**
 * The project facts as a conference pass: the role is the name on it, and the
 * status is the stub, joined by a pixel perforation, with every pixel
 * filled in (the project is complete).
 */
function Pass({ role, platform, sector, status }: { role: string; platform: string; sector: string; status: string }) {
  const [title, ...rest] = role.split(": ");
  return (
    <dl className="lc-pass" data-reveal>
      <div className="lc-pass__main">
        <div className="lc-pass__role">
          <dt>Role</dt>
          <dd>
            <span className="display">{rest.length ? `${title}:` : title}</span> {rest.join(": ")}
          </dd>
        </div>
        <div>
          <dt>Platform</dt>
          <dd>{platform}</dd>
        </div>
        <div>
          <dt>Sector</dt>
          <dd>{sector}</dd>
        </div>
      </div>
      <div className="lc-pass__stub">
        <span className="lc-pass__perf" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </span>
        <dt>Status</dt>
        <dd>
          <span className="display">{status}</span>
          <span className="lc-pass__load" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ "--i": i } as CSSProperties} />
            ))}
          </span>
        </dd>
      </div>
    </dl>
  );
}

export function LaraconCase({ study, project }: { study: CaseStudy; project: Project }) {
  const block = <T extends CaseStudy["blocks"][number]["type"]>(type: T) => study.blocks.find((b) => b.type === type) as Extract<CaseStudy["blocks"][number], { type: T }>;
  const brief = block("text");
  const { challenge, role, process, decisions, outcome } = laracon;

  return (
    <article className="lc">
      <header className="lc-hero">
        <Image className="lc-hero__bg" src={src("stage-group")} alt="A group standing on the Laracon India 2026 stage, before the LARACON.IN screen and the I love Laravel letters." fill sizes="max(100vw, 151vh)" priority />
        <PxButton size="s" className="lc-hero__back" href="/portfolio" icon="arrow-left">
          all work
        </PxButton>
        <h1 className="display lc-hero__title">
          <span>Laracon</span> <span>India 2026</span>
        </h1>
      </header>

      <section className="lc-intro" aria-label="Overview">
        <p className="display lc-intro__line" data-reveal>
          {study.headline.before} <em>{study.headline.mark}</em>
        </p>
        <div className="lc-intro__copy" data-reveal style={d(1)}>
          <p>{study.dek}</p>
          <p>{brief.body[1]}</p>
        </div>
        <Pass role={project.role} platform={project.platform} sector={project.sector} status={project.status} />
      </section>

      <section className="lc-sec" aria-labelledby="lc-challenge">
        <Head id="lc-challenge" title={challenge.title}>
          {challenge.lead}
        </Head>
        <Points items={challenge.points} />
      </section>

      <section className="lc-sec lc-role" aria-labelledby="lc-role">
        <div className="lc-role__head">
          <h2 id="lc-role" className="display" data-reveal>
            {role.title}
          </h2>
          <p data-reveal style={d(1)}>
            {role.lead}
          </p>
        </div>
        <Points items={role.points} className="lc-points--rows" />
      </section>

      <section className="lc-sec" aria-labelledby="lc-process">
        <Head id="lc-process" title={process.title}>
          {process.lead}
        </Head>
        <ol className="lc-steps" data-reveal>
          {process.steps.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as CSSProperties}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lc-sec" aria-labelledby="lc-decisions">
        <Head id="lc-decisions" title={decisions.title}>
          {decisions.lead}
        </Head>

        <div className="lc-row lc-row--mark">
          <div className="lc-mark" data-reveal>
            <Image src={src("elephant-mark")} alt="The identity's elephant, drawn in fine ornamental linework with the Laravel mark on its saddle cloth." width={1000} height={936} sizes="(max-width: 799px) 70vw, 36vw" />
          </div>
          <Decision {...decisions.elephant} />
        </div>

        <div className="lc-row lc-row--web">
          <Decision {...decisions.stamp}>
            {project.link && (
              <PxButton href={project.link.href} icon="eyes" external>
                {project.link.label}
              </PxButton>
            )}
          </Decision>
          <Shot name="website-mockup" w={1713} h={1160} from="tr" sizes="(max-width: 799px) 100vw, 56vw" alt="The Laracon India 2026 website on a desktop display, seen at an angle: the hero announces 31 January to 1 February 2026 in Ahmedabad beside an elephant stamp." />
        </div>

        <div className="lc-row lc-row--ink">
          <Decision title={decisions.palette.title} body={decisions.palette.body} />
          <ul className="lc-inks" aria-label="Identity colours" data-reveal style={d(1)}>
            {decisions.palette.inks.map((c) => (
              <li key={c.name}>
                <i style={{ background: c.value }} aria-hidden="true" />
                {c.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="lc-row lc-row--badges">
          <ul className="lc-badges" data-reveal>
            {["attendee", "speaker", "crew", "volunteer"].map((b, i) => (
              <li key={b} style={{ "--i": i } as CSSProperties}>
                <Image src={src(`badge-${b}`)} alt={`${b} badge`} width={640} height={933} sizes="(max-width: 799px) 24vw, 15vw" />
              </li>
            ))}
          </ul>
          <Decision {...decisions.badges} />
        </div>

        <div className="lc-row lc-row--tee">
          <Decision {...decisions.tee} />
          <Shot name="tee-artisan" w={1600} h={1292} from="tr" sizes="(max-width: 799px) 125vw, 56vw" alt="Black attendee T-shirt: a small Laracon India name on the front, the elephant and the line Code. Ship. Repeat. on the back." />
        </div>
      </section>

      <section className="lc-sec lc-end" aria-labelledby="lc-outcome">
        <Head id="lc-outcome" title={outcome.title}>
          {outcome.lead}
        </Head>
        <Shot name="stage-screen" w={2000} h={1331} className="lc-end__pic" sizes="(max-width: 799px) 150vw, 100vw" alt="The Laracon India 2026 stage with LARACON.IN across the screen behind a speaker." />
        <Points items={outcome.points} />
      </section>
    </article>
  );
}
