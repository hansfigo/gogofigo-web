// Link preview card (1200×630 JPG) for WhatsApp, Facebook, X and others: cover on the left, words on the right.
// Letters are drawn as shapes from the Geist Mono file, so the card looks the same on every build machine
// (system fonts differ, and Cloudflare's has no Geist).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { create, type Font } from 'fontkitten';
import sharp, { type OverlayOptions } from 'sharp';
import { RECORD_SIZE, recordPath } from './record';

const W = 1200;
const H = 630;
const PAD = 56;
const BG = '#05080b';
const FG = '#b9dcf2';
const GRAY = '#7397ae';

const loadFont = async (weight: string) =>
  create(await readFile(path.join(process.cwd(), `node_modules/geist/dist/fonts/geist-mono/GeistMono-${weight}.ttf`))) as Font;
const fonts = Promise.all([loadFont('Regular'), loadFont('Medium')]);

function text(font: Font, words: string, x: number, y: number, size: number, fill: string, end = false) {
  const scale = size / font.unitsPerEm;
  const glyphs = [...words].map((letter) => font.glyphForCodePoint(letter.codePointAt(0)!));
  let at = x / scale - (end ? glyphs.reduce((sum, g) => sum + g.advanceWidth, 0) : 0);
  let shapes = '';
  for (const glyph of glyphs) {
    shapes += `<path transform="translate(${at} 0)" d="${glyph.path.toSVG()}"/>`;
    at += glyph.advanceWidth;
  }
  return `<g fill="${fill}" transform="translate(0 ${y}) scale(${scale} ${-scale})">${shapes}</g>`;
}

function wrap(words: string, max: number) {
  const lines: string[] = [];
  for (const word of words.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export type Card = {
  title: string;
  /** Small line under the title. */
  meta: string;
  /** Song length: adds the player's position bar. */
  length?: string;
  /** Cover file on disk. Without one the dotted record is drawn. */
  cover?: string;
};

export async function drawCard({ title, meta, length, cover }: Card): Promise<Uint8Array<ArrayBuffer>> {
  const [regular, medium] = await fonts;
  const x = H + PAD;
  const right = W - PAD;
  // One letter is 0.6 of the size wide. Long words shrink the title until they fit.
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  let size = Math.min(56, (right - x) / (0.6 * longest));
  let lines = wrap(title, Math.floor((right - x) / (0.6 * size) + 0.01));
  while (lines.length > 4) {
    size *= 0.9;
    lines = wrap(title, Math.floor((right - x) / (0.6 * size)));
  }
  const step = size * 1.2;
  const top = H / 2 - ((lines.length - 1) * step) / 2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    ${cover ? '' : `<rect width="${H}" height="${H}" fill="#0c1217"/><path fill="${FG}" transform="scale(${H / RECORD_SIZE})" d="${recordPath()}"/>`}
    ${text(regular, 'gogofigo', x, PAD + 22, 26, GRAY)}
    ${lines.map((line, i) => text(medium, line, x, top + i * step, size, FG)).join('')}
    ${text(regular, meta, x, top + (lines.length - 1) * step + 48, 26, GRAY)}
    ${
      length
        ? `<rect x="${x}" y="${H - PAD - 54}" width="${right - x}" height="6" fill="#20303b"/>
           <rect x="${x}" y="${H - PAD - 63}" width="18" height="24" fill="${FG}"/>
           ${text(regular, '0:00', x, H - PAD, 22, GRAY)}${text(regular, length, right, H - PAD, 22, GRAY, true)}`
        : ''
    }
  </svg>`;

  const layers: OverlayOptions[] = [{ input: Buffer.from(svg) }];
  if (cover) layers.push({ input: await sharp(cover).resize(H, H, { fit: 'cover' }).toBuffer(), left: 0, top: 0 });
  // WhatsApp skips big images: this stays far below its limit.
  const jpg = await sharp({ create: { width: W, height: H, channels: 3, background: BG } })
    .composite(layers)
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Uint8Array(jpg);
}
