import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Pages CMS may save an emptied optional field as "" or null. Treat both as "not set".
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blank, schema.optional());

const works = defineCollection({
  // One file per work: src/content/works/<slug>.md. The file name is the URL slug.
  // Images live in src/assets/works/ (the Pages CMS media folder).
  loader: glob({ pattern: '*.md', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      year: z.coerce.number().int(),
      medium: z.enum(['digital', 'acrylic']),
      size: optional(z.string()),
      featured: z.boolean().default(false),
      order: optional(z.coerce.number()),
      description: optional(z.string()),
      alt: z.string().min(1, 'Alt text is required'),
      image: image(),
      placeholder: z.boolean().default(false),
    }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    endDate: optional(z.coerce.date()),
    location: z.string(),
    booth: optional(z.string()),
    description: optional(z.string()),
    link: optional(z.url()),
  }),
});

const projects = defineCollection({
  // One file per software project. The file name is the URL: /software/<slug>.
  // Laid out like the project dossiers in the CV builder: problem, what I did, team, results, journey.
  // Text fields use **bold** and blank lines between paragraphs (see lib/rich.ts).
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short, for lists. */
      year: z.coerce.string(),
      /** Longer, for the project page, for example "Oct 2024 – Dec 2025". Falls back to year. */
      period: optional(z.coerce.string()),
      /** One line under the title. */
      summary: z.string(),
      role: optional(z.string()),
      team: optional(z.string()),
      stack: optional(z.string()),
      /** Comma separated. */
      tags: optional(z.string()),
      order: optional(z.coerce.number()),
      links: z.preprocess((v) => v || [], z.array(z.object({ label: z.string(), href: z.url() }))),
      problem: optional(z.string()),
      did: optional(z.string()),
      teamwork: optional(z.string()),
      results: z.preprocess((v) => (Array.isArray(v) ? v.filter(Boolean) : []), z.array(z.coerce.string())),
      journey: z.preprocess(
        (v) => v || [],
        z.array(
          z.object({
            date: z.coerce.string(),
            title: z.string(),
            detail: optional(z.string()),
            evidence: optional(z.string()),
          }),
        ),
      ),
      images: z.preprocess(
        (v) => v || [],
        z.array(z.object({ image: image(), alt: z.string().min(1, 'Alt text is required') })),
      ),
    }),
});

const blog = defineCollection({
  // One file per post: src/content/blog/<slug>.md. The file name is the URL: /blog/<slug>.
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: optional(z.string()),
    /** Drafts show only in `npm run dev`. */
    draft: z.boolean().default(false),
  }),
});

const tracks = defineCollection({
  // One file per song. The file name is the URL: /music/<slug>. Audio in public/music/, covers in src/assets/covers/.
  loader: glob({ pattern: '*.md', base: './src/content/tracks' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      year: z.coerce.number().int(),
      length: z.coerce.string(),
      audio: z.string().startsWith('/'),
      /** Square. Without one the player draws a dotted record. */
      cover: optional(image()),
      /** One line per row, "[mm:ss.xx] words" (LRC). See lib/lyrics.ts. */
      lyrics: optional(z.string()),
      order: optional(z.coerce.number()),
    }),
});

export const collections = { works, events, projects, tracks, blog };
