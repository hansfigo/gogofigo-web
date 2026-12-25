// The dotted record that stands in for a missing cover (components/Record.astro and lib/card.ts).
export const RECORD_SIZE = 56;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** SVG path data, one small square per lit dot, in a RECORD_SIZE × RECORD_SIZE box. */
export function recordPath(): string {
  let d = '';
  for (let y = 0; y < RECORD_SIZE; y++) {
    for (let x = 0; x < RECORD_SIZE; x++) {
      const dx = (x + 0.5) / (RECORD_SIZE / 2) - 1;
      const dy = (y + 0.5) / (RECORD_SIZE / 2) - 1;
      const r = Math.hypot(dx, dy);
      if (r > 0.86 || r < 0.05) continue;
      // Two bands of light across the grooves, and a bright label in the middle.
      const shine = Math.abs(Math.cos(Math.atan2(dy, dx) + 0.8)) ** 5;
      const light = r < 0.28 ? 0.85 : r < 0.32 ? 0 : 0.1 + 0.65 * shine;
      if (light > (BAYER[(y % 4) * 4 + (x % 4)]! + 0.5) / 16) d += `M${x} ${y}h.8v.8h-.8z`;
    }
  }
  return d;
}
