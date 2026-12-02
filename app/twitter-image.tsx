/* X/Twitter uses the same 1200 x 630 preview image as Open Graph. Next.js adds
   twitter:image (absolute URL) from this file. */
import OgImage from "./opengraph-image";
import { site } from "@/content/site";

export const alt = site.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default OgImage;
