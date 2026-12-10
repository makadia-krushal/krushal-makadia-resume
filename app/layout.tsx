import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Header } from "@/components/site/Header";
import { PixelCursor } from "@/components/site/PixelCursor";
import { MailFab, ScrollFX, Ticker } from "@/components/site/Client";
import { ContactDrawer } from "@/components/site/ContactDrawer";
import { INTRO_SCRIPT } from "@/components/site/introScript";
import { PAGE_TRANSITION_SCRIPT, PageTransition } from "@/components/site/PageTransition";
import { JsonLd } from "@/components/site/JsonLd";
import { profile } from "@/content/profile";
import { siteGraph } from "@/content/schema";
import { analytics, site } from "@/content/site";
import "./globals.css";

/* Type system
   Impact (system) / Anton fallback - huge condensed uppercase headlines
   Geist       - body copy
   Geist Mono  - labels, tags, brackets
   Caveat      - handwritten red notes */
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });

/* Title, description and the link preview (Open Graph and X cards). These are in
   the first HTML response, so WhatsApp, LinkedIn and other crawlers can read them.
   The preview image itself is app/opengraph-image.tsx (1200 x 630). */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  // Explicit, so there is no doubt: index every page and follow every link.
  // (Each page sets its own canonical URL; the home page does in app/page.tsx.)
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Search engine ownership checks: Google Search Console and Bing Webmaster
  // Tools (content/site.ts). Keep them: removing one un-verifies the site.
  verification: {
    google: site.googleVerification,
    other: { "msvalidate.01": site.bingVerification },
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: "/",
    siteName: profile.name,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f3e9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <body>
        <JsonLd data={siteGraph} />
        {/* Decides, before first paint, whether the homepage loading screen plays. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {/* Keeps a page covered on arrival when the last one left with the pixel transition. */}
        <script dangerouslySetInnerHTML={{ __html: PAGE_TRANSITION_SCRIPT }} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Ticker />
        <Header />
        {children}
        <MailFab />
        {/* The contact drawer, opened from the collaboration CTA on any page. */}
        <ContactDrawer />
        <ScrollFX />
        <PixelCursor />
        <PageTransition />
        {/* Analytics (Umami Cloud, content/site.ts). Loads after the page is
            interactive, so it never delays it; counts live-domain visits only. */}
        <Script
          src={analytics.umami.src}
          data-website-id={analytics.umami.websiteId}
          data-domains={analytics.umami.domains}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
