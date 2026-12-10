/**
 * Site-wide details used for the page title, description and link previews.
 *
 * `url` must be the public HTTPS address of the live site: social platforms need
 * absolute URLs for the preview image. Set NEXT_PUBLIC_SITE_URL (for example in
 * Vercel → Settings → Environment Variables) if the site moves to a custom domain.
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://krushal-makadia.vercel.app").replace(/\/+$/, ""),
  title: "Krushal Makadia | UI/UX & Product Designer, Ahmedabad",
  description: "Krushal Makadia is a UI/UX, product and visual designer in Ahmedabad, India, with 4+ years designing digital experiences, visual identities and events.",
  /** When the content last changed. The sitemap reports it, so update it when you edit the site (a date that changes on every deploy makes Google ignore it). */
  lastUpdated: "2026-12-10",
  imageAlt: "Meet Krushal - A UI/UX & Product Designer. Krushal Makadia's portfolio.",
  /**
   * Google Search Console ownership token, published as
   * <meta name="google-site-verification"> on every page (app/layout.tsx).
   * Public by design. Keep it after verifying: removing it un-verifies the site.
   */
  googleVerification: "ZNtOK0j9PJMMVWwd-RM90RgzpNF3WuDGLPKJJzu50lg",
  /** Bing Webmaster Tools ownership token (<meta name="msvalidate.01">). Same rules. */
  bingVerification: "8C6F83B0C5452E409B49757CEA06B574",
};

/**
 * Visitor analytics: Umami Cloud (https://cloud.umami.is). Cookieless and
 * privacy-friendly; the website ID is public by design (it is in every page).
 *
 * Only visits on the live domain (the host of `site.url`) are counted, so
 * local development and Vercel preview deployments don't skew the numbers.
 * If the site moves to a custom domain, NEXT_PUBLIC_SITE_URL updates this too.
 */
export const analytics = {
  umami: {
    src: "https://cloud.umami.is/script.js",
    websiteId: "2c8e0b4f-9cda-4363-bea9-46edeea596ef",
    domains: new URL(site.url).hostname,
  },
};
