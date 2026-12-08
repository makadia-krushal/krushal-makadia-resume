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
