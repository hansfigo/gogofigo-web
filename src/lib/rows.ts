// Turns content into rows for the terminal list (components/TermList.astro).
import type { TermRow } from '../components/TermList.astro';
import { projectUrl, trackUrl, type Project, type Track } from './projects';
import { workUrl, type Work } from './works';
import { postDate, postUrl, type Post } from './blog';

const mediumShort: Record<Work['data']['medium'], string> = { digital: 'Digital', acrylic: 'Acrylic' };

export const ditherUrl = (work: Work) => `/dither/${work.id}.png`;

export const projectRows = (projects: Project[]): TermRow[] =>
  projects.map((p) => ({ title: p.data.title, href: projectUrl(p), meta: p.data.year }));

export const workRows = (works: Work[]): TermRow[] =>
  works.map((w) => ({
    title: w.data.title,
    href: workUrl(w),
    meta: `${w.data.year}, ${mediumShort[w.data.medium]}`,
    thumb: ditherUrl(w),
    medium: w.data.medium,
  }));

export const trackRows = (tracks: Track[]): TermRow[] =>
  tracks.map((t) => ({ title: t.data.title, href: trackUrl(t), meta: t.data.length }));

export const postRows = (posts: Post[]): TermRow[] =>
  posts.map((p) => ({ title: p.data.title, href: postUrl(p), meta: postDate(p.data.date) }));
