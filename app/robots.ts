import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/*
 * /robots.txt: lets search engines crawl the whole site and points them at the
 * sitemap. Only /api/ (the contact form's endpoint) is kept out.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    // Everything is open to every crawler, except the form endpoint (a POST-only API with nothing to index).
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
