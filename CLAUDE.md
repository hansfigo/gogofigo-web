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
  data/settings.json    CMS-edited: tagline, bio, awards, email, socials, commission (open, VGen URL, tiers)
  content.config.ts     schemas for the works, events, projects and tracks collections
  content/works/<slug>.md  one file per work; file name = URL slug
  assets/works/         work images (Pages CMS media folder)
  content/events/       one .md per event
  content/projects/     one .md per software project (images in assets/projects/)
  content/tracks/       one .md per song; file name = URL (/music/<slug>). MP3 in public/music/, cover in assets/covers/
  content/blog/         one .md per post; file name = URL (/blog/<slug>). Images in public/images/blog/
  lib/works.ts          getWorks(), getFeaturedWorks(), workUrl(), mediumLabel
  lib/projects.ts       getProjects(), getTracks(), projectUrl(), trackUrl()
  lib/lyrics.ts         reads timed lyrics (LRC) from a track's `lyrics` field
  lib/blog.ts           getPosts() (newest first, drafts only in dev), postUrl(), postDate()
  lib/rich.ts           **bold** + blank-line paragraphs for CMS text fields (escaped)
  lib/events.ts         getEvents() → { upcoming, past }, formatEventDate()
  layouts/Base.astro    <head>, SEO, nav, footer, client router, page transition
  components/           TermList (terminal list), Nav, Footer, Seo, WorkImage, GalleryFilter, Placeholder,
                        MiniPlayer (bottom bar), Record (dotted stand-in cover), PlayIcon, SkipIcon. Unused since the terminal design: CubeField, Monolith, WorkCard,
                        WorkGrid, Lightbox, ProjectCard, ProjectGrid
  lib/rows.ts           turns works, projects and tracks into TermList rows
  pages/og/             link preview cards (1200×630 JPG) for /music and each song, drawn by lib/card.ts at build time
  pages/dither/         black-and-white thumbnails of works, made at build time
  scripts/player.ts     the one audio player; keeps playing across pages, runs the song page and MiniPlayer
  scripts/motion.ts     GSAP setup, shared easing, reduced-motion check
  scripts/reveal.ts     square-tile reveal for work images (imported by WorkGrid)
  styles/tokens.css     design tokens + @font-face
  styles/global.css     reset, base type, utilities (.container .label .button .section …)
  pages/                index (software, art, music, latest posts), software/, blog/, art (all work + filter), music/ (list + player page per song), work/[slug], info (bio, contact, events),
                        commission, links (link-in-bio), 404
                        /gallery, /about, /events redirect (public/_redirects only; duplicating
                        them in astro.config.ts breaks the Cloudflare deploy)
public/_headers         Cloudflare caching headers
```

## Design tokens (src/styles/tokens.css)

Concept (branch `terminal-ui`, Figo 2026-12-04): a game-like "terminal" menu. Black screen, pale blue
monospace text, faint scanlines and dark edges (`body::after` in global.css). The old white-box design
(cubes, monoliths, photo grids) is kept on branch `software-art-music`.
Keep copy to a minimum: no CTA blocks, no marketing text. Captions are tiny (title + year).
Navigation (Figo 2026-12-04: no sidebar, no logo): one column on every screen. The header is a terminal
path like `~ home/art/saint-maple` (`~ home` links home, plain text even on Home; no cursor there, it would look typeable), and a numbered menu
`1 software 2 art 3 music 4 blog 5 info`; the current page is a solid block. Keys 1–5 open the menu items
(phones hide the numbers so five items fit).
Phones put the path and `find` on the first line and the menu on the second. Socials sit in the footer. VGen is hidden for now (2026-12-08): not in socials, and /commission asks for requests by email.
Lists (Home, /art, /software) use components/TermList.astro: rows are links; the hovered or focused row
turns into a solid bar like a game-menu cursor; ↑ ↓ move between rows; Search is a palette on every page (components/Palette.astro, a native <dialog> with a TermList inside):
open with ⌘K / Ctrl+K, `/`, the `find` button in the header, or by typing any letter on any page (it lands in the box; digits stay for 1–5); type to filter, ↑ ↓, Enter opens the first
match, Esc (always at once) or a tap outside closes. Blinking block cursors appear only where typing works:
the palette's Find box.
Photos: lists show only a small dithered black-and-white thumbnail (pages/dither/[slug].png.ts, made with
sharp at build time, 96px, pale blue pixels on transparent). Full colour appears only on a work's own page.
Home introduces Figo (under the tagline: GitHub, LinkedIn, the other socials and email, from settings.json): software first, then art, then music. The intro fills most of the first screen; the Software heading and about two rows
always peek in below it (Figo 2026-12-25: not everything at once, but show there is more). Above the name, a boot line
`> boot figo.sys ........ ok` fills its dots in about half a second, once per visit (sessionStorage). It is
decorative and never hides content; it is not a loading screen (still no intro loader).
Beside the name sits a 3D smiley ball in dithered dots (components/Smiley.astro, canvas, no library):
it turns its head slowly, can be dragged, runs at 30fps, pauses off screen, and is a still frame under
reduced motion.

- **Color:** always dark, no light mode. `--bg` #05080b, `--fg` #b9dcf2, `--gray-5` #7397ae for secondary text, `--hairline` for 1px UI lines.
- **Accent:** `--accent` is `--fg`. No other colour in the UI; the art is the only colour, on detail pages.
- **Screenshots:** blog and software images get the `.shot` filter (global.css): grayscale, a `--fg` multiply
  (blue duotone) and a 3px dot screen; hover with a mouse shows the real colours. In Markdown it applies to a
  paragraph holding only an image. Art on /work pages is never filtered.
- **Type:** Geist Mono for everything (`--font-sans` points to it). Headings weight 500. Body 15px.
- **Spacing:** 4px scale `--space-1…10`; `--section-gap` between page sections; `--gutter` page side padding.
- **Rules:** images have no border, no shadow, no radius. Hairlines only on UI (nav, dividers). No busy gradients, stacked shadow cards or decorative icons.

## Animation rules

- Motion serves the art: subtle, fast, calm. Art never waits for an animation.
- Animate only `transform`, `opacity`, `clip-path`. The tile reveal scales background-coloured squares to 0. Never animate `filter: blur` on images.
- Easing: `--ease-out` cubic-bezier(0.22, 1, 0.36, 1) / GSAP `expo.out` or `power3.out`. No bounce or elastic.
- GSAP is imported only by `WorkGrid` (reveal), which the terminal design no longer uses, so no page ships GSAP now.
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

## Software projects

Laid out like the project dossiers in the CV builder: tagline (`summary`), Period, My role, Team, Stack, tags,
links, then Problem, What I did, The rest of the team, Results, Journey (date, title, detail, evidence), an optional
Deep dive (the Markdown body) and Images. Only public text goes here: never the CV builder's "Don't overclaim",
private notes or snippets, but respect them so the page does not overclaim.

## Adding a blog post

Create `src/content/blog/<slug>.md` (or use Blog in the CMS):

```md
---
title: Why I rebuilt Kagami
date: 2026-12-08
description: Optional, one line.
draft: false             # true = only in npm run dev
---

Markdown here. Code blocks stay one colour (syntax highlighting is off on purpose).
```

## Songs

`/music/<slug>` is a player page: cover, position, prev/play/next, lyrics that follow the song. Other pages show
the MiniPlayer bar while a song is loaded. A song that ends starts the next one; the last one stops.
While the MP3 is still downloading the button and time say so; a broken download shows a message and picks up again
from the same spot on play, or by itself when the phone is back online.
`lyrics` in the track file is LRC, one line per row: `[01:04.50] words`. Empty row = new verse, a time with no
words = the singing stops: that row (and a long intro, added by itself) shows dots that fill until the next line. Solo rows get a random text from `SOLO` in scripts/player.ts. Without times the lyrics show but do not follow. No `cover` = the dotted record. No `lyrics` = the list of all songs takes their place.
The words must match the MP3 in `public/music/`: check them again when replacing a mix.
Cache rules for the MP3s are in `worker/index.js`, not `_headers` (`/music/*` there would also match the pages).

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
