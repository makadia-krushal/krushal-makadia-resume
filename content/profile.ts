/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT - every word on the site lives here.
 * ─────────────────────────────────────────────────────────────────────────
 *  Single source of truth: public/Krushal_Makadia_UIUX_4Years.pdf
 *  Nothing here is invented: every fact, date and number maps to the resume.
 *  Project case files are built only from what the resume says about each
 *  piece of work. Some visuals are concept mockups (see content/assets.ts).
 *
 *  Anything marked `placeholder: true` (or a "To add" note) is information
 *  that is NOT in the resume. It renders as a visible yellow "to add" note
 *  until you fill it in.
 */

import type { AssetKey, VideoSpec } from "./assets";

/* ── Identity ─────────────────────────────────────────────────────────── */

export const profile = {
  name: "Krushal Makadia",
  firstName: "Krushal",
  role: "UI/UX & Product Designer",
  discipline: "UI/UX · Visual · AI-assisted design",
  location: "Ahmedabad, India",
  company: "ViitorCloud Technologies",
  years: 4,
  email: "makadiakrushal7@gmail.com",
  links: {
    // LinkedIn, Dribbble, Behance and the Wix portfolio come from the resume’s
    // header; Instagram was given by Krushal.
    linkedin: "https://www.linkedin.com/in/krushal-makadia-167522240/",
    portfolio: "https://makadiakrushal2972.wixsite.com/sparkle297",
    dribbble: "https://dribbble.com/Krushal-Makadia",
    behance: "https://www.behance.net/krushalmakadia",
    instagram: "https://www.instagram.com/its_krushal/",
    // The PDF lives in /public. It contains a phone number: consider a
    // public version without it.
    resume: "/Krushal_Makadia_UIUX_4Years.pdf",
  },
} as const;

/* ── Menu and footer: the pages of the site ───────────────────────────── */

export type PageLink = { key: string; title: string; href: string; external?: boolean };

/** One list for the menu and the footer. The resume opens in a new tab. */
export const pages: PageLink[] = [
  { key: "home", title: "Home", href: "/" },
  { key: "about", title: "About", href: "/about" },
  { key: "portfolio", title: "Portfolio", href: "/portfolio" },
  { key: "contact", title: "Contact", href: "/contact" },
  { key: "resume", title: "Resume", href: "/Krushal_Makadia_UIUX_4Years.pdf", external: true },
];

/* ── Hero ─────────────────────────────────────────────────────────────── */

export const hero = {
  greeting: "Hello",
  // The mono tag next to the portrait.
  tag: "PIXEL",
  meet: "Meet",
  descriptor: "A UI/UX designer, product designer, visual designer and graphic designer with 4+ years of experience.",
  // Project names in the marquee strip above the menu, in this order.
  ticker: [
    "Laracon India",
    "Million Mind Tech City",
    "Highgrove Beds",
    "Centroid - Sanghavi Realty",
    "Rajyash Group",
    "Ratna Group",
    "Adani",
  ],
  // The handwritten line under the hero. The face reveals after the phrase.
  note: { before: "I design the screen, the system and, sometimes, ", phrase: "the event collateral", after: "." },
  portraitAlt: "Temporary portrait. Replace with your own photo in content/assets.ts.",
};

/** The stack of disciplines that sharpen as they scroll into focus. */
export const disciplines = [
  "UI/UX design",
  "Product design",
  "Mobile-app design",
  "Design systems",
  "Brand identity",
  "Event design",
  "Marketing design",
  "AI-assisted design",
];

export const statement = {
  // The newline sets the title on two lines (styled with white-space: pre-line).
  title: "My design doesn’t\nstop at the screen.",
  // Four lines, broken exactly as written (the \n marks the line ends).
  body:
    "I design digital experiences, visual identities, event collateral, and physical spaces.\n" +
    "Over the past four years, I’ve worked across different design disciplines,\n" +
    "bringing ideas to life from the first sketch to the final execution,\n" +
    "with a focus on making every detail meaningful.",
  cta: "see the work",
};

/* ── Before you ask (story) ───────────────────────────────── */

export const faq = [
  {
    q: "How long have you been designing?",
    a: "4+ years across digital products, web and mobile, design systems, branding and marketing.",
  },
  {
    q: "What’s your background?",
    a: "I earned my BCA and MSC.IT from Sardar Patel University, Anand. I later pursued UI/UX training at Tata STRIVE and earned a Google certification through Coursera.",
  },
  {
    q: "What are you doing now?",
    a: "UI/UX, graphics and AI-assisted creative workflows. Most recently I led the visual identity for Laracon India 2026.",
  },
  {
    q: "How do you use AI?",
    a: "Claude, ChatGPT, Codex and Google Flow, for ideation, exploration, content creation and faster production. the design decisions stay mine.",
  },
  {
    q: "How did you learn?",
    a: "Mostly by myself. with no senior guidance early on, i taught myself tools, trends and best practices, and it paid off in a promotion.",
  },
];

/* ── Journey ─────────────────────────────────────────────── */

export type Milestone = {
  when: string;
  org: string;
  role: string;
  place?: string;
  kind: "education" | "job" | "milestone";
  points: string[];
  /** A highlighted line shown above the bullets (a bold red lead-in, then text). */
  featured?: { lead: string; text: string };
  placeholder?: boolean;
  note?: string;
  asset?: AssetKey;
};

export const journey: Milestone[] = [
  {
    when: "Jun 2017 - May 2022",
    org: "Sardar Patel University",
    role: "BCA & MSc.IT",
    place: "Anand",
    kind: "education",
    points: [
      "Bachelor of Computer Applications, Jun 2017 - Apr 2020.",
      "Master of Science in Information Technology, Jun 2020 - May 2022.",
    ],
  },
  {
    when: "Jul - Nov 2022",
    org: "Tata STRIVE",
    role: "Trainee",
    place: "Anand",
    kind: "job",
    points: [
      "Built a strong foundation in UI/UX design through Tata STRIVE, a Tata Group skill-development initiative, further complemented by a Google certification earned through Coursera.",
    ],
  },
  {
    when: "Dec 2022 - May 2024",
    org: "Syndell Technologies",
    role: "UI/UX Designer, Graphic Designer\nand Video Editor",
    place: "Ahmedabad",
    kind: "job",
    points: [
      "End-to-end UI/UX for websites, web apps and mobile apps across diverse industries.",
      "Self-taught tools and best practices with no senior guidance.",
      "Promoted from Jr. UI/UX Designer to Design Team Lead, mentoring two designers for over a year.",
      "Work often earned direct client praise for creativity, attention to detail and timely delivery.",
    ],
    note: "promoted to team lead",
  },
  {
    when: "Jun - Jul 2024",
    org: "Independent Projects",
    role: "Freelance Designer",
    place: "Ahmedabad",
    kind: "job",
    points: ["Freelance design work during a short transition between full-time roles."],
  },
  {
    when: "Aug 2024 - Feb 2025",
    org: "Zorior",
    role: "UI/UX Designer, Graphic Designer\nand Video Editor",
    place: "Ahmedabad",
    kind: "job",
    points: [
      "UI/UX workflows for an international restaurant order-management and POS product.",
      "Software interfaces and related hardware touchpoints, designed for usability and consistency.",
    ],
  },
  {
    when: "Mar - Aug 2025",
    org: "Unada Labs",
    role: "UI/UX Designer",
    place: "Ahmedabad",
    kind: "job",
    points: [
      "Immersive Vista 360° virtual property experiences for real-estate projects.",
      "UI/UX across projects for eight client accounts.",
    ],
  },
  {
    when: "Aug 2025 - Present",
    org: "ViitorCloud Technologies",
    role: "UI/UX Designer, Graphic Designer &\nAI-assisted creative workflows",
    place: "Ahmedabad",
    kind: "job",
    featured: {
      lead: "Creative Lead, Laracon India 2026.",
      text: "Led the complete visual identity for an international Laravel developer conference, from website to on-ground collateral.",
    },
    points: [
      "UI/UX, product, visual, marketing, event and AI-assisted design for government and e-commerce clients.",
      "A digital credentialing platform for India's public sector and a full e-commerce site redesign.",
      "End-to-end delivery from concept to execution, with stakeholders and developers.",
      "Claude, ChatGPT, Codex and Google Flow woven into ideation and design.",
    ],
    note: "where I am today",
  },
];

/* ── Selected work ───────────────────────────────────────── */

export type Outcome = { value: number; prefix?: string; suffix: string; label: string };

/** "Highgrove Beds" → "highgrove-beds": the address of a case study, always made from the project's name. */
export const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export type Project = {
  /** An internal key (links the project to its case study); never shown in an address. */
  id: string;
  /** The case study's address, /work/<slug>. Made from `name` below, so it always matches. */
  slug: string;
  name: string;
  /**
   * The title shown on the homepage (Work section). TEMPORARY names where the real
   * project name is not known: edit them here. `name` above is used by the case pages.
   */
  workTitle: string;
  client: string;
  sector: string;
  /** Sector tag on the homepage card, when it differs from `sector` (used by the case pages). */
  workSector?: string;
  platform: string;
  status: "Delivered" | "In progress" | "Successfully Completed";
  role: string;
  /** Leave out when the resume does not name tools for the project. */
  tools?: string[];
  context: string;
  problem: string;
  contribution: string[];
  process: string[];
  outcomes: Outcome[];
  outcomeNote?: string;
  quote?: { text: string; by: string };
  link?: { label: string; href: string };
  /** `home` is optional: shown on the homepage card in place of `main`. */
  images: { main: AssetKey; detail: AssetKey; extra?: AssetKey; home?: AssetKey };
  /** Optional: a looping clip shown in the homepage work section in place of `images.main`. */
  video?: VideoSpec;
  motif: "forms" | "map" | "steps" | "film" | "wizard";
  annotation: string;
  /** Short copy beside the project on the homepage: the idea, and my part in it. */
  blurb: { idea: string; part: string };
};

/*
 * Outcomes below are COUNTS taken straight from the resume (editions,
 * touchpoints, accounts). No traffic, conversion or revenue figures are
 * claimed. Add real results where the notes say "To add".
 */
const projectList: Omit<Project, "slug">[] = [
  {
    id: "laracon",
    name: "Laracon India 2026",
    workTitle: "Laracon India 2026",
    client: "Laracon India",
    sector: "International Conference · Event design",
    platform: "Website, print & on-ground collateral",
    status: "Successfully Completed",
    role: "Creative Lead: Design & Visual Identity",
    context:
      "Laracon India is an international Laravel developer conference. I led its complete visual identity, from the website through to what people wear, hold and walk past on the day.",
    problem:
      "A large, community-driven event lives on many surfaces at once. The identity had to feel like one experience across screens and the physical venue.",
    contribution: [
      "Led and executed the complete visual identity for Laracon India 2026",
      "Owned design across digital and physical touchpoints: T-shirts, badges, lanyards, stage backdrops and digital creatives",
      "Partnered with organisers and stakeholders from early concept through on-ground execution",
    ],
    process: ["Concept", "Identity", "Website", "Event collateral", "On-ground"],
    outcomes: [
      { value: 1, suffix: " edition", label: "Laracon India 2026" },
      { value: 5, suffix: " touchpoints", label: "T-shirts, badges, lanyards, backdrops, digital" },
      { value: 1, suffix: " owner", label: "of the identity, end to end" },
    ],
    outcomeNote: "To add: attendance, speaker count or press for the 2026 event.",
    link: { label: "Visit Live Website", href: "https://laracon.in/laracon-2026/index.html" },
    images: { main: "laraconShowcase", detail: "laraconDetail", home: "laraconHome" },
    motif: "film",
    annotation: "one identity, screen to stage",
    blurb: {
      idea: "An international Laravel developer conference needed one identity that holds together from the website to the venue floor.",
      part: "I led the full visual identity: the website, T-shirts, badges, lanyards, stage backdrops and digital creatives, working with the organisers from first concept to on-ground execution.",
    },
  },
  {
    id: "credentialing",
    name: "Highgrove Beds",
    workTitle: "Highgrove Beds Ltd",
    client: "Highgrove Beds Ltd, UK",
    sector: "Bedding manufacturing · Enterprise software",
    platform: "Web dashboard",
    status: "Delivered",
    role: "UI/UX Designer",
    context:
      "An enterprise ordering and product-management dashboard for Highgrove Beds, a UK-based bedding manufacturer, designed early in my professional design career.",
    problem:
      "The catalogue runs past 700,000 products. The data is complex, yet everyday work such as building, pricing and placing an order had to feel simple.",
    contribution: [
      "Designed the end-to-end experience: information architecture, user flows and high-fidelity interfaces",
      "Shaped the order flow, from choosing a mattress, base, headboard or full set to placing the order with VAT and totals",
      "Made product, variation and price management clear at scale",
    ],
    process: ["Information architecture", "User flows", "High-fidelity interfaces"],
    outcomes: [{ value: 700000, suffix: "+ products", label: "managed from one dashboard" }],
    outcomeNote: "To add: launch results, once you can share them.",
    images: { main: "highgroveMain", detail: "credentialDetail", home: "highgroveHome" },
    motif: "forms",
    annotation: "700,000+ products, made simple",
    blurb: {
      idea: "A UK-based bedding manufacturer needed an intuitive enterprise dashboard to manage over 700,000 products, simplifying complex data and everyday operations.",
      part: "I designed the end-to-end user experience, from information architecture and user flows to high-fidelity interfaces. My focus was on making complex product management feel simple, intuitive, and scalable.",
    },
  },
  {
    id: "ecommerce",
    name: "E-commerce Site Redesign",
    workTitle: "Silvonar",
    client: "E-commerce client",
    sector: "925 sterling silver jewelry online store",
    platform: "Website",
    status: "Delivered",
    role: "UI/UX Designer",
    context:
      "A full e-commerce site redesign, from user flows and wireframes to production-ready responsive UI.",
    problem:
      "A redesign has to be scalable and business-focused while staying consistent with the brand across every page.",
    contribution: [
      "Designed user flows, wireframes and high-fidelity prototypes",
      "Delivered responsive, production-ready UI",
      "Worked closely with stakeholders and developers through delivery",
    ],
    process: ["Flows", "Wireframes", "High-fidelity", "Responsive", "Delivery"],
    outcomes: [{ value: 1, suffix: " full redesign", label: "of an e-commerce site, delivered" }],
    outcomeNote: "To add: the client's name, before/after screens and results (conversion, load time, etc.).",
    images: { main: "shopMain", detail: "shopDetail", home: "shopHome" },
    motif: "steps",
    annotation: "browse → choose → buy",
    blurb: {
      idea: "A sterling silver jewellery brand needed a refined digital presence that reflects its craftsmanship, contemporary style, and premium identity.",
      part: "I designed e-commerce visuals, promotional banners, and jewellery category imagery, focusing on consistent art direction and visual storytelling to create an elegant, cohesive shopping experience.",
    },
  },
  {
    id: "vista60",
    name: "Vista 360° Virtual Property Experiences",
    workTitle: "Centroid - Sanghavi Realty",
    client: "Real-estate clients",
    sector: "Real estate · Immersive",
    workSector: "Vista 360°",
    platform: "Interactive virtual experiences",
    status: "Delivered",
    role: "UI/UX Designer",
    context:
      "Immersive virtual property experiences that let prospective buyers explore real-estate projects digitally before visiting the actual site. Presented sky-high views, apartments, interiors, amenities, floor layouts and property environments.",
    problem:
      "Buyers had to understand a property they could not yet walk through. Navigation needed to be intuitive and the story of the space visual.",
    contribution: [
      "Designed and contributed to Vista 360° experiences for multiple real-estate projects",
      "Built intuitive navigation and visual storytelling across apartments, amenities and floor layouts",
      "Mapped UI/UX across projects for eight client accounts",
    ],
    process: ["Property story", "Navigation", "Interiors & amenities", "Floor layouts", "Review"],
    outcomes: [
      { value: 8, suffix: " clients", label: "accounts supported across projects" },
      { value: 6, suffix: " views", label: "sky-high, apartments, interiors, amenities, layouts, environments" },
    ],
    outcomeNote: "Client accounts: Global & Co., Casagrand, Skyi, Rajyash, Sora & Saki, Sattva Lummina, Centroid - Sanghavi Realty and Legal Discovery.",
    images: { main: "realtyMain", detail: "realtyDetail", home: "realtyHome" },
    motif: "map",
    annotation: "walk it before you visit it",
    blurb: {
      idea: "An immersive real estate experience that helps prospective buyers explore and visualise a property digitally, making the journey from discovery to decision more intuitive.",
      part: "I contributed to user journey mapping and UI/UX design, focusing on intuitive navigation, interactive property exploration, and visual storytelling to make the digital experience feel seamless and engaging.",
    },
  },
  {
    id: "restaurant-pos",
    name: "Restaurant Order-Management & POS",
    workTitle: "Restaurant Order-Management & POS",
    client: "International restaurant-tech product",
    sector: "Restaurant technology",
    platform: "Software interfaces & hardware touchpoints",
    status: "Delivered",
    role: "UI/UX Designer, Graphic Designer & Video Editor",
    context:
      "An international restaurant order-management and POS product. I designed the UI/UX workflows that simplify order processing and daily operations for restaurant staff.",
    problem:
      "Restaurant staff work fast and under pressure. The product needed to simplify order processing and stay efficient and consistent across software and hardware.",
    contribution: [
      "Designed UI/UX workflows for order management and POS",
      "Contributed to the end-to-end product ecosystem",
      "Designed software interfaces and related hardware touchpoints",
    ],
    process: ["Workflows", "Order flow", "Software UI", "Hardware touchpoints", "Consistency"],
    outcomes: [{ value: 2, suffix: " surfaces", label: "software interfaces and hardware touchpoints" }],
    outcomeNote: "To add: screens and the result for staff (speed, fewer errors) if you can share them.",
    images: { main: "posCover", detail: "posCover" },
    motif: "wizard",
    annotation: "fast for staff under pressure",
    blurb: {
      idea: "Restaurant staff work fast and under pressure. The product needed to simplify order processing and stay consistent across software and hardware.",
      part: "I designed UI/UX workflows for order management and POS, covering the software interfaces and the related hardware touchpoints.",
    },
  },
];

/** Every project, with its address made from its name. A new project only needs a `name`. */
export const projects: Project[] = projectList.map((p) => ({ ...p, slug: slugify(p.name) }));

/** What a project card needs, on the homepage and the portfolio page. */
export type WorkCard = Pick<Project, "id" | "workTitle" | "sector" | "workSector" | "images" | "video" | "blurb"> & {
  /** The case study's address. Without one, the card offers a way to ask instead. */
  caseHref?: string;
};

/** Projects shown as a card that have no case study page yet. */
const cardsOnly: WorkCard[] = [
  {
    id: "legal-discovery",
    workTitle: "Legal Discovery",
    sector: "Legal tech · Information design",
    images: { main: "legalMain", detail: "legalDetail", home: "legalHome" },
    blurb: {
      idea: "A legal platform designed to make complex information easier to navigate through a clear, structured, and intuitive digital experience.",
      part: "I worked on user journey mapping, information architecture, and interface design, focusing on simplifying navigation, improving visual hierarchy, and making the overall experience more accessible and user-friendly.",
    },
  },
];

/** Finds a card by project id. Its link always goes to that same project's case study. */
export function workCard(id: string): WorkCard {
  const p = projects.find((x) => x.id === id);
  const card = p ? { ...p, caseHref: `/work/${p.slug}` } : cardsOnly.find((x) => x.id === id);
  if (!card) throw new Error(`Unknown project: ${id}`);
  return card;
}

/**
 * The homepage's Work section, in this order. The restaurant POS project has a
 * case study but no card; add its id ("restaurant-pos") here to show one.
 */
export const homeWork: WorkCard[] = ["laracon", "credentialing", "ecommerce", "legal-discovery", "vista60"].map(workCard);

/**
 * The case study page for a name in the ticker (hero.ticker), if it has one:
 * the project whose work title starts with that name ("Laracon India" →
 * "Laracon India 2026" → /work/laracon-india-2026). Names without a case study return
 * undefined and stay plain text in the ticker.
 */
export function tickerCase(name: string): string | undefined {
  const key = name.trim().toLowerCase();
  const p = projects.find((x) => x.workTitle.toLowerCase().startsWith(key));
  return p ? `/work/${p.slug}` : undefined;
}

/* ── How I think ─────────────────────────────────────────── */

export const thinking = {
  headline: { before: "Start with the person.", highlight: "Then keep the whole system consistent." },
  steps: [
    {
      title: "Understand the problem",
      body: "User research and UX strategy come first: who it is for, and what the business actually needs from it.",
      evidence: "User Research · UX Strategy",
    },
    {
      title: "Research & explore",
      body: "Information architecture, user flows and usability testing, so the structure holds before anything is styled.",
      evidence: "IA · User Flows · Usability Testing",
    },
    {
      title: "Concept development",
      body: "Wireframes first, then high-fidelity prototypes and interaction design in Figma and Framer.",
      evidence: "Wireframing · Prototyping",
    },
    {
      title: "Visual storytelling",
      body: "Visual hierarchy and brand identity, from a landing page to a stage backdrop, so the story reads at any scale.",
      evidence: "Laracon India",
    },
    {
      title: "User experience",
      body: "Responsive, web and mobile UX that is user-centred, scalable and tied to a business goal.",
      evidence: "Web & Mobile UX",
    },
    {
      title: "Design systems",
      body: "Design systems and component libraries keep brand and visual consistency across every touchpoint.",
      evidence: "Component Libraries",
    },
    {
      title: "Execution & refinement",
      body: "End-to-end ownership with stakeholders and developers, with AI tools used for faster ideation and production.",
      evidence: "Claude · ChatGPT · Codex · Google Flow",
    },
  ],
};

/* ── Toolkit (straight from the resume, no % bars) ───────── */

export const toolkit = [
  {
    group: "UX & Craft",
    items: [
      "User Research",
      "UX Strategy",
      "Information Architecture",
      "User Flows",
      "Wireframing",
      "High-Fidelity Prototyping",
      "Interaction Design",
      "Usability Testing",
      "Responsive Design",
      "Web & Mobile UX",
      "Design Systems",
      "Component Libraries",
      "Visual Hierarchy",
    ],
  },
  {
    group: "Visual & Graphic Design",
    items: [
      "Visual Design",
      "Brand Identity",
      "Logo Design",
      "Layout Design",
      "Marketing Design",
      "Social Media Design",
      "Digital Campaigns",
      "Marketing Collateral",
      "Presentation Design",
      "Email Templates",
    ],
  },
  {
    group: "AI & Emerging Workflows",
    items: [
      "Generative AI",
      "AI-Assisted Design",
      "AI-Powered Ideation",
      "AI-Assisted Visual Exploration",
      "AI-Assisted Content Creation",
      "Bulk Image AI Generation",
    ],
    accent: true,
  },
  {
    group: "Design Tools",
    items: ["Figma", "Framer", "Adobe Photoshop", "Adobe Illustrator", "Adobe XD", "Jitter", "Wix", "Canva", "Sketch"],
  },
  {
    group: "AI Tools",
    items: ["Claude", "Claude Cowork", "Claude Design", "ChatGPT", "Codex", "Google Flow", "Gemini", "Figma Make"],
  },
];

/* ── Contact ──────────────────────────────────────────────────────────── */

export const finale = {
  // A sign-off, not a second ask: the ink CTA panel above is the one
  // invitation to get in touch, and the links below are the other ways in.
  lead: "Curious minds make great things together.",
  slogan: "Design it whole",
};
