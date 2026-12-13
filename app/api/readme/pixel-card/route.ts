import { NextRequest, NextResponse } from 'next/server';
import {
  renderAboutCardSvg,
  renderActivityCardSvg,
  renderPixelRoomSvg,
  renderProjectCardSvg,
  renderStatsBarSvg,
  renderTechStackCardSvg,
} from '@/lib/devprofile/pixel-studio.svg';
import { decodeContributionWeeks } from '@/lib/devprofile/pixel-studio.assets';
import {
  resolveAvatarDataUri,
  resolveAvatarPixelGrid,
  resolveLiveWeather,
} from '@/lib/devprofile/pixel-studio.server';
import { isVisualShowcaseTemplate, VisualShowcaseTemplateId } from '@/lib/devprofile/schemas';
import { renderVisualThemeHeroSvg, THEME_CARD_PALETTES } from '@/lib/devprofile/visual-themes.svg';

export const dynamic = 'force-dynamic';

function toInt(raw: string | null, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

function toOptInt(raw: string | null): number | undefined {
  if (raw === null || raw === '') return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

function resolveTheme(raw: string | null): VisualShowcaseTemplateId {
  return raw && isVisualShowcaseTemplate(raw) ? raw : 'pixel-studio';
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const type = sp.get('type') || 'room';
  const theme = resolveTheme(sp.get('theme'));
  const palette = THEME_CARD_PALETTES[theme];

  let svg = '';

  if (type === 'room') {
    const name = sp.get('name') || sp.get('user') || 'Developer';
    const loc = sp.get('loc') || '';
    const commits = (sp.get('commits') || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const langs = (sp.get('langs') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const weather = await resolveLiveWeather(loc);
    svg = renderPixelRoomSvg({
      displayName: name,
      commits,
      languages: langs,
      weather,
    });
  } else if (type === 'hero') {
    const user = sp.get('user') || 'developer';
    const name = sp.get('name') || user;
    const bio = sp.get('bio') || '';
    const loc = sp.get('loc') || '';
    const commits = (sp.get('commits') || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const langs = (sp.get('langs') || '')
      .split(',')
      .map((s) => {
        const [lName, pct] = s.split(':');
        return { name: (lName || '').trim(), percentage: Number(pct) || 0 };
      })
      .filter((l) => Boolean(l.name));
    const projs = (sp.get('projs') || '')
      .split('|')
      .map((entry) => {
        const [pName, pStars, pLang] = entry.split(':');
        return {
          name: (pName || '').trim(),
          stars: Number(pStars) || 0,
          language: (pLang || 'Code').trim(),
        };
      })
      .filter((p) => Boolean(p.name));

    const avatarPixelGrid =
      theme === 'showcase-gradient' ? await resolveAvatarPixelGrid(user) : null;

    svg = renderVisualThemeHeroSvg({
      theme,
      username: user,
      displayName: name,
      bio,
      location: loc,
      repos: toInt(sp.get('repos')),
      stars: toInt(sp.get('stars')),
      events: toInt(sp.get('events')),
      followers: toInt(sp.get('followers')),
      totalContributions: toOptInt(sp.get('contribs')),
      currentStreak: toOptInt(sp.get('streak')),
      bestStreak: toOptInt(sp.get('bstreak')),
      contributionWeeks: decodeContributionWeeks(sp.get('weeks')),
      languages: langs,
      commits,
      projects: projs,
      avatarDataUri: null,
      avatarPixelGrid,
    });
  } else if (type === 'about') {
    const user = sp.get('user') || '';
    const avatar = sp.get('avatar') || undefined;
    const name = sp.get('name') || user || 'Developer';
    const bio = sp.get('bio') || '';
    const location = sp.get('loc') || '';
    const followers = toInt(sp.get('followers'));
    const repos = toInt(sp.get('repos'));
    const stars = toInt(sp.get('stars'));
    const avatarDataUri = user ? await resolveAvatarDataUri(user, avatar) : null;
    const avatarPixelGrid = !avatarDataUri && user ? await resolveAvatarPixelGrid(user) : null;
    svg = renderAboutCardSvg({
      name,
      bio,
      location,
      followers,
      repos,
      stars,
      avatarDataUri,
      avatarPixelGrid,
      palette,
    });
  } else if (type === 'stats') {
    svg = renderStatsBarSvg({
      repos: toInt(sp.get('repos')),
      events: toInt(sp.get('events')),
      stars: toInt(sp.get('stars')),
      followers: toInt(sp.get('followers')),
      contributions: toOptInt(sp.get('contribs')),
      bestStreak: toOptInt(sp.get('bstreak')),
      palette,
    });
  } else if (type === 'stack') {
    const langs = (sp.get('langs') || '')
      .split(',')
      .map((s) => {
        const [lName, pct] = s.split(':');
        return { name: (lName || '').trim(), percentage: Number(pct) || 0 };
      })
      .filter((l) => Boolean(l.name));
    const items = (sp.get('items') || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const focus = (sp.get('focus') || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    svg = renderTechStackCardSvg({
      username: sp.get('user') || 'developer',
      languages: langs,
      stackItems: items,
      focusAreas: focus,
      palette,
    });
  } else if (type === 'project') {
    svg = renderProjectCardSvg({
      name: sp.get('name') || 'repository',
      description: sp.get('desc') || 'Public GitHub repository.',
      stars: toInt(sp.get('stars')),
      language: sp.get('lang') || 'Code',
      palette,
    });
  } else if (type === 'activity') {
    svg = renderActivityCardSvg({
      username: sp.get('user') || 'developer',
      events: toInt(sp.get('events')),
      repos: toInt(sp.get('repos')),
      stars: toInt(sp.get('stars')),
      primaryLanguage: sp.get('lang') || 'Mixed',
      seedDates: sp.get('seed') || '',
      totalContributions: toOptInt(sp.get('contribs')),
      currentStreak: toOptInt(sp.get('streak')),
      bestStreak: toOptInt(sp.get('bstreak')),
      pullRequests: toOptInt(sp.get('prs')),
      contributionWeeks: decodeContributionWeeks(sp.get('weeks')),
      palette,
    });
  } else {
    return NextResponse.json({ error: 'Unknown card type' }, { status: 400 });
  }

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, stale-while-revalidate=3600',
    },
  });
}
