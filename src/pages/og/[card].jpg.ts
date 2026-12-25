// Link preview cards: /og/music.jpg for the list, /og/music-<slug>.jpg for each song.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { drawCard, type Card } from '../../lib/card';
import { getTracks } from '../../lib/projects';

/** The frontmatter keeps the cover as `/src/assets/covers/<file>`; read it straight from disk. */
async function coverFile(mdPath: string) {
  const ref = (await readFile(mdPath, 'utf8')).match(/^cover:[ \t]*['"]?([^'"\n]+?)['"]?[ \t]*$/m)?.[1];
  if (!ref) return undefined;
  return ref.startsWith('/') ? path.join(process.cwd(), ref) : path.resolve(path.dirname(mdPath), ref);
}

export const getStaticPaths = (async () => {
  const tracks = await getTracks();
  const songs = await Promise.all(
    tracks.map(async (t) => ({
      params: { card: `music-${t.id}` },
      props: {
        title: t.data.title,
        meta: String(t.data.year),
        length: t.data.length,
        cover: t.data.cover && (await coverFile(t.filePath!)),
      } as Card,
    })),
  );
  const list: Card = { title: 'Music', meta: tracks.length === 1 ? '1 song' : `${tracks.length} songs` };
  return [{ params: { card: 'music' }, props: list }, ...songs];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await drawCard(props as Card), { headers: { 'Content-Type': 'image/jpeg' } });
