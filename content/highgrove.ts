/*
 * Copy and screens for the Highgrove Beds case study
 * (components/site/HighgroveCase.tsx, served at /work/credentialing).
 *
 * Everything here comes from the project brief and from what the delivered
 * screens show. There are no invented metrics, research findings or results:
 * the only number, 700,000+ products, is from the brief.
 */

export type Shot = { src: string; alt: string; width: number; height: number };

const shot = (name: string, alt: string, height: number): Shot => ({
  src: `/images/highgrove/${name}.webp`,
  alt,
  width: 2000,
  height,
});

export const screens = {
  tiles: shot(
    "tiles",
    "Highgrove ordering, step one: four large photo tiles for Mattress, Base, Headboard and Full Set under a progress bar, beside the dark sidebar.",
    1389,
  ),
  configurator: shot(
    "configurator",
    "Highgrove full set configurator: the bed photo on the left, product details at the top and every option on the right as labelled groups: size, springs, headboard height and size, headboard, split headboard and feet.",
    1404,
  ),
  review: shot(
    "place1",
    "Highgrove Place Order screen: customer details and delivery dates, a line-item table with product code, quantity, discount and unit prices, then sub-total, VAT and total above Add More and Place Order.",
    1389,
  ),
  list: shot(
    "fullsetlist",
    "Highgrove Full Set product list: one table with search, status filters, bulk actions and pagination, each row showing a product's code, name and status.",
    1410,
  ),
};

export const highgrove = {
  hero: {
    kicker: "Case file 02 · Enterprise ordering dashboard",
    title: "Highgrove Beds",
    /** The two-line subtitle under the title (one entry per line). */
    subtitle: ["Ordering dashboard for a UK bed maker,", "keeping 700,000+ products easy to order."],
    line: "700,000 products. One calm way to order.",
    summary:
      "An ordering and product-management dashboard for Highgrove Beds, a UK bed maker. I designed how the sales team builds, prices and places orders, and how a catalogue of more than 700,000 products stays manageable.",
    meta: [
      ["Client", "Highgrove Beds Ltd, UK"],
      ["Role", "UI/UX Designer"],
      ["Company", "Syndell Technologies"],
      ["Timeline", "2022 – 2024"],
      ["Platform", "Web dashboard, desktop"],
    ] as [string, string][],
    image: {
      src: "/images/highgrove/hero.webp",
      alt: "The Highgrove Beds ordering portal on a tablet held in both hands, under the Highgrove logo: the Add New Order screen with photo tiles for Mattress, Base, HeadBoard and Full Set beside the dark sidebar.",
      width: 2000,
      height: 1125,
      where: "Orders · Add new order",
      caption: "The ordering portal, step one: pick a product",
    },
  },

  challenge: {
    heading: "Complexity that orders can't afford",
    lead: "Highgrove sells mattresses, bases, headboards and full bed sets to trade customers. Every order combines many options, and every customer has their own prices.",
    stat: "700,000+",
    statLabel: "products in the catalogue",
    notes: [
      { title: "Many options, one product", body: "A full set combines size, springs, headboard, feet and more. Each choice changes the code and the price." },
      { title: "A price for every customer", body: "Prices are set by customer and product group, so the right figure has to appear on every line." },
      { title: "Busy, repetitive work", body: "The team orders all day. Every extra click or unclear field costs time and invites mistakes." },
    ],
  },

  approach: {
    heading: "My role & process",
    lead: "As the UI/UX designer at Syndell Technologies, where I began my professional design career, I shaped the product end to end, from its structure to the final screens, working with the developers who built it.",
    steps: [
      { title: "Discovery", body: "How an order comes together and how prices change." },
      { title: "Structure", body: "Every task grouped into one clear sidebar." },
      { title: "User flows", body: "Customer, category, configure, review, place." },
      { title: "Wireframes", body: "Tables, filters and forms settled before styling." },
      { title: "Interface", body: "High-fidelity screens from one shared component set." },
    ],
  },

  solution: {
    heading: "Designed for getting orders right",
    headingLines: ["Designed for getting", "orders right"],
    intro: "The heart of the product is the order: pick a product, configure it, check it, place it. Every decision below serves that one flow.",
    configure: "Configure: every option for the product on one screen, beside its photo.",
    review: "Review: each line with its code, discount and prices, then sub-total, VAT and total.",
    decisions: [
      { shot: "tiles", where: "Orders · New order", title: "Start from what people buy", body: "Ordering opens with four photo tiles, mattress, base, headboard and full set, because the team thinks in products, not codes." },
      { shot: "configurator", where: "Orders · Configure full set", title: "All options in one view", body: "Choices sit in labelled groups beside the photo. Nothing hides in a dropdown, so a wrong combination stands out." },
      { shot: "review", where: "Orders · Place order", title: "Check before you commit", body: "The review shows every line and the totals. Add More and Place Order sit apart, so placing an order is always deliberate." },
      { shot: "list", where: "Products · Full sets", title: "One table that scales", body: "Products, variations and prices share one pattern: search, status, bulk actions, pages. New lines add rows, not screens." },
    ] as { shot: keyof typeof screens; where: string; title: string; body: string }[],
  },

  outcome: {
    points: [
      { title: "A home for every task", body: "Orders, products and prices each have one clear place." },
      { title: "Mistakes caught early", body: "Grouped options and visible totals surface errors before an order is placed." },
      { title: "Built to grow", body: "Shared components let the catalogue expand without new screens." },
    ],
    statement: "One dashboard where a correctly configured order takes a few clear steps, and 700,000+ products, variations and prices stay under control.",
    reflection:
      "Highgrove was one of my first real products. It taught me that enterprise design isn't about showing less data, it's about making the next step obvious, and that is still how I approach complex interfaces.",
    note: "Launch figures and client feedback aren't mine to share, so this case study shows the design itself.",
  },
};
