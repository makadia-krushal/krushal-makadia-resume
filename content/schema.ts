/**
 * schema.org structured data (JSON-LD), built only from facts already on the
 * site (content/profile.ts and content/site.ts): nothing is invented.
 * The Person and WebSite nodes carry fixed @ids, so every page can point at them.
 */
import { profile } from "./profile";
import { site } from "./site";

export const ids = {
  person: `${site.url}/#person`,
  website: `${site.url}/#website`,
};

const abs = (path: string) => `${site.url}${path === "/" ? "/" : path}`;

/** On every page: who this is, and the site itself. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": ids.person,
      name: profile.name,
      url: `${site.url}/`,
      jobTitle: profile.role,
      description: site.description,
      image: `${site.url}/images/krushal-makadia.webp`,
      address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressCountry: "IN" },
      worksFor: { "@type": "Organization", name: profile.company },
      knowsAbout: ["UI/UX design", "Product design", "Visual design", "Graphic design", "Event design"],
      // Dribbble is left out while that profile is not public (it returns 404, which weakens the profile links for search engines).
      sameAs: [profile.links.linkedin, profile.links.behance, profile.links.instagram, profile.links.portfolio],
    },
    {
      "@type": "WebSite",
      "@id": ids.website,
      url: `${site.url}/`,
      name: `${profile.name} - Portfolio`,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": ids.person },
    },
  ],
};

/** A trail of pages, for the breadcrumb shown under the result in search. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
  };
}

/** A page of a given schema.org type that belongs to this site. */
export function webPage(type: "ProfilePage" | "CollectionPage" | "ContactPage" | "WebPage", path: string, name: string, description: string, extra: Record<string, unknown> = {}) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${abs(path)}#page`,
    url: abs(path),
    name,
    description,
    inLanguage: "en",
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.person },
    ...extra,
  };
}

/** A case study: a creative work authored by Krushal. */
export function caseStudy(path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${abs(path)}#work`,
    url: abs(path),
    name,
    description,
    inLanguage: "en",
    author: { "@id": ids.person },
    creator: { "@id": ids.person },
    isPartOf: { "@id": ids.website },
    image: `${site.url}/opengraph-image`,
  };
}
