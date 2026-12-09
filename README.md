# Krushal Makadia, explained

A scroll-driven editorial documentary portfolio. Next.js 16 (App Router), React 19, TypeScript, CSS Modules. No animation libraries.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (static)
```

## Single source of truth

`public/Krushal_Makadia_UIUX_4Years.pdf` is the only source. Every fact, date and count on the site comes from it. No results, client quotes or statistics are invented.

## Where things live

| What | File |
| --- | --- |
| Every word on the site | `content/profile.ts` |
| Case study pages (`/work/[slug]`) | `content/caseStudies.ts`, `components/case/` |
| Every image (temporary + final) | `content/assets.ts` |
| Page sections | `components/site/Sections.tsx` |
| Scroll effects, ticker, mail button | `components/site/Client.tsx` |
| Colours, type, all styles | `app/globals.css` |

## Pages

| Route | Page | Words |
| --- | --- | --- |
| `/` | Home | `content/profile.ts` |
| `/about` | About (includes the Journey section) | `content/about.ts` |
| `/portfolio` | Selected work | `content/portfolio.ts` |
| `/contact` | Contact and enquiry form | `content/contact.ts` |
| `/work/[slug]` | Case files | `content/caseStudies.ts` |

The menu and footer links come from `pages` in `content/profile.ts`. Moving between pages uses a pixel cover (`components/site/PageTransition.tsx`), skipped with reduced motion.

## Contact form

The same form is on the Contact page and in the contact drawer that the "Let’s work together" CTA opens on every other page (`components/site/ContactForm.tsx`, `ContactDrawer.tsx`, `CollabCta.tsx`). It posts to `/api/contact` (`app/api/contact/route.ts`), which emails the enquiry through [Resend](https://resend.com). The visitor’s email app is never opened. The email has the name, email, project types, message, the optional link and the optional attached file, and the visitor’s address is the Reply-To, so you can answer with Reply.

**Attachments:** one optional file, PDF, JPG, PNG, WEBP, DOCX, PPTX or ZIP, up to 4 MB. The paperclip opens the device’s own file picker. Anything bigger can be shared as a link in the field below it. The 4 MB cap keeps the request under Vercel’s 4.5 MB limit for a function’s request body. The server checks the kind, the size and the file’s first bytes (a renamed `.exe` is refused). Allowed kinds are in `content/contact.ts` → `attachment`.

**Checks:** fields are validated in the browser and again on the server; a hidden honeypot field and a minimum fill time stop simple bots; requests from other sites are refused; one browser can send at most 3 messages in 10 minutes, and one address at most 3 a minute on the server (per instance, best effort). Nothing is stored, and the logs never contain message content, names or files. A success message only appears after the server answers ok; anything else keeps what was typed (and the file) and shows your email address instead.

**Setup**

1. Create a free [Resend](https://resend.com) account **with the address that should receive enquiries** (with Resend’s test sender, mail can only go to the account’s own address). Create an API key with sending access.
2. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY`. Restart `npm run dev`.
3. On Vercel, add `RESEND_API_KEY` under Project → Settings → Environment Variables, then redeploy.
4. Optional: `CONTACT_TO` (another inbox) and `CONTACT_FROM` (a sender on a domain you have verified in Resend).

Without the key the form says it can’t send yet and nothing is sent. The key is only read on the server; never give it a `NEXT_PUBLIC_` prefix. The old `NEXT_PUBLIC_WEB3FORMS_KEY` is no longer used and can be removed from Vercel.

**Limits to know**

- Resend’s free plan has daily and monthly sending limits; check your Resend dashboard.
- The per-browser limit uses localStorage, so it is a courtesy against accidental repeats, not security.

## Replacing temporary images

Every image is a key in `content/assets.ts`. Entries with `temp: true` are Unsplash stock photos used only for composition. They are not Krushal's work or client screenshots, and they render a small "temp image" tag.

1. Put the file in `public/images/`.
2. Point `src` at it (e.g. `/images/portrait.png`), update `width`, `height` and `alt`.
3. Set `temp: false`. When none are left, set `SHOW_TEMP_BADGES = false` and remove the Unsplash host from `next.config.ts`.

The portrait is turned into a halftone at runtime. A cut-out PNG with a transparent background gives the best silhouette. The current portrait is a stand-in stock photo.

## Still to fill in

These are not in the resume, so they show as yellow "To add" notes:

- Your own portrait and real project visuals (see above).
- Story placeholder: the moment you chose design.
- Client names, screens and results for each case file (Laracon India, credentialing platform, e-commerce redesign, Vista 360°, Zorior).
- `public/Krushal_Makadia_UIUX_4Years.pdf` contains a phone number. Consider a public version without it.
- Dates: the resume's PDF text is partly garbled; the site reads ViitorCloud as Aug 2025 – Present and Unada Labs as Mar 2025 – Aug 2025. Check them.

## Look and feel

Modelled on the personal-brand style of worksruthi.com: cream background, cinnabar red, huge condensed uppercase headlines (Impact, Anton as fallback), Geist and Geist Mono, handwritten red notes, a dark ticker bar, a hamburger menu and a floating red mail button. All styles are in `app/globals.css` (colour tokens at the top). No part of the previous paper-collage design remains.

## How the motion works

`components/site/Client.tsx` holds every scroll effect, with no animation library:

- `[data-reveal]` elements fade and rise once as they enter the screen.
- `[data-focus]` (the discipline list) sharpens as it nears the middle of the screen, driven by scroll position.
- `[data-count]` numbers count up when revealed.
- The hero words rise in, the red scribbles draw themselves, and the mono tag types through `{{ your project }}` and friends.

`prefers-reduced-motion` switches all of it off. Layouts re-flow below 900px.
