import { assets } from "@/content/assets";
import {
  disciplines,
  faq,
  finale,
  hero,
  journey,
  nav,
  profile,
  projects,
  stats,
  statement,
  tenureChart,
  thinking,
  toolkit,
} from "@/content/profile";
import { Drawers, FollowLink, SceneFrame } from "./Client";
import { Img } from "./Img";
import { PixelPortrait } from "./PixelPortrait";
import { Km } from "./Km";
import { SCENES } from "./Scenes";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The animated 😂 (Google Noto emoji, supplied code). The pop-in and bob are in
 * app/globals.css (.face) and start when the phrase reaches the middle of the screen.
 */
function Face() {
  return (
    <picture className="face">
      <source srcSet="https://fonts.gstatic.com/s/e/notoemoji/latest/1f602/512.webp" type="image/webp" />
      <img src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f602/512.gif" alt="😂" width="32" height="32" />
    </picture>
  );
}

/**
 * Splits a word into letters so each can rise into place in turn (a masked,
 * staggered reveal). The letters are hidden from screen readers; the word is
 * read once from the visually hidden copy.
 */
function Letters({ text, from = 0 }: { text: string; from?: number }) {
  let n = from;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="lt" aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w}>
            <span className="lt__w">
              {[...word].map((c, i) => (
                <span key={i} className="lt__c" style={{ ["--i" as string]: n++ }}>
                  {c}
                </span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * One line of the hero, set so that it fills the width exactly. The text is SVG with
 * a fixed textLength, so any font that stands in for the display face is tracked to
 * the same width. A block cursor types it in, a step at a time.
 */
function HeroLine({ className, children, size }: { className: string; children: React.ReactNode; size: number }) {
  return (
    <div className={"hero__row " + className} aria-hidden="true">
      <svg className="hero__line" viewBox="0 0 1000 180">
        <text x="0" y="168" textLength="1000" lengthAdjust="spacing" style={{ fontSize: size }}>
          {children}
        </text>
      </svg>
    </div>
  );
}

export function Hero() {
  // The descriptor is one sentence, set in two blocks either side of the portrait.
  const cut = hero.descriptor.indexOf(", visual") + 1;
  const left = hero.descriptor.slice(0, cut).trim();
  const right = hero.descriptor.slice(cut).trim();
  return (
    <>
      <section className="hero" aria-label="Introduction">
        <h1 className="sr-only">
          {profile.name}, {profile.role}, {profile.location}.
        </h1>

        {/* Two full-width lines with the portrait between them, built from pixels. */}
        <div className="hero__stage">
          <HeroLine className="hero__row--a" size={196}>
            {(hero.greeting + " " + hero.tag + ",").toUpperCase()}
          </HeroLine>

          <p className="hero__side hero__side--l">{left}</p>
          <PixelPortrait
            className="hero__photo"
            sketch={assets.portraitSketch.src}
            final={assets.portrait.src}
            alt={assets.portraitSketch.alt}
            width={assets.portrait.width}
            height={assets.portrait.height}
          />
          <p className="hero__side hero__side--r">{right}</p>

          <HeroLine className="hero__row--b" size={180}>
            <tspan className="ink">{hero.meet.toUpperCase()}</tspan> <tspan className="red">{profile.firstName.toUpperCase()}</tspan>
          </HeroLine>
        </div>
      </section>

      <section className="note" aria-label="A note">
        <p className="hand" data-reveal>
          &ldquo;{hero.note.before}
          <span className="note__phrase" data-mid>
            {hero.note.phrase}
            <Face />
          </span>
          {hero.note.after}&rdquo;
        </p>
      </section>
    </>
  );
}

export function Statement() {
  return (
    <section className="state" aria-label="What I do">
      {/* One sticky stage: the left text and the right list stay together on
          screen while the list scrolls through, then both leave as one. */}
      <div className="state__stage">
        <div className="state__copy" data-reveal>
          <h2 className="display">{statement.title}</h2>
          <p>{statement.body}</p>
          <a className="bracket" href="#work">
            {statement.cta}
          </a>
        </div>
        <ul className="state__list" aria-label="Disciplines">
          {disciplines.map((d) => (
            <li key={d} data-focus>
              {d}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Where each plate's image, caption and name sit (see .xh--v1 to .xh--v5 in the CSS). */
const PLATE = ["xh--v1", "xh--v2", "xh--v3", "xh--v4", "xh--v5"];

/**
 * The work section, set as a small exhibition: each project is a plate with
 * its image (shown whole, never cropped), a large title that overlaps the
 * picture's edge, and a wall-label caption. The picture is unmasked as it
 * scrolls in; a "view" cue follows the pointer over it.
 */
export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <h2 id="work-title" className="display work__title" data-reveal>
        Work I&rsquo;m super proud of.
      </h2>
      {projects.map((p, i) => (
        <article key={p.id} className={"xh " + PLATE[i % PLATE.length]} data-mask>
          <div className="xh__media">
            <FollowLink href={"/work/" + p.id} className="xh__link" label={"Read the case file: " + p.workTitle}>
              <div className="xh__img">
                <Img asset={p.images.main} sizes="(max-width: 1000px) 92vw, 62vw" />
              </div>
              <span className="xh__cursor" aria-hidden="true">
                View
              </span>
            </FollowLink>
            <h3 className="xh__name display">
              <Letters text={p.workTitle} from={0} />
            </h3>
          </div>
          <div className="xh__cap">
            <p className="xh__meta">
              <span>No. {pad(i + 1)}</span>
              <span>{p.sector}</span>
            </p>
            <p className="xh__label">The idea</p>
            <p className="xh__text">{p.blurb.idea}</p>
            <p className="xh__label">My contributions</p>
            <p className="xh__text">{p.blurb.part}</p>
            <a className="bracket" href={"/work/" + p.id}>
              read the case file
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}

export function Journey() {
  return (
    <section id="journey" className="sec" aria-labelledby="journey-title">
      <h2 id="journey-title" className="display sec__title" data-reveal>
        <small>[ 02 · the journey so far ]</small>
        From fixing pixels to shaping the bigger picture.
      </h2>
      <ol className="rows">
        {journey.map((m, i) => (
          <li key={`${m.when}-${m.org}`} className={`row${m.kind === "milestone" ? " row--milestone" : ""}`} data-reveal style={{ ["--d" as string]: i % 3 }}>
            <div>
              <span className="row__when">{m.when}</span>
              <p className="row__org">
                {m.org}
                {m.place ? ` · ${m.place}` : ""}
              </p>
            </div>
            <h3 className="row__role">
              {m.role.includes("\n")
                ? m.role.split("\n").map((line) => (
                    <span key={line} className="row__line">
                      {line}
                    </span>
                  ))
                : m.role}
            </h3>
            <div className="row__body">
              <ul>
                {m.featured && (
                  <li className="row__feature">
                    <strong>{m.featured.lead}</strong> {m.featured.text}
                  </li>
                )}
                {m.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Story() {
  return (
    <section id="story" className="sec faq" aria-labelledby="story-title">
      <div className="faq__grid">
        <h2 id="story-title" className="display faq__title" data-reveal>
          Before you ask...
        </h2>
        <ol className="faq__list">
          {faq.map((f, i) => (
            <li key={f.q} className="faq__item" data-reveal style={{ ["--d" as string]: i % 3 }}>
              <span className="faq__no">{pad(i + 1)}</span>
              <h3 className="faq__q">{f.q}</h3>
              <p className="faq__a">{f.a}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * "How I think". The pinned stage shows one step at a time on the left and, on the
 * right, a drawing made for that step (see Scenes.tsx). Scrolling advances the step;
 * the drawing changes with it. On tablets and phones the heading scrolls by and the
 * drawing and step are pinned together under it, stepping through the same way.
 */
export function Think() {
  const { headline, steps } = thinking;
  const R0 = 46;
  const GAP = 24;
  return (
    <section id="think" className="sec think" aria-labelledby="think-title">
      <div className="think__stage">
        <div className="think__intro">
          <p className="think__label">[ 04 · how i think ]</p>
          <h2 id="think-title" className="display think__title" data-reveal>
            <span className="think__a">{headline.before}</span> <span className="think__b">{headline.highlight}</span>
          </h2>
        </div>

        {/* The drawing and the steps: on desktop they are cells of the stage grid; on
            tablets and phones they are pinned together under the heading. */}
        <div className="think__pin">
          <SceneFrame className="think__rings">
            {SCENES.map((scene, i) => (
              <g key={i} className="scn" data-i={i}>
                {scene}
              </g>
            ))}
          </SceneFrame>

          <ol className="think__steps">
            {steps.map((s, i) => (
              <li key={s.title} className="think__panel" data-i={i}>
                <div className="think__row">
                  <span className="think__no">{pad(i + 1)}</span>
                  <h3>{s.title}</h3>
                </div>
                <p>{s.body}</p>
                <span className="tagpill">{s.evidence}</span>
                <svg className="think__fig" viewBox="0 0 400 400" aria-hidden="true">
                  <g className="scn">{SCENES[i]}</g>
                </svg>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Toolkit() {
  return (
    <section id="toolkit" className="sec" aria-labelledby="toolkit-title">
      <h2 id="toolkit-title" className="display sec__title" data-reveal>
        <small>[ 05 · the toolkit, no percentage bars ]</small>
        Five drawers of things I use.
      </h2>
      <div data-reveal>
        <Drawers groups={toolkit} />
      </div>
    </section>
  );
}

export function Details() {
  const max = Math.max(...tenureChart.rows.map((r) => r.value));
  return (
    <section id="details" className="sec" aria-labelledby="details-title">
      <h2 id="details-title" className="display sec__title" data-reveal>
        <small>[ 06 · numbers, only from the resume ]</small>
        The details that matter.
      </h2>
      <ul className="stats">
        {stats.map((s, i) => (
          <li key={s.label} className="stat" data-reveal style={{ ["--d" as string]: i % 3 }}>
            <span className="stat__n" data-count data-to={s.value} data-prefix={s.prefix ?? ""} data-suffix={s.suffix ?? ""}>
              {s.prefix}
              {s.value}
              {s.suffix}
            </span>
            <p>{s.label}</p>
            <small>Source: {s.source}</small>
          </li>
        ))}
      </ul>

      <figure className="chart" style={{ margin: "clamp(60px, 9vw, 130px) 0 0" }}>
        <h3 className="display" data-reveal>
          {tenureChart.title}
        </h3>
        <p data-reveal>{tenureChart.note}</p>
        {tenureChart.rows.map((r, i) => (
          <div key={`${r.label}-${r.project}`} className="bar" data-reveal style={{ ["--w" as string]: `${(r.value / max) * 100}%`, ["--d" as string]: i }}>
            <span>
              {r.label} <em>{r.project}</em>
            </span>
            <span className="bar__track">
              <span className="bar__fill" />
            </span>
            <b>{r.value} mo</b>
          </div>
        ))}
      </figure>
    </section>
  );
}

export function Contact() {
  const { links } = profile;
  const socials = [
    { label: "LinkedIn", href: links.linkedin },
    { label: "Dribbble", href: links.dribbble },
    { label: "Behance", href: links.behance },
    { label: "Portfolio", href: links.portfolio },
    { label: "Mail", href: `mailto:${profile.email}` },
    { label: "Resume", href: links.resume },
  ];
  return (
    <footer id="contact" className="contact">
      <div className="contact__top">
        <a className="bracket" href="#main">
          back to top
        </a>
      </div>
      <div className="contact__grid">
        <div>
          <Km size={56} />
          <p className="contact__lead">{finale.lead}</p>
          <div className="socials">
            {socials.map((s) => (
              <a key={s.label} href={s.href} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <ul className="fnav">
          {nav.map((n, i) => (
            <li key={n.id}>
              <a href={`#${n.id}`}>
                {n.title}
                <small>{pad(i + 1)}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="contact__legal">
        <span>{finale.credits}</span>
        <span>© {new Date().getFullYear()} {profile.name}, all rights reserved.</span>
      </div>
      <span className="contact__big" aria-hidden="true">
        {finale.slogan}
      </span>
    </footer>
  );
}
