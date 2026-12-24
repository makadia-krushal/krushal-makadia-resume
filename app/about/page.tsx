import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbs, ids, webPage } from "@/content/schema";
import type { CSSProperties } from "react";
import { CollabCta } from "@/components/site/CollabCta";
import { Experience } from "@/components/site/Experience";
import { PixelPortrait } from "@/components/site/PixelPortrait";
import { PxButton } from "@/components/site/PxButton";
import { Contact } from "@/components/site/Sections";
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

/*
 * About: a designer's story in two chapters rather than a résumé.
 *
 *      Opening: the title set in two lines with a handwritten aside, the
 *      intro, a ledger of facts and the pixel portrait (sketch → colour).
 *  01  The journey: the career timeline, moved here from the homepage.
 *  02  What I do: the disciplines as a type specimen (point at one and the
 *      rest step back).
 *  Then the invitation to work together, and the footer.
 */
export default function AboutPage() {
  const { hero, range } = about;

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
        <Experience />

        {/* 02 · What I do */}
        <section className="ab__ch ab__range" aria-labelledby="ab-range">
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

        <CollabCta />
      </main>
      <Contact />
    </>
  );
}
