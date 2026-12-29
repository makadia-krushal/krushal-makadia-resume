import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollabCta } from "@/components/site/CollabCta";
import { LaraconV3 } from "@/components/site/laracon-v3/LaraconV3";
import { Contact } from "@/components/site/Sections";
import { getCaseStudy } from "@/content/caseStudies";
import { projects } from "@/content/profile";

/*
 * Version 3 of the Laracon India 2026 case study, for comparison with Version 1
 * at /work/laracon-india-2026 and Version 2 beside it. Not linked from the site, not in the sitemap and
 * kept out of search engines until one version is chosen.
 */
export const metadata: Metadata = {
  title: "Laracon India 2026: Version 3",
  robots: { index: false, follow: false },
};

export default function LaraconV3Page() {
  const index = projects.findIndex((p) => p.id === "laracon");
  const study = getCaseStudy("laracon");
  if (index < 0 || !study) notFound();
  const next = projects[(index + 1) % projects.length];
  return (
    <>
      <main id="main" className="case">
        <LaraconV3 study={study} project={projects[index]} />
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
