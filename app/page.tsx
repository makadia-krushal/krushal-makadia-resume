import { SectionGaps } from "@/components/site/Client";
import { Intro } from "@/components/site/Intro";
import { Contact, Hero, Journey, Statement, Story, Think, Toolkit, Work } from "@/components/site/Sections";

/** The whole page, in running order. */
export default function Home() {
  return (
    <>
      <Intro />
      <main id="main">
        <Hero />
        <Statement />
        <Work />
        <Journey />
        <Story />
        <Think />
        <Toolkit />
      </main>
      <Contact />
      <SectionGaps />
    </>
  );
}
