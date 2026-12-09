/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONTACT PAGE (/contact)
 * ─────────────────────────────────────────────────────────────────────────
 *  The words on the Contact page and its form. The project types come from
 *  the disciplines on the site (content/profile.ts), plus "something else".
 *  The form posts to /api/contact (app/api/contact/route.ts).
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
 * anything sent from a browser can be faked.
 */
export const attachment = {
  maxBytes: 10 * 1024 * 1024, // 10 MB
  // Extension → MIME types browsers report for it (some report none for .zip).
  types: {
    pdf: ["application/pdf"],
    jpg: ["image/jpeg"],
    jpeg: ["image/jpeg"],
    png: ["image/png"],
    docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    zip: ["application/zip", "application/x-zip-compressed", "application/x-zip", "multipart/x-zip"],
  } as Record<string, string[]>,
  accept: ".pdf,.jpg,.jpeg,.png,.docx,.zip",
};

/** The file's extension, lower case, or "" when it has none. */
export const extOf = (name: string) => {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : "";
};

/** Why a file can't be attached, or null when it can. */
export function attachmentProblem(file: { name: string; size: number; type: string }): string | null {
  const allowed = attachment.types[extOf(file.name)];
  if (!allowed || (file.type && !allowed.includes(file.type))) return "Only PDF, JPG, PNG, DOCX or ZIP files, please.";
  if (file.size === 0) return "That file looks empty.";
  if (file.size > attachment.maxBytes) return "That file is over 10 MB. Try a smaller one.";
  return null;
}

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
    attach: {
      label: "Attach a file (optional)",
      hint: "PDF, JPG, PNG, DOCX or ZIP · up to 10 MB",
      remove: "Remove file",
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
      rate_limited: "That’s a few messages in a row. Try again in a minute, or email me directly:",
      send_failed: "Something went wrong on my side and the message wasn’t sent. Try again in a moment, or email me directly:",
      too_large: "That file is too big to send. Keep it under 10 MB, or email it to me directly:",
      too_fast: "That was quick! Give it a second and press send again.",
      network: "Couldn’t reach the server, so nothing was sent. Check your connection and try again, or email me directly:",
    },
  },
};
