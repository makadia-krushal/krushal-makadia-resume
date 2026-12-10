import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { caseStudies } from "@/content/caseStudies";
import { breadcrumbs, webPage } from "@/content/schema";
import { site as siteInfo } from "@/content/site";
import type { CSSProperties } from "react";
import { FollowLink } from "@/components/site/Client";
import { CollabCta } from "@/components/site/CollabCta";
import { Img } from "@/components/site/Img";
import { PixelMask } from "@/components/site/PixelMask";
import { PortfolioIndex } from "@/components/site/Portfolio";
import { PxButton } from "@/components/site/PxButton";
import { Contact } from "@/components/site/Sections";
import { portfolio, type Exhibit } from "@/content/portfolio";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import "./portfolio.css";

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.imageAlt, type: "image/png" };

export const metadata: Metadata = {
  title: portfolio.meta.title,
  description: portfolio.meta.description,
  alternates: { canonical: "/portfolio" },
  openGraph: { title: portfolio.meta.title, description: portfolio.meta.description, type: "website", url: "/portfolio", siteName: profile.name, images: [shareImage] },
  twitter: { card: "summary_large_image", title: portfolio.meta.title, description: portfolio.meta.description, images: [shareImage] },
};

const pad = (n: number) => String(n).padStart(2, "0");

/*
 * Portfolio: a small exhibition in nine rooms.
 *
 * The opening is the wall text: the title, a line on the range of the work,
 * and an index of every project (point at one to see it). Then the rooms, in
 * the index's order. A project with a full description gets a room of its own,
 * and no two rooms are hung the same way (the five layouts are .ex--a to
 * .ex--e). A project that has no description yet passes as a single ruled line
 * between the rooms, with a way to ask about it. Pictures are uncovered by a
 * pixel mask as they scroll in; with a mouse, a "view" cue follows the pointer
 * over each main picture.
 */

/** The five hangings, in the order the full rooms appear. */
const LAYOUTS = ["ex--a", "ex--b", "ex--c", "ex--d", "ex--e"];

function Room({ ex, n, layout }: { ex: Exhibit; n: number; layout: string }) {
  const [main, ...rest] = ex.images ?? [];
  const href = ex.caseHref!;
  const right = layout === "ex--b" || layout === "ex--d";
  return (
    <article id={ex.id} className={`ex ${layout}`} aria-labelledby={`${ex.id}-name`}>
      <div className="ex__media">
        <FollowLink href={href} className="ex__link" label={`Read the case file: ${ex.name}`}>
          <div className="ex__img ex__img--main" data-reveal>
            <Img asset={main} sizes="(max-width: 900px) 92vw, 64vw" />
            <PixelMask from={right ? "tr" : "tl"} />
          </div>
          <span className="ex__cue" aria-hidden="true">
            View
          </span>
        </FollowLink>
        {rest[0] && (
          <div className="ex__img ex__img--detail" data-reveal style={{ "--d": 2 } as CSSProperties}>
            <Img asset={rest[0]} sizes="(max-width: 900px) 60vw, 26vw" />
            <PixelMask cols={8} rows={6} from={right ? "tl" : "tr"} />
          </div>
        )}
      </div>

      <div className="ex__text">
        <p className="ex__meta" data-reveal>
          <span>No. {pad(n)}</span>
          {ex.discipline && <span>{ex.discipline}</span>}
        </p>
        <h2 id={`${ex.id}-name`} className="display ex__name" data-reveal>
          <a href={href}>{ex.name}</a>
        </h2>
        <dl className="ex__copy" data-reveal style={{ "--d": 1 } as CSSProperties}>
          {ex.overview && (
            <div>
              <dt>The project</dt>
              <dd>{ex.overview}</dd>
            </div>
          )}
          {ex.contribution && (
            <div>
              <dt>My contributions</dt>
              <dd>{ex.contribution}</dd>
            </div>
          )}
        </dl>
        <p className="ex__cta" data-reveal style={{ "--d": 2 } as CSSProperties}>
          <PxButton href={href} icon="arrow-right">
            read the case file
          </PxButton>
        </p>
      </div>
    </article>
  );
}

/** A project with no description yet: one ruled line, and a way to ask. */
function Passage({ ex, n }: { ex: Exhibit; n: number }) {
  return (
    <section id={ex.id} className="ps" aria-labelledby={`${ex.id}-name`} data-reveal>
      <span className="ps__no">No. {pad(n)}</span>
      <h2 id={`${ex.id}-name`} className="display ps__name">
        {ex.name}
      </h2>
      <p className="ps__note">{ex.note ?? "Details on request."}</p>
      <a className="ps__ask" href="/contact">
        Ask me about it
        <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}

export default function PortfolioPage() {
  const { exhibits } = portfolio;
  let room = 0;
  return (
    <>
      <JsonLd
        data={webPage("CollectionPage", "/portfolio", portfolio.meta.title, portfolio.meta.description, {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: caseStudies.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteInfo.url}/work/${c.slug}` })),
          },
        })}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Selected work", path: "/portfolio" }])} />
      <main id="main" className="pg pf">
        <header className="pf__head">
          <p className="chap" data-reveal>
            <b>{pad(exhibits.length)}</b>
            projects, one designer
          </p>
          <h1 className="display pf__title">
            {portfolio.title.split(" ").map((w, i) => (
              <span key={w} className="pf__tw" style={{ "--i": i } as CSSProperties}>
                <span>{w}</span>
              </span>
            ))}
          </h1>
          <p className="pf__lead" data-reveal>
            {portfolio.lead}
          </p>
          <nav className="pf__index" aria-label="Projects" data-reveal>
            <PortfolioIndex
              items={exhibits.map((e) => ({ id: e.id, name: e.name, discipline: e.discipline, image: e.images?.[0] }))}
            />
          </nav>
        </header>

        <div className="pf__rooms">
          {exhibits.map((ex, i) =>
            ex.caseHref && ex.images?.length ? (
              <Room key={ex.id} ex={ex} n={i + 1} layout={LAYOUTS[room++ % LAYOUTS.length]} />
            ) : (
              <Passage key={ex.id} ex={ex} n={i + 1} />
            ),
          )}
        </div>

        <CollabCta />
      </main>
      <Contact />
    </>
  );
}
