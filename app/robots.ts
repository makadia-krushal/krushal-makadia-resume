import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/*
 * /robots.txt: lets search engines crawl the whole site and points them at the
 * sitemap. Nothing on the site is private (there are no API routes or admin
 * pages), so nothing is disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
