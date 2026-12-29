import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/site/JsonLd";
import { CaseVideo } from "@/components/site/CaseVideo";
import { CollabCta } from "@/components/site/CollabCta";
import { HighgroveCase } from "@/components/site/HighgroveCase";
import { LaraconCase } from "@/components/site/LaraconCase";
import { Contact } from "@/components/site/Sections";
import { Img } from "@/components/site/Img";
import { PxButton } from "@/components/site/PxButton";
import { caseStudies, getCaseStudy, type Block, type Screen } from "@/content/caseStudies";
import { profile, projects } from "@/content/profile";
import { breadcrumbs, caseStudy } from "@/content/schema";
import { site } from "@/content/site";

// A page that sets its own openGraph replaces the inherited one, so the shared
// preview image (app/opengraph-image.tsx) is named here again.
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.imageAlt, type: "image/png" };

type Params = { params: Promise<{ slug: string }> };

// Every case study is built ahead of time, at an address made from its project's name.
// An older address (the project's former key) redirects to the current one; anything else is a 404.
export function generateStaticParams() {
  return projects.filter((p) => getCaseStudy(p.id)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  const study = project && getCaseStudy(project.id);
  if (!study || !project) return {};
  const name = study.name ?? project.name;
  // Search results cut a title off at about 60 characters, so a long project name drops the words "case study".
  const full = `${name}: case study · ${profile.name}`;
  const title = study.metaTitle ?? (full.length <= 60 ? full : `${name} · ${profile.name}`);
  const description = study.metaDescription ?? study.dek;
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: study.metaTitle ?? `${name}: case study`, description, type: "article", url: `/work/${slug}`, siteName: profile.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title: study.metaTitle ?? `${name}: case study`, description, images: [shareImage] },
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One numbered story block: number and heading on the left, the body on the
 * right (stacked on phones). Every block type shares this frame, so all five
 * case files read as one system.
 */
function Blk({ n, heading, children }: { n: number; heading: string; children: ReactNode }) {
  return (
    <section className="blk" data-reveal>
      <header className="blk__head">
        <h2>{heading}</h2>
      </header>
      <div className="blk__body">{children}</div>
    </section>
  );
}

/** A real screen under a block: a framed picture with a caption, in the text column. */
function Fig({ shot }: { shot: Screen }) {
  return (
    <figure className="blk__fig" data-reveal>
      <div className="blk__shot">
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 900px) 92vw, 52vw" />
      </div>
      <figcaption className="mono">{shot.caption}</figcaption>
    </figure>
  );
}

function BlockView({ block, n }: { block: Block; n?: number }) {
  switch (block.type) {
    case "text": {
      const [before, after] = block.highlight ? splitOnce(block.body[0], block.highlight) : [block.body[0], ""];
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          <p>
            {before}
            {block.highlight && after !== null && <mark>{block.highlight}</mark>}
            {after}
          </p>
          {block.body.slice(1).map((t) => (
            <p key={t}>{t}</p>
          ))}
          {block.figure && <Fig shot={block.figure} />}
        </Blk>
      );
    }
    case "list":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          {block.intro && <p className="blk__intro">{block.intro}</p>}
          <ul className="blk__list">
            {block.items.map((it) => (
              <li key={it.body}>
                {it.title && <b>{it.title}</b>}
                {it.body}
              </li>
            ))}
          </ul>
          {block.figure && <Fig shot={block.figure} />}
        </Blk>
      );
    case "steps":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          {block.intro && <p className="blk__intro">{block.intro}</p>}
          <ol className="blk__list">
            {block.steps.map((s, i) => (
              <li key={s.title}>
                <b>{pad(i + 1)}</b>
                {s.title}. {s.body}
              </li>
            ))}
          </ol>
          {block.note && <p className="blk__after">{block.note}</p>}
          {block.figure && <Fig shot={block.figure} />}
        </Blk>
      );
    case "split":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          {block.intro && <p className="blk__intro">{block.intro}</p>}
          <div className="blk__cols">
            {block.columns.map((c) => (
              <div key={c.title}>
                <h3 className="blk__sub">{c.title}</h3>
                <ul className="blk__list">
                  {c.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {block.outro && <p className="blk__after">{block.outro}</p>}
          {block.figure && <Fig shot={block.figure} />}
        </Blk>
      );
  }
}

/** Splits text around a highlighted phrase. Returns [text, null] when absent. */
function splitOnce(text: string, phrase: string): [string, string | null] {
  const i = text.indexOf(phrase);
  return i < 0 ? [text, null] : [text.slice(0, i), text.slice(i + phrase.length)];
}

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) {
    // A former address (the project's old key) goes to the current one for good.
    const old = projects.find((p) => p.id === slug);
    if (old && getCaseStudy(old.id)) permanentRedirect(`/work/${old.slug}`);
    notFound();
  }
  const project = projects[index];
  const study = getCaseStudy(project.id);
  if (!study) notFound();
  // Wraps around, so the last case file leads back to the first.
  const next = projects[(index + 1) % projects.length];

  let n = 0;
  const name = study.name ?? project.name;
  const path = `/work/${slug}`;
  const pageName = `${name}: case study`;
  return (
    <>
      <JsonLd data={caseStudy(path, pageName, study.metaDescription ?? study.dek)} />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Selected work", path: "/portfolio" },
          { name, path },
        ])}
      />
      <main id="main" className="case">
        {project.id === "laracon" ? (
          // Laracon India 2026 is hung as an exhibition of the event's own designs
          <LaraconCase study={study} project={project} />
        ) : project.id === "credentialing" ? (
          // Highgrove Beds has its own layout, with real screens in mockups
          <HighgroveCase />
        ) : (
          <>
        {/* Opening: back link, title, intro and facts rise in one after
            another on load (see "Case study page" in globals.css). */}
        <header className="case__head">
          <PxButton size="s" className="case__back" href="/portfolio" icon="arrow-left">
            all work
          </PxButton>
          <h1
            className={`display${study.headlineLineEm ? " case__h1--line" : ""}`}
            style={study.headlineLineEm ? ({ "--line-em": study.headlineLineEm } as React.CSSProperties) : undefined}
          >
            {study.headline.before} <em>{study.headline.mark}</em>
            {study.headline.after ? ` ${study.headline.after}` : null}
          </h1>
          <p className="case__dek">{study.dek}</p>
        </header>

        <dl className="facts">
          {(
            study.facts ?? [
              ["Client", project.client],
              ["Role", project.role],
              ["Platform", project.platform],
              ["Sector", project.sector],
              ["Status", project.status],
              ...(project.tools ? [["Tools", project.tools.join(" · ")]] : []),
            ]
          ).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {study.video ? (
          <figure className="case__cover case__cover--video">
            <CaseVideo {...study.video} />
          </figure>
        ) : (
          <figure className="case__cover">
            <Img asset={study.cover.asset} sizes="(max-width: 900px) 92vw, 1400px" priority />
            <figcaption>{study.note}</figcaption>
          </figure>
        )}

        <div className="case__story">
          {study.blocks.map((b, i) => {
            if ("heading" in b && b.heading) n += 1;
            return <BlockView key={i} block={b} n={n} />;
          })}
        </div>
        {project.link && (
          <p className="case__live">
            <PxButton href={project.link.href} icon="eyes" external>
              {`see it live: ${project.link.label}`}
            </PxButton>
          </p>
        )}
          </>
        )}

        <a className="case__next" href={`/work/${next.slug}`}>
          <p className="display">{next.name}</p>
          <span className="case__next-arrow" aria-hidden="true">
            →
          </span>
        </a>

        <CollabCta />
      </main>
      <Contact />
    </>
  );
}
