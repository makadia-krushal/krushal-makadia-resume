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

The form posts to `app/api/contact/route.ts`, which emails the enquiry from the server through [Resend](https://resend.com). The visitor’s email app is never opened. The email includes every field and the optional attachment, and the visitor’s address is the Reply-To, so you can answer with Reply.

Checks on the server: requests must come from this site; fields are validated; the file must be PDF, JPG, PNG, DOCX or ZIP, at most 10 MB, and its first bytes must match its type; a hidden honeypot field and a minimum fill time stop simple bots; each IP gets 3 sends a minute. Nothing is stored.

**Setup**

1. Create a Resend account and an API key (Sending access is enough).
2. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY`. Restart `npm run dev`.
3. To send from your own address, verify a domain in Resend and set `CONTACT_FROM` (for example `Portfolio <hello@yourdomain.com>`). Until then Resend’s test sender `onboarding@resend.dev` only delivers to your Resend account’s email, so `CONTACT_TO` must be that address.
4. Optionally set `CONTACT_TO` (defaults to the email in `content/profile.ts`).
5. On Netlify, add the same variables under Site configuration → Environment variables and trigger a new deploy.

Without `RESEND_API_KEY` the route answers `503 not_configured` and the form says the message was not sent, with your address to write to instead. A success message only appears after Resend accepts the email.

**Limits to know**

- Netlify Functions (which serve this route) cap request bodies at about 6 MB, so on Netlify, files between ~6 MB and 10 MB are refused by the platform (the form shows “too big to send”). Locally, 10 MB works. To allow 10 MB in production, upload the file to storage first (for example Netlify Blobs) and attach it from there. Check Netlify’s current function limits before relying on the exact figure.
- The rate limit lives in memory per server instance. For a hard limit, use a shared store such as Upstash Redis.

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
