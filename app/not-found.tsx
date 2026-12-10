import type { Metadata } from "next";
import { EscapeArtboard } from "@/components/site/EscapeArtboard";

// Shown for any address that isn't a page of this site. Next serves it with a
// real 404 status; it is kept out of search results but its links can be followed.
export const metadata: Metadata = {
  title: "Page not found",
  description: "Lost in the artboard. Head back to the portfolio, or play a round of Escape the Artboard first.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main" className="ea">
      <EscapeArtboard />
    </main>
  );
}
