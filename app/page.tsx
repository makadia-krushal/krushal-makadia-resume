import type { Metadata } from "next";
import { SectionGaps } from "@/components/site/Client";
import { CollabCta } from "@/components/site/CollabCta";
import { Intro } from "@/components/site/Intro";
import { Contact, Hero, Statement, Story, Think, Toolkit, Work } from "@/components/site/Sections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The whole page, in running order. */
export default function Home() {
  return (
    <>
      <Intro />
      <main id="main">
        <Hero />
        <Statement />
        <Work />
        <Story />
        <Think />
        <Toolkit />
        <CollabCta />
      </main>
      <Contact />
      <SectionGaps />
    </>
  );
}
