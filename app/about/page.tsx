import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbs, ids, webPage } from "@/content/schema";
import type { CSSProperties } from "react";
import { CollabCta } from "@/components/site/CollabCta";
import { PhotoBoard } from "@/components/site/PhotoBoard";
import { PixelPortrait } from "@/components/site/PixelPortrait";
import { Principles } from "@/components/site/Principles";
import { PxButton } from "@/components/site/PxButton";
import { Contact, Journey } from "@/components/site/Sections";
import { about } from "@/content/about";
import { assets } from "@/content/assets";
import { disciplines, profile } from "@/content/profile";
import { site } from "@/content/site";
import "./about.css";

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.imageAlt, type: "image/png" };

export const metadata: Metadata = {
  title: about.meta.title,
  description: about.meta.description,
  alternates: { canonical: "/about" },
  openGraph: { title: about.meta.title, description: about.meta.description, type: "profile", url: "/about", siteName: profile.name, images: [shareImage] },
  twitter: { card: "summary_large_image", title: about.meta.title, description: about.meta.description, images: [shareImage] },
};

const pad = (n: number) => String(n).padStart(2, "0");

/** The quiet label that opens each chapter: a red pixel, a number, a name. */
function Chap({ n, children }: { n: number; children: string }) {
  return (
    <p className="chap" data-reveal>
      <b>{pad(n)}</b>
      {children}
    </p>
  );
}

/*
 * About: a designer's story in four chapters rather than a résumé.
 *
 *      Opening: the title set in two lines with a handwritten aside, the
 *      intro, a ledger of facts and the pixel portrait (sketch → colour).
 *  01  The journey: the career timeline, moved here from the homepage.
 *  02  How I work: the principles as a deck of colour cards that stack as you
 *      scroll, the earlier ones staying in view as tabs.
 *  03  What I do: the disciplines as a type specimen (point at one and the
 *      rest step back).
 *  04  Off the clock: photos, notes and stickers taped to a board; they pin
 *      themselves on in turn as it scrolls in, and can be dragged around.
 *  Then the invitation to work together, and the footer.
 *
 *  Only "How I work" is driven by the scroll itself (components/site/
 *  Principles.tsx): each card slides over the one before and the covered ones
 *  sink back; pixel numerals and headings are laid in as each card arrives.
 */
export default function AboutPage() {
  const { hero, approach, range, offClock } = about;

  return (
    <>
      <JsonLd data={webPage("ProfilePage", "/about", about.meta.title, about.meta.description, { mainEntity: { "@id": ids.person } })} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
      <main id="main" className="pg ab">
        {/* Opening */}
        <header className="ab__hero">
          <h1 className="display ab__title" aria-label={hero.title.join(" ")}>
            {hero.title.map((line, i) => (
              <span key={line} className={`ab__tline ab__tline--${i + 1}`} style={{ "--i": i } as CSSProperties} aria-hidden="true">
                <span>
                  {line}
                  {/* The handwritten aside rides in with the last line. */}
                  {i === hero.title.length - 1 && <span className="hand ab__aside">{hero.note}</span>}
                </span>
              </span>
            ))}
          </h1>

          <PixelPortrait
            className="ab__photo"
            sketch={assets.portraitSketch.src}
            final={assets.portrait.src}
            alt={assets.portraitSketch.alt}
            width={assets.portrait.width}
            height={assets.portrait.height}
          />

          <div className="ab__intro">
            {hero.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="ab__ctas">
              <PxButton href="/portfolio" icon="hammer">
                see the work
              </PxButton>
              <PxButton href={profile.links.resume} icon="eyes" external>
                read the resume
              </PxButton>
            </p>
          </div>
        </header>

        {/* 01 · The journey (moved here from the homepage) */}
        <Journey className="ab__ch ab__journey" label={<Chap n={1}>The journey</Chap>} />

        {/* 02 · How I work */}
        <Principles
          label={<Chap n={2}>How I work</Chap>}
          title={approach.title}
          titleId="ab-how"
          principles={approach.principles}
        />

        {/* 03 · What I do */}
        <section className="ab__ch ab__range" aria-labelledby="ab-range">
          <Chap n={3}>What I do</Chap>
          <h2 id="ab-range" className="display ab__h2" data-reveal>
            {range.title}
          </h2>
          <p className="ab__lead" data-reveal>
            {range.lead}
          </p>
          <p className="spec__hint" aria-hidden="true">
            {range.hint}
          </p>
          <ul className="spec" data-reveal>
            {disciplines.map((d, i) => (
              <li key={d} style={{ "--i": i } as CSSProperties}>
                <span className="spec__w">{d}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 04 · Off the clock */}
        <section className="ab__ch ab__life" aria-labelledby="ab-life">
          <Chap n={4}>Off the clock</Chap>
          <div className="ab__life-head">
            <h2 id="ab-life" className="ab__life-title" aria-label={offClock.title.join(" ")}>
              <span className="display" data-reveal aria-hidden="true">
                {offClock.title[0]}
              </span>
              <span className="hand" data-reveal style={{ "--d": 2 } as CSSProperties} aria-hidden="true">
                {offClock.title[1]}
              </span>
            </h2>
            <p className="ab__lead ab__life-lead" data-reveal style={{ "--d": 3 } as CSSProperties}>
              {offClock.lead}
            </p>
          </div>
          <PhotoBoard photos={offClock.photos} notes={offClock.notes} stickers={offClock.stickers} hint={offClock.hint} reset={offClock.reset} />
          <p className="ab__life-todo">
            <span className="todo">
              <b>To add:</b> {offClock.todo}
            </span>
          </p>
        </section>

        <CollabCta />
      </main>
      <Contact />
    </>
  );
}
