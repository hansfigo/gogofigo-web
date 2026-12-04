# gogofigo-web

Personal site for **gogofigo** (Figo), a software engineer who also makes art and music. Static Astro site deployed to Cloudflare as a static-assets Worker (`wrangler.jsonc`, no adapter; `worker/index.js` only adds Range support to `/music/*`). Most visitors arrive from the Instagram bio, so **mobile first** in every decision.

## Commands

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + static build into dist/
npm run preview   # serve dist/ locally
```

## Stack

- Astro 7 (static output), TypeScript strict
- GSAP 3 + ScrollTrigger only. No other GSAP plugins, no smooth-scroll library, no custom cursor, no intro loader.
- No UI framework. Interactivity is small vanilla TS in `<script>` tags.
- Fonts: Geist and Geist Mono variable woff2, self-hosted in `public/fonts/` (OFL license alongside).

## Structure

```
src/
  config/site.ts        code-side settings (name, URL, analytics token, nav); re-exports
                        settings.json as bio, socials, commission, site.email/tagline
  data/settings.json    CMS-edited: tagline, bio, email, socials, commission (open, VGen URL, tiers)
  content.config.ts     schemas for the works, events, projects and tracks collections
  content/works/<slug>.md  one file per work; file name = URL slug
  assets/works/         work images (Pages CMS media folder)
  content/events/       one .md per event
  content/projects/     one .md per software project (images in assets/projects/)
  content/tracks/       one .md per song (MP3 in public/music/)
  lib/works.ts          getWorks(), getFeaturedWorks(), workUrl(), mediumLabel
  lib/projects.ts       getProjects(), getTracks(), projectUrl()
  lib/events.ts         getEvents() → { upcoming, past }, formatEventDate()
  layouts/Base.astro    <head>, SEO, nav, footer, client router, page transition
  components/           CubeField, Nav, Footer, Seo, WorkImage, WorkCard, WorkGrid,
                        GalleryFilter, Lightbox, Placeholder, ProjectCard, ProjectGrid, TrackList
  scripts/motion.ts     GSAP setup, shared easing, reduced-motion check
  scripts/reveal.ts     square-tile reveal for work images (imported by WorkGrid)
  styles/tokens.css     design tokens + @font-face
  styles/global.css     reset, base type, utilities (.container .label .button .section …)
  pages/                index (software, art, music), software/, art (all work + filter), music, work/[slug], info (bio, contact, events),
                        commission, links (link-in-bio), 404
                        /gallery, /about, /events redirect (public/_redirects only; duplicating
                        them in astro.config.ts breaks the Cloudflare deploy)
public/_headers         Cloudflare caching headers
```

## Design tokens (src/styles/tokens.css)

Concept: monochrome "white box" artist portfolio. Quiet off-white room, art is the only focus, almost no text.
Figo's feedback (2026-10-11): the first version felt like a company profile. Keep copy to a minimum:
no section headings, no CTA blocks, no uppercase label clutter. Captions are tiny (title + year).
Navigation: on desktop a fixed left column (wordmark, tagline, Software/Art/Music/Info, socials at the bottom),
no bar, blur or border. On phones a plain text line at the top that scrolls away.
NieR-style accents (Figo, 2026-10-11): neutral off-white palette, square corners everywhere, a small
square as the only UI marker (current nav item, active filter, commission status), white block
"monolith" SVG decorations (components/Monolith.astro: tower on Info/Commission/404 desktop,
skyline on phones and at the end of Home), images revealed by a grid of shrinking squares, and a few
faint cubes floating in the background (components/CubeField.astro, fixed layer, scroll parallax in
vanilla JS, 3 on phones / 7 on desktop). Keep them faint and few; they must never compete with the art.
Home introduces Figo: software first, then art, then music. `/art` is an editorial grid where works drift between columns with lots of air.

- **Color (light / dark):** strictly monochrome, neutral grays with no blue tint (Figo, 2026-10-11: the cool tint and indigo clashed with the warm art). `--bg` #f4f4f2 / #0d0d0c (never pure white/black), `--fg` #141413 / #ededea, grays `--gray-1…6`, `--hairline` for 1px UI lines.
- **Accent:** `--accent` is `--fg`. No colour in the UI; the art is the only colour on the page.
- **Dark mode** follows the system (`prefers-color-scheme`). No toggle.
- **Type:** Geist for everything; headings 650–700 weight with tight tracking (`--tracking-tight`). Body 15px, line-height 1.6. Geist Mono via `.label` for metadata (year, medium, size) and small labels: 11px, uppercase, wide tracking.
- **Spacing:** 4px scale `--space-1…10`; `--section-gap` between page sections; `--gutter` page side padding.
- **Rules:** images have no border, no shadow, no radius. Hairlines only on UI (nav, dividers). No busy gradients, stacked shadow cards or decorative icons.

## Animation rules

- Motion serves the art: subtle, fast, calm. Art never waits for an animation.
- Animate only `transform`, `opacity`, `clip-path`. The tile reveal scales background-coloured squares to 0. Never animate `filter: blur` on images.
- Easing: `--ease-out` cubic-bezier(0.22, 1, 0.36, 1) / GSAP `expo.out` or `power3.out`. No bounce or elastic.
- GSAP is imported only by `WorkGrid` (reveal). Pages without a grid ship no GSAP.
- Images already in the viewport on load, and any `eager` image, are never hidden for a reveal.
- Gallery hover (zoom 1.015 + caption rising) is CSS, only under `(hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion: reduce` disables everything: scripts bail early, CSS transitions and view transitions are off.
- Client router note: module scripts run once. Re-initialize per page on `astro:page-load`; register document-level listeners once. ScrollTriggers are killed on `astro:before-swap`.

## CMS (Pages CMS)

Figo edits content in Pages CMS (app.pagescms.org, GitHub login). Config: `.pages.yml`. It covers
Works, Software, Music, Events and Settings (`src/data/settings.json`). Each save is a commit to `main`.
- Keep `.pages.yml` fields in sync with `src/content.config.ts` and `settings.json` when changing either.
- The CMS can save emptied optional fields as `""`/`null` and numbers as strings; the schemas
  accept both (`optional()` helper, `z.coerce.number()`). Keep that when adding fields.
- Images are uploaded to `src/assets/works/` and written as `/src/assets/works/<file>` in
  frontmatter. Astro resolves that root-relative path through Vite, so `image()` optimisation works.

## Adding a work (by hand)

1. Put the image in `src/assets/works/` (JPG/PNG, long edge ≥ 2000px is ideal). Astro generates AVIF/WebP sizes.
2. Add `src/content/works/<slug>.md` (lowercase, dashes; the file name is the URL):

```md
---
title: Quiet Room
year: 2025
medium: digital        # digital | acrylic
size: 40×60 cm         # optional, canvases only
featured: true         # reserved for highlighting; /art shows every work
order: 1               # optional; lower comes first
description: Optional, one short line.
alt: Required. Describe what is in the picture for screen readers.
image: /src/assets/works/quiet-room.jpg
---
```

Keep `description` short or leave it out. Remove `placeholder: true` from real works (it shows the "Placeholder" tag).

## Adding an event

Create `src/content/events/<slug>.md`:

```md
---
title: Comic Frontier 23
date: 2026-12-06
endDate: 2026-12-07      # optional
location: Jakarta, Indonesia
booth: A-12              # optional
description: Optional.
link: https://…          # optional
---
```

Upcoming vs past is decided **at build time**. Redeploy after an event ends (or add a scheduled rebuild).

## Placeholders still to fill (search for `TODO`)

VGen handle, prices (both in `src/data/settings.json`), Cloudflare Web Analytics token.

## Quality bar

Before each commit: `npm run build` passes, check pages at 390px and desktop in light and dark. Lighthouse mobile targets: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+.
