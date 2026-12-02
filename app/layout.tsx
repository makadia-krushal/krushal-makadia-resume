import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/site/Header";
import { PixelCursor } from "@/components/site/PixelCursor";
import { MailFab, ScrollFX, Ticker } from "@/components/site/Client";
import { profile } from "@/content/profile";
import "./globals.css";

/* Type system
   Impact (system) / Anton fallback – huge condensed uppercase headlines
   Geist       – body copy
   Geist Mono  – labels, tags, brackets
   Caveat      – handwritten red notes */
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });

export const metadata: Metadata = {
  title: `meet ${profile.firstName}. a UI/UX and product designer.`,
  description: `${profile.name} is a ${profile.role} in ${profile.location}, designing products, brands and events that feel like one experience.`,
  openGraph: {
    title: `meet ${profile.firstName}. a UI/UX and product designer.`,
    description: "Four years of designing the screen, the system and the stage backdrop.",
    type: "website",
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
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Ticker />
        <Header />
        {children}
        <MailFab />
        <ScrollFX />
        <PixelCursor />
      </body>
    </html>
  );
}
