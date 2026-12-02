import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/site/Sections";
import { Img } from "@/components/site/Img";
import { caseStudies, getCaseStudy, type Block } from "@/content/caseStudies";
import { profile, projects } from "@/content/profile";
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
  return {
    title: `${project.name}: case study · ${profile.name}`,
    description: study.dek,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: `${project.name}: case study`, description: study.dek, type: "article", url: `/work/${slug}`, siteName: profile.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title: `${project.name}: case study`, description: study.dek, images: [shareImage] },
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function BlockView({ block, n }: { block: Block; n?: number }) {
  switch (block.type) {
    case "text": {
      const [before, after] = block.highlight ? splitOnce(block.body[0], block.highlight) : [block.body[0], ""];
      return (
        <section className="blk" data-reveal>
          <span className="blk__no">{pad(n ?? 0)}</span>
          <h2>{block.heading}</h2>
          <div>
            <p>
              {before}
              {block.highlight && after !== null && <mark>{block.highlight}</mark>}
              {after}
            </p>
            {block.body.slice(1).map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </section>
      );
    }
    case "list":
      return (
        <section className="blk" data-reveal>
          <span className="blk__no">{pad(n ?? 0)}</span>
          <h2>{block.heading}</h2>
          <ul>
            {block.items.map((it) => (
              <li key={it.body}>
                {it.title && <b>{it.title}</b>}
                {it.body}
              </li>
            ))}
          </ul>
        </section>
      );
    case "steps":
      return (
        <section className="blk" data-reveal>
          <span className="blk__no">{pad(n ?? 0)}</span>
          <h2>{block.heading}</h2>
          <ol>
            {block.steps.map((s, i) => (
              <li key={s.title}>
                <b>{pad(i + 1)}</b>
                {s.title}. {s.body}
              </li>
            ))}
          </ol>
        </section>
      );
    case "split":
      return (
        <section className="blk" data-reveal>
          <span className="blk__no">{pad(n ?? 0)}</span>
          <h2>{block.heading}</h2>
          <div>
            {block.columns.map((c) => (
              <ul key={c.title} style={{ marginBottom: 18 }}>
                <li>
                  <b>{c.title}</b>
                </li>
                {c.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      );
    case "todo":
      return (
        <p data-reveal style={{ margin: "0 0 18px" }}>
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
  return (
    <>
      <main id="main" className="case">
        <a className="case__back" href="/#work">
          [ ← all work ]
        </a>
        <p className="mono" style={{ margin: "26px 0 0", color: "var(--grey)" }}>
          {study.kicker}
        </p>
        <h1 className="display">
          {study.headline.before} <em>{study.headline.mark}</em>
          {study.headline.after ? ` ${study.headline.after}` : null}
        </h1>
        <p className="case__dek">{study.dek}</p>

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

        <figure className="case__cover" style={{ margin: "0 0 clamp(50px, 8vw, 110px)" }}>
          <Img asset={study.cover.asset} sizes="(max-width: 900px) 92vw, 1400px" priority />
          <figcaption>{study.note}</figcaption>
        </figure>

        <ul className="nums">
          {project.outcomes.map((o) => (
            <li key={o.label} className="stat" data-reveal>
              <span className="stat__n" data-count data-to={o.value} data-prefix={o.prefix ?? ""} data-suffix={o.suffix}>
                {o.prefix}
                {o.value}
                {o.suffix}
              </span>
              <p>{o.label}</p>
            </li>
          ))}
        </ul>
        {project.outcomeNote && !project.outcomeNote.startsWith("To add:") && (
          <p className="mono" style={{ margin: "-40px 0 60px" }}>
            {project.outcomeNote}
          </p>
        )}

        {study.blocks.map((b, i) => {
          if ("heading" in b && b.heading) n += 1;
          return <BlockView key={i} block={b} n={n} />;
        })}
        {project.link && (
          <p style={{ marginTop: 30 }}>
            <a className="bracket" href={project.link.href} target="_blank" rel="noopener noreferrer">
              see it live: {project.link.label}
            </a>
          </p>
        )}

        <a className="case__next" href={`/work/${next.id}`}>
          <span className="mono" style={{ color: "var(--red)" }}>
            [ next case file ]
          </span>
          <p className="display">{next.name}</p>
        </a>
      </main>
      <Contact />
    </>
  );
}
