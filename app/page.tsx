import { Contact, Details, Hero, Journey, Statement, Story, Think, Toolkit, Work } from "@/components/site/Sections";

/** The whole page, in running order. */
export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Statement />
        <Work />
        <Journey />
        <Story />
        <Think />
        <Toolkit />
        <Details />
      </main>
      <Contact />
    </>
  );
}
