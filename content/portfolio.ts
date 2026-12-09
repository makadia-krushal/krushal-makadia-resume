/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PORTFOLIO PAGE (/portfolio)
 * ─────────────────────────────────────────────────────────────────────────
 *  The nine projects, in this order. Nothing new is written here: projects
 *  that already have copy on the site take it from `projects` in profile.ts
 *  (the same name, description, contributions, images and case file the
 *  homepage shows). Projects with no copy yet show their name only, with a
 *  "details on request" line, until you add them here.
 *
 *  To add details for a project, give it a `from` (an existing project id)
 *  or fill in the fields directly.
 */

import type { AssetKey } from "./assets";
import { projects } from "./profile";

export type Exhibit = {
  id: string;
  name: string;
  /** Design discipline, as the homepage tags it. */
  discipline?: string;
  overview?: string;
  contribution?: string;
  /** Main picture first; one or two more are optional. */
  images?: AssetKey[];
  /** The case file, when there is one. */
  caseHref?: string;
  /** A short, factual note for projects with no copy yet. */
  note?: string;
};

/** Builds an exhibit from a project already on the homepage. */
const fromProject = (id: string, name: string): Exhibit => {
  const p = projects.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown project: ${id}`);
  return {
    id,
    name,
    discipline: p.workSector ?? p.sector,
    overview: p.blurb.idea,
    contribution: p.blurb.part,
    images: [p.images.main, p.images.detail, ...(p.images.extra ? [p.images.extra] : [])],
    caseHref: `/work/${p.id}`,
  };
};

export const portfolio = {
  meta: {
    title: "Selected work · Krushal Makadia",
    description:
      "Selected work by Krushal Makadia: event identity, enterprise dashboards, real-estate experiences, legal tech and e-commerce design.",
  },
  title: "Selected work.",
  // From the homepage statement.
  lead: "Digital experiences, visual identities, event collateral and physical spaces, from the first sketch to the final execution.",

  exhibits: [
    fromProject("laracon", "Laracon India"),
    { id: "million-mind", name: "Million Mind Tech City" },
    fromProject("credentialing", "Highgrove Beds Ltd"),
    fromProject("zorior", "Centroid - Sanghavi Realty"),
    // Rajyash is one of the client accounts named in the Vista 360° work (resume).
    {
      id: "rajyash",
      name: "Rajyash Group",
      note: "One of the client accounts behind the Vista 360° virtual property experiences at Unada Labs.",
    },
    { id: "ratna", name: "Ratna Group" },
    { id: "adani", name: "ADANI" },
    fromProject("vista60", "Legal Discovery"),
    fromProject("ecommerce", "Silvonar"),
  ] satisfies Exhibit[],
};
