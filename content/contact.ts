/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONTACT PAGE (/contact)
 * ─────────────────────────────────────────────────────────────────────────
 *  The words on the Contact page and its form. The project types come from
 *  the disciplines on the site (content/profile.ts), plus "something else".
 *  The form (components/site/ContactForm.tsx) posts to /api/contact
 *  (app/api/contact/route.ts), which emails it through Resend; the API key
 *  lives on the server only (RESEND_API_KEY, see .env.example).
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
 * The optional attachment. The browser checks these first for a quick answer;
 * the API route checks them again, plus the file's first bytes, because
 * anything sent from a browser can be faked. 4 MB keeps the whole request
 * under Vercel's 4.5 MB limit for a function's request body.
 */
export const attachment = {
  maxBytes: 4 * 1024 * 1024,
  // Extension → MIME types browsers report for it (some report none, e.g. for .zip).
  types: {
    pdf: ["application/pdf"],
    jpg: ["image/jpeg"],
    jpeg: ["image/jpeg"],
    png: ["image/png"],
    webp: ["image/webp"],
    docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
    zip: ["application/zip", "application/x-zip-compressed", "application/x-zip", "multipart/x-zip"],
  } as Record<string, string[]>,
  accept: ".pdf,.jpg,.jpeg,.png,.webp,.docx,.pptx,.zip",
  kinds: "PDF, JPG, PNG, WEBP, DOCX, PPTX or ZIP",
};

/** The file's extension, lower case, or "" when it has none. */
export const extOf = (name: string) => {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : "";
};

/** Why a file can't be attached, or null when it can. */
export function attachmentProblem(file: { name: string; size: number; type: string }): string | null {
  const allowed = attachment.types[extOf(file.name)];
  if (!allowed || (file.type && !allowed.includes(file.type))) return `Only ${attachment.kinds} files, please.`;
  if (file.size === 0) return "That file looks empty.";
  if (file.size > attachment.maxBytes) return "That file is over 4 MB. Try a smaller one, or share a link instead.";
  return null;
}

/** A courtesy limit per browser (the server limits too): sends in a window. */
export const sendLimit = { perWindow: 3, windowMs: 10 * 60 * 1000 };

/**
 * The invitation to work together that closes the Home, About, Portfolio and
 * case study pages (components/site/CollabCta.tsx), and the contact drawer it
 * opens (components/site/ContactDrawer.tsx). The drawer holds the same form
 * as the Contact page.
 */
export const collab = {
  label: "Available for collaborations",
  // Two lines; the second is set from the right, in red.
  lines: ["You bring the idea.", "I’ll bring the pixels."],
  body: "Have a project, an opportunity, or just something interesting to talk about?",
  button: "Let’s work together",
  drawer: {
    label: "Start a conversation",
    title: "Let’s work together.",
    close: "close",
    direct: "Rather write yourself?",
    /** Said once a visitor closes the drawer with something typed in it. */
    kept: "Your note is saved here until you send it.",
  },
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
    /* Optional: one file, and/or a link (for anything bigger, or a Figma file). */
    files: {
      before: "Files or a brief to look at?",
      optional: "optional",
      attach: "Attach a file",
      hint: "PDF, JPG, PNG, WEBP, DOCX, PPTX or ZIP · up to 4 MB",
      replace: "Replace",
      remove: "Remove file",
      or: "or share a link",
      placeholder: "Google Drive, Dropbox, Figma, WeTransfer…",
    },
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
      too_large: "That file is too large to send. Try one under 4 MB, or share a link instead:",
    },
  },
};
