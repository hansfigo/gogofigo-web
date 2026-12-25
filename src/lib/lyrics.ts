// Reads LRC lyrics: "[01:04.50] words" per line.
//   empty row            → a gap before the next line (new verse)
//   a time with no words → the singing stops: the player shows dots that fill until the next line
//   rows without times   → shown as plain text that does not follow the song

export type LyricLine = {
  /** Start in seconds. Missing when the row has no time. */
  at?: number;
  text: string;
  /** First line of a verse. */
  verse: boolean;
};

export function parseLyrics(source = ''): LyricLine[] {
  const lines: LyricLine[] = [];
  let verse = false;
  for (const row of source.split(/\r?\n/)) {
    const match = /^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)$/.exec(row);
    const text = (match ? match[3]! : row).trim();
    if (match || text) lines.push({ at: match ? Number(match[1]) * 60 + Number(match[2]) : undefined, text, verse });
    verse = !text && lines.length > 0;
  }
  return lines;
}
