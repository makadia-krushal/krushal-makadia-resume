/*
 * Copy for the Laracon India 2026 case study
 * (components/site/LaraconCase.tsx, served at /work/laracon-india-2026).
 *
 * Written from the facts in content/profile.ts and content/caseStudies.ts and
 * from what the finished designs show. There are no invented metrics, quotes
 * or results. To add when public: attendance, speaker count or press.
 */

type Point = { title: string; body: string };

export const laracon = {
  challenge: {
    title: "The challenge",
    lead: "A conference lives on many surfaces at once. People meet it on a phone, wear it on a T-shirt and sit in front of it for two days. It had to feel like the same event every time.",
    points: [
      { title: "Every size", body: "The same identity had to hold up as a small print on a chest and on a screen as wide as the stage." },
      { title: "Every role", body: "Attendees, speakers, volunteers and crew all carry it, and each group needs to be easy to recognise in a crowd." },
      { title: "Two homes", body: "It is a Laravel event and an Indian one. The design had to belong to both, without one looking added on." },
    ] satisfies Point[],
  },
  role: {
    title: "My contribution",
    lead: "As Creative Lead, I owned the design from the first concept through to the event itself.",
    points: [
      { title: "Visual identity", body: "I led the complete look of the event, and kept it consistent across every piece that followed." },
      { title: "Digital design", body: "I designed the website and the digital creatives, including the speaker announcements." },
      { title: "Physical design", body: "I designed the T-shirts, badges, lanyards and stage backdrops people would wear, hold and walk past." },
      { title: "Working with people", body: "I partnered with organisers and stakeholders end to end, from early concept through on-ground execution." },
    ] satisfies Point[],
  },
  process: {
    title: "The process",
    lead: "Each stage gave the next one something to build on, so nothing had to be designed from zero twice.",
    steps: [
      { title: "Concept", body: "Setting the early direction together with the organisers and stakeholders." },
      { title: "Identity", body: "Turning that direction into a few shared parts: the elephant, the stamp, the wordmark and the colours." },
      { title: "Website", body: "Putting those parts to work first on the conference’s digital front door." },
      { title: "Collateral", body: "Carrying them over to clothing, badges, lanyards, backdrops and digital creatives." },
      { title: "On the ground", body: "Seeing the identity through at the venue, where all the pieces finally meet." },
    ] satisfies Point[],
  },
  decisions: {
    title: "Creative decisions",
    lead: "Five choices do most of the work. Each one answers a part of the challenge.",
    elephant: {
      title: "An elephant that belongs to both",
      body: [
        "The main character is an elephant drawn in fine ornamental linework. Look at the cloth on its back and you find the Laravel mark, sitting inside the pattern as if it had always been there.",
        "One drawing says where the event is and who it is for. It needs no caption, so it can stand alone on a bag, a shirt or a stage.",
      ],
    },
    stamp: {
      title: "A postage stamp to hold it all",
      body: [
        "The elephant sits in a postage stamp marked Ahmedabad and 2026, cancelled with a round Laracon.in postmark. A stamp suits an event that people travel to, and it gives the place and the year a natural home.",
        "On the website it balances the name, the dates and the ticket button in the first view. The speaker announcements use the same frame, with a portrait in place of the elephant.",
      ],
    },
    palette: {
      title: "Three colours and one loud name",
      body: [
        "Orange, ink and paper cover almost everything. The wordmark is set in heavy, narrow capitals, with only the .IN in orange, so it stays readable from the back row and still points to the web address.",
      ],
      inks: [
        { name: "Orange", value: "#ff9933" },
        { name: "Ink", value: "#1c1b1a" },
        { name: "Paper", value: "#f7f8fa" },
      ],
    },
    badges: {
      title: "One badge, four roles",
      body: [
        "Every badge shares one layout. Only the band at the bottom changes: orange for attendees, blue for speakers, purple for crew and pink for volunteers.",
        "The colour tells you who someone is before you are close enough to read the word. It is also the one place where the palette is allowed to open up, because here colour has a job.",
      ],
    },
    tee: {
      title: "A shirt worth keeping",
      body: [
        "The front carries only a small event name on the chest. The back holds the elephant and the line “Code. Ship. Repeat.”",
        "Keeping the front quiet makes it a shirt first and event merchandise second.",
      ],
    },
  },
  outcome: {
    title: "The outcome",
    lead: "Laracon India 2026 is complete. One identity ran from the website to the stage in Ahmedabad.",
    points: [
      { title: "One system", body: "The elephant, stamp, wordmark and colours carried every piece, on screen and in the hall." },
      { title: "Five touchpoints", body: "T-shirts, badges, lanyards, stage backdrops and digital creatives, all alongside the website." },
      { title: "One owner", body: "The design stayed with one creative lead from the first concept to on-ground execution." },
    ] satisfies Point[],
  },
};
