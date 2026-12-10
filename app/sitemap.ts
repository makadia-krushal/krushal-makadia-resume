import type { MetadataRoute } from "next";
import { caseStudies } from "@/content/caseStudies";
import { projects } from "@/content/profile";
import { site } from "@/content/site";

/*
 * /sitemap.xml: every public page, for search engines. Built at deploy time,
 * so new case studies are listed automatically. The URLs use the live address
 * from content/site.ts (the same one the pages give as their canonical URL).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // A fixed date (content/site.ts), not "now": Google ignores a lastmod that changes on every build.
  const now = new Date(site.lastUpdated);
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority,
  });

  // Only case studies that have a page (a study and its project both exist).
  const studies = caseStudies.filter((c) => projects.some((p) => p.id === c.slug)).map((c) => page(`/work/${c.slug}`, 0.7));

  return [page("/", 1), page("/portfolio", 0.9), page("/about", 0.8), page("/contact", 0.6), ...studies];
}
