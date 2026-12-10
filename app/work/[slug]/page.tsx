import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/JsonLd";
import { CaseVideo } from "@/components/site/CaseVideo";
import { CollabCta } from "@/components/site/CollabCta";
import { Contact } from "@/components/site/Sections";
import { Img } from "@/components/site/Img";
import { PxButton } from "@/components/site/PxButton";
import { caseStudies, getCaseStudy, type Block } from "@/content/caseStudies";
import { profile, projects } from "@/content/profile";
import { breadcrumbs, caseStudy } from "@/content/schema";
import { site } from "@/content/site";

// A page that sets its own openGraph replaces the inherited one, so the shared
// preview image (app/opengraph-image.tsx) is named here again.
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.imageAlt, type: "image/png" };

type Params = { params: Promise<{ slug: string }> };

// Every case study is known at build time; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  const project = projects.find((p) => p.id === slug);
  if (!study || !project) return {};
  // Search results cut a title off at about 60 characters, so a long project name drops the words "case study".
  const full = `${project.name}: case study · ${profile.name}`;
  const title = full.length <= 60 ? full : `${project.name} · ${profile.name}`;
  return {
    title,
    description: study.dek,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: `${project.name}: case study`, description: study.dek, type: "article", url: `/work/${slug}`, siteName: profile.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title: `${project.name}: case study`, description: study.dek, images: [shareImage] },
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
        <span className="blk__no">{pad(n)}</span>
        <h2>{heading}</h2>
      </header>
      <div className="blk__body">{children}</div>
    </section>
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
        </Blk>
      );
    }
    case "list":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          <ul className="blk__list">
            {block.items.map((it) => (
              <li key={it.body}>
                {it.title && <b>{it.title}</b>}
                {it.body}
              </li>
            ))}
          </ul>
        </Blk>
      );
    case "steps":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
          <ol className="blk__list">
            {block.steps.map((s, i) => (
              <li key={s.title}>
                <b>{pad(i + 1)}</b>
                {s.title}. {s.body}
              </li>
            ))}
          </ol>
        </Blk>
      );
    case "split":
      return (
        <Blk n={n ?? 0} heading={block.heading}>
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
        </Blk>
      );
    case "todo":
      return (
        <p className="case__todo" data-reveal>
          <span className="todo">
            <b>To add:</b> {block.text}
          </span>
        </p>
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
  const study = getCaseStudy(slug);
  const index = projects.findIndex((p) => p.id === slug);
  if (!study || index < 0) notFound();
  const project = projects[index];
  // Wraps around, so the last case file leads back to the first.
  const next = projects[(index + 1) % projects.length];

  let n = 0;
  const path = `/work/${slug}`;
  const pageName = `${project.name}: case study`;
  return (
    <>
      <JsonLd data={caseStudy(path, pageName, study.dek)} />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Selected work", path: "/portfolio" },
          { name: project.name, path },
        ])}
      />
      <main id="main" className="case">
        {/* Opening: back link, kicker, title, intro and facts rise in one after
            another on load (see "Case study page" in globals.css). */}
        <header className="case__head">
          <PxButton size="s" className="case__back" href="/portfolio" icon="arrow-left">
            all work
          </PxButton>
          <p className="mono case__kicker">{study.kicker}</p>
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
          {[
            ["Client", project.client],
            ["Role", project.role],
            ["Platform", project.platform],
            ["Sector", project.sector],
            ["Status", project.status],
            ...(project.tools ? [["Tools", project.tools.join(" · ")]] : []),
          ].map(([k, v]) => (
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

        <a className="case__next" href={`/work/${next.id}`}>
          <span className="mono case__next-label">[ next case file ]</span>
          <p className="display">{next.name}</p>
        </a>

        <CollabCta />
      </main>
      <Contact />
    </>
  );
}
