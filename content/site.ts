/**
 * Site-wide details used for the page title, description and link previews.
 *
 * `url` must be the public HTTPS address of the live site: social platforms need
 * absolute URLs for the preview image. Set NEXT_PUBLIC_SITE_URL (for example in
 * Vercel → Settings → Environment Variables) if the site moves to a custom domain.
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://krushal-makadia.vercel.app").replace(/\/+$/, ""),
  title: "Meet Krushal — A UI/UX & Product Designer.",
  description: "Designing digital experiences, visual identities, and meaningful interactions with a multidisciplinary approach.",
  imageAlt: "Meet Krushal — A UI/UX & Product Designer. Krushal Makadia's portfolio.",
};
