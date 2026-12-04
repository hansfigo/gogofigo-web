// Small black-and-white "dithered" thumbnail of each work, made at build time.
// Lit pixels are the text colour, the rest is transparent, so it sits on the black page.
// Full colour appears only on the work's own page.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { getWorks } from '../../lib/works';

/** Thumbnail size in image pixels. Shown at 48px (phone list) or 96px, crisp on 2x screens. */
export const DITHER_SIZE = 96;
const INK = [185, 220, 242]; // --fg

// 4x4 Bayer matrix, values 0..15
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const getStaticPaths = (async () => {
  const works = await getWorks();
  return works.map((work) => ({ params: { slug: work.id }, props: { file: work.filePath! } }));
}) satisfies GetStaticPaths;

/** The frontmatter keeps the image as `/src/assets/works/<file>`; read it straight from disk. */
async function sourceImage(mdPath: string) {
  const md = await readFile(mdPath, 'utf8');
  const ref = md.match(/^image:\s*['"]?([^'"\n]+?)['"]?\s*$/m)?.[1];
  if (!ref) throw new Error(`No image in ${mdPath}`);
  return ref.startsWith('/') ? path.join(process.cwd(), ref) : path.resolve(path.dirname(mdPath), ref);
}

export const GET: APIRoute = async ({ props }) => {
  const S = DITHER_SIZE;
  const { data } = await sharp(await sourceImage(props.file as string))
    .resize(S, S, { fit: 'cover', position: 'attention' })
    .grayscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const threshold = ((BAYER[(y % 4) * 4 + (x % 4)]! + 0.5) / 16) * 255;
      if (data[i]! > threshold) {
        out[i * 4] = INK[0]!;
        out[i * 4 + 1] = INK[1]!;
        out[i * 4 + 2] = INK[2]!;
        out[i * 4 + 3] = 255;
      }
    }
  }

  const png = await sharp(out, { raw: { width: S, height: S, channels: 4 } })
    .png({ palette: true, colours: 2, compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
