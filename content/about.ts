/**
 * ─────────────────────────────────────────────────────────────────────────
 *  ABOUT PAGE (/about)
 * ─────────────────────────────────────────────────────────────────────────
 *  Same rule as the rest of the site: every fact comes from the resume
 *  (public/Krushal_Makadia_UIUX_4Years.pdf) or from copy already on the site
 *  (content/profile.ts). Anything personal the resume does not cover is a
 *  yellow "To add" note until it is filled in.
 *
 *  The page in order: who I am → the journey (the career section that used
 *  to be on the homepage) → how I work → what I do → an invitation to work together.
 */


export const about = {
  meta: {
    title: "About · Krushal Makadia",
    description:
      "Krushal Makadia is a UI/UX and product designer in Ahmedabad, India, with 4+ years across digital products, design systems, brands and event design.",
  },

  /* Opening */
  hero: {
    // Two lines, broken exactly here.
    title: ["Built pixel", "by pixel."],
    // The handwritten aside beside the title.
    note: "still being built",
    intro: [
      "I’m Krushal, a UI/UX and product designer from Ahmedabad, India. For more than four years I’ve designed digital products, web and mobile experiences, design systems, brands and marketing, and lately a conference you can walk through.",
      "Most recently I led the visual identity for Laracon India 2026. I like owning a thing end to end: the first flow, the last pixel and the people in between.",
    ],
    facts: [
      { k: "Based in", v: "Ahmedabad, India" },
      { k: "Designing for", v: "4+ years" },
      { k: "Working as", v: "UI/UX & Product Designer" },
      { k: "Recently led", v: "Laracon India 2026" },
    ],
  },

  /* 02 · How I work: four lines, each backed by copy already on the site */
  approach: {
    title: "How I like to work.",
    principles: [
      {
        line: "Start with the person.",
        body: "User research and UX strategy come first: who it is for, and what the business actually needs from it.",
      },
      {
        line: "Keep the whole system consistent.",
        body: "Design systems and component libraries keep brand and visual consistency across every touchpoint.",
      },
      {
        line: "Own it end to end.",
        body: "From the first sketch to the final execution, working closely with stakeholders and developers.",
      },
      {
        line: "Let AI speed up the making.",
        body: "Claude, ChatGPT, Codex and Google Flow help with ideation, exploration and faster production. The design decisions stay mine.",
      },
    ],
  },

  /* 03 · What I do: the disciplines (from profile.ts) */
  range: {
    title: "One designer, many surfaces.",
    lead: "I design digital experiences, visual identities, event collateral and physical spaces.",
    hint: "Point at a discipline",
  },
};
