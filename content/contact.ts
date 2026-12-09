/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONTACT PAGE (/contact)
 * ─────────────────────────────────────────────────────────────────────────
 *  The words on the Contact page and its form. The project types come from
 *  the disciplines on the site (content/profile.ts), plus "something else".
 *  The form sends through Web3Forms from the browser
 *  (components/site/ContactForm.tsx); its access key comes from
 *  NEXT_PUBLIC_WEB3FORMS_KEY (see .env.example).
 */

export const projectTypes = [
  "UI/UX design",
  "Product design",
  "Mobile app",
  "Brand identity",
  "Event design",
  "Marketing design",
  "Something else",
] as const;

/**
 * Web3Forms (https://web3forms.com) delivers the form to Krushal's inbox.
 * The free plan accepts submissions from browsers only, and has no file
 * attachments, so the form has none.
 */
export const web3forms = {
  endpoint: "https://api.web3forms.com/submit",
  /** The email's subject starts with this, then the name and project type. */
  subject: "New enquiry from the portfolio",
  /** Shown as the sender's name in the inbox. */
  fromName: "Krushal Makadia · Portfolio",
  /** A courtesy limit per browser: this many sends in this window. */
  limitPerWindow: 3,
  limitWindowMs: 10 * 60 * 1000,
};

export const contact = {
  meta: {
    title: "Contact · Krushal Makadia",
    description: "Have something in mind? Write to Krushal Makadia, UI/UX and product designer in Ahmedabad, India.",
  },
  // Three lines, broken exactly here; the last one is red.
  title: ["Good ideas", "deserve", "good design."],
  lead: "Have something in mind? Let’s turn it into something worth experiencing.",
  availability: "Available for collaborations",
  place: "Ahmedabad, India · IST (UTC+5:30)",

  /* The form reads as a note you finish, a line at a time. */
  form: {
    hello: "Hi Krushal,",
    name: { before: "my name is", placeholder: "your name" },
    email: { before: "and you can reach me at", placeholder: "email address" },
    type: { before: "I’m thinking about" },
    idea: { before: "Here’s the idea:", placeholder: "Tell me about your idea: what it is, who it’s for, and anything you already know." },
    send: "send it over",
    sending: "sending",
    privacy: "Your details are only used to reply to you.",
    done: {
      title: "Got it. Thank you!",
      body: (name: string, email: string) => `It’s in my inbox now. I’ll read it properly and write back to ${email} soon, ${name}.`,
      stamp: "Delivered",
      again: "write another",
    },
    errors: {
      not_configured: "The form can’t send messages just yet. Nothing was sent. Please email me directly instead:",
      rate_limited: "That’s a few messages in a row. Try again in a few minutes, or email me directly:",
      send_failed: "Something went wrong and the message wasn’t sent. Try again in a moment, or email me directly:",
      too_fast: "That was quick! Give it a second and press send again.",
      network: "Couldn’t reach the mail service, so nothing was sent. Check your connection and try again, or email me directly:",
    },
  },
};
