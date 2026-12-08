// Code-side settings. Things Figo edits often (bio, email, socials, commission)
// live in src/data/settings.json, which Pages CMS edits. Values marked TODO are placeholders.
import settings from '../data/settings.json';

export type SocialLink = {
  label: string;
  href: string;
  handle: string;
};

export type CommissionTier = {
  name: string;
  priceFrom: string;
};

// Short bio for the Info page. Keep it this short.
export const bio: string[] = settings.bio.filter(Boolean);

export const site = {
  name: 'gogofigo',
  tagline: settings.tagline,
  description:
    'gogofigo is Figo, a software engineer who also makes art and music.',
  url: 'https://hellogogofigo.com',
  locale: 'en',
  email: settings.email,
  // Cloudflare Web Analytics beacon token. Leave empty to disable.
  analyticsToken: '', // TODO
} as const;

export const nav = [
  { label: 'Software', href: '/software' },
  { label: 'Art', href: '/art' },
  { label: 'Music', href: '/music' },
  { label: 'Blog', href: '/blog' },
  { label: 'Info', href: '/info' },
] as const;

export const socials: SocialLink[] = settings.socials.filter((s) => s.label && s.href);

export type Award = { title: string; org?: string; year?: string; link?: string };

// Newest first, as written in the CMS (Settings → Awards).
export const awards: Award[] = (settings.awards ?? []).filter((a) => a.title);

export const commission = {
  open: settings.commission.open,
  vgenUrl: settings.commission.vgenUrl, // TODO in settings.json
  tiers: settings.commission.tiers.filter((t) => t.name) satisfies CommissionTier[],
};
