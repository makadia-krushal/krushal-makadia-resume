import type { MetadataRoute } from "next";
import { assets, type AssetKey } from "@/content/assets";
import { caseStudies } from "@/content/caseStudies";
import { highgrove, screens } from "@/content/highgrove";
import { projects } from "@/content/profile";
import { site } from "@/content/site";

/*
 * /sitemap.xml: every public page, for search engines. Built at deploy time,
 * so new case studies are listed automatically. The URLs use the live address
 * from content/site.ts (the same one the pages give as their canonical URL).
 *
 * Each page also lists its real images (<image:image>), so Google Images can
 * find the work. Concept visuals (concept: true in content/assets.ts) are
 * left out on purpose: they are not client work and must not be indexed as it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // A fixed date (content/site.ts), not "now": Google ignores a lastmod that changes on every build.
  const lastModified = new Date(site.lastUpdated);

  // Absolute URL for a public file; image entries must be absolute.
  const abs = (src: string) => (src.startsWith("http") ? src : `${site.url}${src}`);
  // Unique, absolute image URLs.
  const imgs = (srcs: string[]) => [...new Set(srcs.map(abs))];
  // Only real (non-concept) assets.
  const real = (keys: (AssetKey | undefined)[]) =>
    keys.flatMap((k) => (k && !("concept" in assets[k]) ? [assets[k].src] : []));

  const page = (path: string, priority: number, images: string[] = []): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
    ...(images.length ? { images: imgs(images) } : {}),
  });

  // Real project images: the homepage shows each project's main picture, the portfolio shows all of them.
  const homeImages = real(projects.map((p) => p.images.home ?? p.images.main));
  const workImages = real(projects.flatMap((p) => [p.images.main, p.images.detail, p.images.extra]));
  const portrait = real(["portraitSketch", "portrait"]);

  // Images per case study page. Highgrove (/work/highgrove-beds) has its own real screens;
  // the others show their cover, which is listed only once it is a real image.
  const studyImages = (slug: string, cover: AssetKey): string[] =>
    slug === "credentialing" ? [highgrove.hero.image.src, ...Object.values(screens).map((s) => s.src)] : real([cover]);

  // Only case studies that have a page (a study and its project both exist).
  const studies = caseStudies
    .flatMap((c) => {
      const p = projects.find((x) => x.id === c.slug);
      return p ? [page(`/work/${p.slug}`, 0.7, studyImages(c.slug, c.cover.asset))] : [];
    });

  return [
    page("/", 1, [...portrait, ...homeImages]),
    page("/portfolio", 0.9, workImages),
    page("/about", 0.8, portrait),
    page("/contact", 0.6),
    ...studies,
  ];
}
