import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Track = CollectionEntry<'tracks'>;

const byOrder = (a: Project | Track, b: Project | Track) =>
  (a.data.order ?? Number.POSITIVE_INFINITY) - (b.data.order ?? Number.POSITIVE_INFINITY) ||
  a.data.title.localeCompare(b.data.title);

export const getProjects = async (): Promise<Project[]> => (await getCollection('projects')).sort(byOrder);
export const getTracks = async (): Promise<Track[]> => (await getCollection('tracks')).sort(byOrder);

export const trackUrl = (track: Track) => `/music/${track.id}`;
export const projectUrl = (project: Project) => `/software/${project.id}`;
