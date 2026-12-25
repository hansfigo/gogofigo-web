// The one audio player of the site. Module scripts live on while the client router swaps pages,
// so the song keeps playing from page to page. Two views follow it:
//   [data-player]  the song page (pages/music/[slug].astro)
//   [data-mini]    the bar at the bottom of every other page (components/MiniPlayer.astro),
//                  which also carries the song list as JSON
// Audio loads only after Play is pressed.
import { navigate } from 'astro:transitions/client';

type Song = { id: string; title: string; href: string; audio: string; cover?: string };

/** Shown on the lyrics row of a solo, a new one each time. At most 22 letters, or it wraps on phones. */
const SOLO = ['cool solo', 'solo time', 'sick solo', 'air guitar now', 'no words needed', 'shhh, solo', 'face melting', 'hold my lyrics'];

const audio = new Audio();
let songs: Song[] = [];
let current: Song | undefined;
let pendingSeek: number | undefined;
let failed = false;
/** Play was pressed but the sound is not here yet: `loading` after a moment, `slow` after a long wait. */
let loading = false;
let slow = false;
let waitTimers: number[] = [];
/** The reader scrolled the lyrics by hand: do not pull them back until this time. */
let followAfter = 0;

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector);
const page = () => $('[data-player]');
const mini = () => $('[data-mini]');
const onOwnPage = () => !!current && page()?.dataset.player === current.id;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const songAt = (step: number) => songs[(songs.indexOf(current!) + step + songs.length) % songs.length]!;

const isPlaying = () => !audio.paused && !failed;

/** Follows the download. Short gaps (a quick seek) show nothing, so the button does not flicker. */
function watchLoading() {
  const waiting = isPlaying() && audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !audio.ended;
  if (!waiting) {
    waitTimers.forEach(clearTimeout);
    waitTimers = [];
    loading = slow = false;
  } else if (!waitTimers.length) {
    waitTimers = [
      window.setTimeout(() => ((loading = true), paint()), 250),
      window.setTimeout(() => ((slow = true), paint()), 8000),
    ];
  }
}

function fail() {
  if (!current) return;
  failed = true;
  paint();
}

function play(song: Song, from?: number) {
  failed = false;
  if (song === current && audio.error) {
    // The download broke earlier: fetch again and go on from the same spot.
    from ??= pendingSeek ?? audio.currentTime;
    audio.load();
  }
  if (song !== current) {
    current = song;
    audio.src = song.audio;
    pendingSeek = undefined;
    setMediaSession(song);
  }
  if (from !== undefined) seek(from);
  audio.play().catch((e: Error) => {
    if (e.name !== 'AbortError') fail(); // AbortError: paused, or another song picked, before this one started
  });
  paint();
}

function seek(seconds: number) {
  // The position can only be set once the length is known.
  if (audio.readyState > 0) audio.currentTime = seconds;
  else pendingSeek = seconds;
}

/** Previous or next song. The song page follows along. */
function skip(step: number) {
  const follow = onOwnPage();
  const song = songAt(step);
  play(song);
  if (follow) navigate(song.href);
}

function close() {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  current = undefined;
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  paint();
}

/** Lock screen and headphone buttons. */
function setMediaSession(song: Song) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: song.title,
    artist: 'gogofigo',
    artwork: song.cover ? [{ src: song.cover, sizes: '512x512', type: 'image/jpeg' }] : [],
  });
  navigator.mediaSession.setActionHandler('previoustrack', () => skip(-1));
  navigator.mediaSession.setActionHandler('nexttrack', () => skip(1));
  navigator.mediaSession.setActionHandler('seekto', (d) => d.seekTime !== undefined && seek(d.seekTime));
}

function paintToggle(root: HTMLElement, playing: boolean, title: string) {
  const button = $('[data-toggle]', root)!;
  button.classList.toggle('playing', playing);
  button.classList.toggle('loading', playing && loading);
  button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${title}`);
}

/** Puts the player's state on the page: buttons, bar, error. */
function paint() {
  watchLoading();
  const playing = isPlaying();
  const bar = mini();
  if (bar) {
    bar.hidden = !current || onOwnPage();
    if (current) {
      const link = $<HTMLAnchorElement>('[data-title]', bar)!;
      link.textContent = failed ? `${current.title}: connection lost` : current.title;
      link.href = current.href;
      paintToggle(bar, playing, current.title);
    }
  }
  const root = page();
  if (root) {
    const own = onOwnPage();
    paintToggle(root, own && playing, root.dataset.title!);
    $<HTMLInputElement>('[data-range]', root)!.disabled = !own || !audio.duration;
    $('[data-error]', root)!.textContent = !own
      ? ''
      : failed
        ? 'The song could not load. Check your connection and press play again.'
        : slow
          ? 'Slow connection. The song is still loading.'
          : '';
  }
  paintTime();
}

/** Position: runs a few times per second while playing. */
function paintTime() {
  if (!current) return;
  const now = pendingSeek ?? audio.currentTime;
  const bar = mini();
  if (bar && !bar.hidden) $('[data-now]', bar)!.textContent = loading ? 'loading' : clock(now);

  const root = page();
  if (!root || !onOwnPage()) return;
  $('[data-now]', root)!.textContent = loading ? 'loading' : clock(now);
  const range = $<HTMLInputElement>('[data-range]', root)!;
  const done = audio.duration ? now / audio.duration : 0;
  range.value = String(done * 1000);
  range.style.setProperty('--done', `${done * 100}%`);
  range.setAttribute('aria-valuetext', clock(now));
  paintLyrics(root, now);
}

function paintLyrics(root: HTMLElement, now: number) {
  const box = $('[data-lyrics]', root);
  if (!box) return;
  // Slightly early: updates come only about four times per second, and a late line feels wrong.
  let active: HTMLElement | undefined;
  for (const line of box.querySelectorAll<HTMLElement>('[data-at]')) {
    if (Number(line.dataset.at) > now + 0.2) break;
    active = line;
  }
  if (active?.dataset.until) {
    // Intro or solo: one more dot for every step closer to the next line.
    const from = Number(active.dataset.at);
    const dots = $('[data-dots]', active)!;
    const done = (now - from) / (Number(active.dataset.until) - from);
    dots.style.setProperty('--fill', String(Math.max(0, Math.ceil(done * dots.dataset.dots!.length))));
  }
  const lit = $('[aria-current]', box);
  if (active === (lit ?? undefined)) return;
  lit?.removeAttribute('aria-current');
  if (!active) return;
  active.setAttribute('aria-current', 'true');
  const solo = $('[data-solo]', active);
  if (solo) {
    const others = SOLO.filter((text) => text !== solo.textContent);
    solo.textContent = others[Math.floor(Math.random() * others.length)]!;
  }
  if (Date.now() < followAfter) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Scrolls only the lyrics box, never the page.
  const top = active.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  box.scrollTo({ top: top - box.clientHeight / 4, behavior: calm ? 'auto' : 'smooth' });
}

for (const type of ['play', 'pause', 'waiting', 'playing', 'canplay', 'seeking', 'seeked', 'stalled']) {
  audio.addEventListener(type, paint);
}
audio.addEventListener('error', fail);
// Back online after the download broke: carry on by itself.
window.addEventListener('online', () => {
  if (current && failed) play(current);
});
audio.addEventListener('timeupdate', paintTime);
audio.addEventListener('loadedmetadata', () => {
  if (pendingSeek !== undefined) audio.currentTime = pendingSeek;
  pendingSeek = undefined;
  paint();
});
audio.addEventListener('ended', () => {
  // On to the next song; stop after the last one.
  if (songs.indexOf(current!) < songs.length - 1) skip(1);
});

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const root = target.closest<HTMLElement>('[data-player]');
  const own = root && songs.find((s) => s.id === root.dataset.player);

  if (target.closest('[data-toggle]')) {
    const song = own ?? current;
    if (!song) return;
    if (song === current && isPlaying()) audio.pause();
    else play(song);
  } else if (target.closest('[data-skip]')) {
    const step = Number(target.closest<HTMLElement>('[data-skip]')!.dataset.skip);
    // On the song page these are normal links. If this song is playing, the music moves along too.
    if (!root) skip(step);
    else if (own === current && isPlaying() && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) play(songAt(step));
  } else if (target.closest('[data-song]')) {
    // Song list on a page without lyrics: same rule as previous and next.
    const song = songs.find((s) => s.id === target.closest<HTMLElement>('[data-song]')!.dataset.song);
    if (song && song !== own && own === current && isPlaying() && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) play(song);
  } else if (target.closest('[data-at]') && own) {
    followAfter = 0;
    play(own, Number(target.closest<HTMLElement>('[data-at]')!.dataset.at));
  } else if (target.closest('[data-close]')) close();
});

document.addEventListener('input', (e) => {
  const range = (e.target as HTMLElement).closest<HTMLInputElement>('[data-range]');
  if (!range || !audio.duration) return;
  followAfter = 0;
  seek((Number(range.value) / 1000) * audio.duration);
  paintTime();
});

for (const type of ['wheel', 'touchmove'] as const) {
  document.addEventListener(
    type,
    (e) => {
      if ((e.target as HTMLElement).closest?.('[data-lyrics]')) followAfter = Date.now() + 4000;
    },
    { passive: true },
  );
}

function start() {
  songs = JSON.parse(mini()?.dataset.mini || '[]');
  // The list is new on every page: point `current` at the same song in it.
  if (current) current = songs.find((s) => s.id === current!.id) ?? current;
  followAfter = 0;
  paint();
}
document.addEventListener('astro:after-swap', start); // before the new page is drawn, so nothing flickers
start();
