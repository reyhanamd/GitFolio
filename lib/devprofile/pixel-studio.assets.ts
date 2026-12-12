import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from './schemas';
import {
  renderAboutCardSvg,
  renderActivityCardSvg,
  renderPixelRoomSvg,
  renderProjectCardSvg,
  renderStatsBarSvg,
} from './pixel-studio.svg';
import { THEME_CARD_PALETTES, renderVisualThemeHeroSvg } from './visual-themes.svg';

export interface GeneratedSvgAsset {
  path: string;
  content: string;
}

interface CachedValue<T> {
  value: T;
  expiresAt: number;
}

const g = globalThis as unknown as {
  __pixel_weather_cache__?: Map<string, CachedValue<WeatherCondition>>;
  __pixel_avatar_cache__?: Map<string, CachedValue<string | null>>;
};

export type WeatherCondition =
  | 'clear-night'
  | 'cloudy-night'
  | 'rain-night'
  | 'clear-day'
  | 'cloudy-day'
  | 'rain-day';

function getWeatherCache() {
  if (!g.__pixel_weather_cache__) g.__pixel_weather_cache__ = new Map();
  return g.__pixel_weather_cache__;
}

function getAvatarCache() {
  if (!g.__pixel_avatar_cache__) g.__pixel_avatar_cache__ = new Map();
  return g.__pixel_avatar_cache__;
}

export async function resolveLiveWeather(location: string): Promise<WeatherCondition> {
  const cleanLoc = location.trim();
  if (!cleanLoc) return 'clear-night';

  const cache = getWeatherCache();
  const key = cleanLoc.toLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  let condition: WeatherCondition = 'clear-night';
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanLoc)}&count=1&format=json`,
      { signal: AbortSignal.timeout(1200) }
    );
    if (geoRes.ok) {
      const geoData = (await geoRes.json()) as {
        results?: Array<{ latitude: number; longitude: number }>;
      };
      const first = geoData.results?.[0];
      if (first) {
        const wxRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${first.latitude}&longitude=${first.longitude}&current=weather_code,is_day`,
          { signal: AbortSignal.timeout(1200) }
        );
        if (wxRes.ok) {
          const wxData = (await wxRes.json()) as {
            current?: { weather_code?: number; is_day?: number };
          };
          const code = wxData.current?.weather_code ?? 0;
          const isDay = wxData.current?.is_day === 1;
          if (code >= 51) {
            condition = isDay ? 'rain-day' : 'rain-night';
          } else if (code >= 2) {
            condition = isDay ? 'cloudy-day' : 'cloudy-night';
          } else {
            condition = isDay ? 'clear-day' : 'clear-night';
          }
        }
      }
    }
  } catch {
    // Graceful fallback to clear-night
  }

  cache.set(key, { value: condition, expiresAt: Date.now() + 15 * 60 * 1000 });
  return condition;
}

export async function resolveAvatarDataUri(username: string): Promise<string | null> {
  const cleanUser = username.trim().replace(/[^a-zA-Z0-9-]/g, '');
  if (!cleanUser) return null;

  const cache = getAvatarCache();
  const key = cleanUser.toLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  let dataUri: string | null = null;
  try {
    const res = await fetch(`https://avatars.githubusercontent.com/${encodeURIComponent(cleanUser)}?s=120`, {
      signal: AbortSignal.timeout(1800),
    });
    if (res.ok) {
      const contentType = res.headers.get('content-type') || 'image/png';
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 0 && buf.length < 200_000) {
        dataUri = `data:${contentType};base64,${buf.toString('base64')}`;
      }
    }
  } catch {
    dataUri = null;
  }

  cache.set(key, { value: dataUri, expiresAt: Date.now() + 30 * 60 * 1000 });
  return dataUri;
}

function buildApiUrl(params: Record<string, string | number>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const str = String(v ?? '').trim();
    if (str) sp.set(k, str);
  }
  return `/api/readme/pixel-card?${sp.toString()}`;
}

export function getVisualAssetDir(templateId: VisualShowcaseTemplateId): string {
  return templateId === 'pixel-studio' ? 'pixel-studio' : 'studio-assets';
}

export function buildPixelStudioPreviewUrlMap(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): Record<string, string> {
  const { profile, aiOutput, customization } = params;
  const user = profile.profile;
  const displayName = user.name || user.login;
  const theme: VisualShowcaseTemplateId = isVisualShowcaseTemplate(customization.templateId)
    ? customization.templateId
    : 'pixel-studio';
  const assetDir = getVisualAssetDir(theme);

  const commitLines =
    profile.activity_summary.recent_commits && profile.activity_summary.recent_commits.length > 0
      ? profile.activity_summary.recent_commits.map((c) => c.message).slice(0, 5)
      : profile.featured_projects
          .slice(0, 4)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const repoByName = new Map(profile.featured_projects.map((p) => [p.name.toLowerCase(), p]));
  const projects = aiOutput.featured_project_descriptions.slice(0, customization.maxFeaturedProjects);

  const map: Record<string, string> = {};

  if (theme === 'pixel-studio') {
    map[`./${assetDir}/room.svg`] = buildApiUrl({
      type: 'room',
      theme,
      user: user.login,
      name: displayName,
      loc: user.location || '',
      commits: commitLines.join('|'),
      langs: profile.languages.slice(0, 8).map((l) => l.name).join(','),
    });
  } else {
    const projsParam = profile.featured_projects
      .slice(0, 6)
      .map((p) => `${p.name}:${p.stargazers_count}:${p.primary_language || 'Code'}`)
      .join('|');
    const langsParam = profile.languages
      .slice(0, 6)
      .map((l) => `${l.name}:${l.percentage}`)
      .join(',');

    map[`./${assetDir}/hero.svg`] = buildApiUrl({
      type: 'hero',
      theme,
      user: user.login,
      name: displayName,
      bio: aiOutput.about_section || user.bio || aiOutput.developer_introduction,
      loc: user.location || '',
      repos: profile.statistics.original_repos_count,
      stars: profile.statistics.total_stars,
      events: profile.activity_summary.recent_public_events_count,
      followers: user.followers,
      langs: langsParam,
      commits: commitLines.join('|'),
      projs: projsParam,
    });
  }

  map[`./${assetDir}/about.svg`] = buildApiUrl({
    type: 'about',
    theme,
    user: user.login,
    name: displayName,
    bio: aiOutput.about_section || user.bio || aiOutput.developer_introduction,
    loc: user.location || '',
    followers: user.followers,
    repos: profile.statistics.original_repos_count,
    stars: profile.statistics.total_stars,
  });

  map[`./${assetDir}/stats.svg`] = buildApiUrl({
    type: 'stats',
    theme,
    repos: profile.statistics.original_repos_count,
    events: profile.activity_summary.recent_public_events_count,
    stars: profile.statistics.total_stars,
    followers: user.followers,
  });

  map[`./${assetDir}/activity.svg`] = buildApiUrl({
    type: 'activity',
    theme,
    user: user.login,
    events: profile.activity_summary.recent_public_events_count,
    repos: profile.statistics.original_repos_count,
    stars: profile.statistics.total_stars,
    lang: profile.statistics.primary_language || 'Mixed',
    seed: profile.activity_summary.last_public_activity_at || profile.collected_at.slice(0, 10),
  });

  projects.forEach((p, idx) => {
    const meta = repoByName.get(p.name.toLowerCase());
    map[`./${assetDir}/project-${idx + 1}.svg`] = buildApiUrl({
      type: 'project',
      theme,
      name: p.name,
      desc: p.summary,
      stars: meta?.stargazers_count ?? 0,
      lang: meta?.primary_language || p.tech_highlights[0] || 'Code',
    });
  });

  return map;
}

export async function generatePixelStudioSvgAssets(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): Promise<GeneratedSvgAsset[]> {
  const { profile, aiOutput, customization } = params;
  const user = profile.profile;
  const displayName = user.name || user.login;
  const theme: VisualShowcaseTemplateId = isVisualShowcaseTemplate(customization.templateId)
    ? customization.templateId
    : 'pixel-studio';
  const assetDir = getVisualAssetDir(theme);
  const palette = THEME_CARD_PALETTES[theme];

  const commitLines =
    profile.activity_summary.recent_commits && profile.activity_summary.recent_commits.length > 0
      ? profile.activity_summary.recent_commits.map((c) => c.message).slice(0, 5)
      : profile.featured_projects
          .slice(0, 4)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const [weather, avatarDataUri] = await Promise.all([
    theme === 'pixel-studio' ? resolveLiveWeather(user.location || '') : Promise.resolve('clear-night' as WeatherCondition),
    resolveAvatarDataUri(user.login),
  ]);

  const assets: GeneratedSvgAsset[] = [];

  if (theme === 'pixel-studio') {
    assets.push({
      path: `${assetDir}/room.svg`,
      content: renderPixelRoomSvg({
        displayName,
        commits: commitLines,
        languages: profile.languages.slice(0, 8).map((l) => l.name),
        weather,
      }),
    });
  } else {
    assets.push({
      path: `${assetDir}/hero.svg`,
      content: renderVisualThemeHeroSvg({
        theme,
        username: user.login,
        displayName,
        bio: aiOutput.about_section || user.bio || aiOutput.developer_introduction,
        location: user.location || '',
        repos: profile.statistics.original_repos_count,
        stars: profile.statistics.total_stars,
        events: profile.activity_summary.recent_public_events_count,
        followers: user.followers,
        languages: profile.languages.slice(0, 6).map((l) => ({
          name: l.name,
          percentage: l.percentage,
        })),
        commits: commitLines,
        projects: profile.featured_projects.slice(0, 6).map((p) => ({
          name: p.name,
          stars: p.stargazers_count,
          language: p.primary_language || 'Code',
        })),
        avatarDataUri,
      }),
    });
  }

  assets.push({
    path: `${assetDir}/about.svg`,
    content: renderAboutCardSvg({
      name: displayName,
      bio: aiOutput.about_section || user.bio || aiOutput.developer_introduction,
      location: user.location || '',
      followers: user.followers,
      repos: profile.statistics.original_repos_count,
      stars: profile.statistics.total_stars,
      avatarDataUri,
      palette,
    }),
  });

  if (customization.showStats) {
    assets.push({
      path: `${assetDir}/stats.svg`,
      content: renderStatsBarSvg({
        repos: profile.statistics.original_repos_count,
        events: profile.activity_summary.recent_public_events_count,
        stars: profile.statistics.total_stars,
        followers: user.followers,
        palette,
      }),
    });
    assets.push({
      path: `${assetDir}/activity.svg`,
      content: renderActivityCardSvg({
        username: user.login,
        events: profile.activity_summary.recent_public_events_count,
        repos: profile.statistics.original_repos_count,
        stars: profile.statistics.total_stars,
        primaryLanguage: profile.statistics.primary_language || 'Mixed',
        seedDates:
          profile.activity_summary.last_public_activity_at || profile.collected_at.slice(0, 10),
        palette,
      }),
    });
  }

  const repoByName = new Map(profile.featured_projects.map((p) => [p.name.toLowerCase(), p]));
  const projects = aiOutput.featured_project_descriptions.slice(0, customization.maxFeaturedProjects);
  projects.forEach((p, idx) => {
    const meta = repoByName.get(p.name.toLowerCase());
    assets.push({
      path: `${assetDir}/project-${idx + 1}.svg`,
      content: renderProjectCardSvg({
        name: p.name,
        description: p.summary,
        stars: meta?.stargazers_count ?? 0,
        language: meta?.primary_language || p.tech_highlights[0] || 'Code',
        palette,
      }),
    });
  });

  return assets;
}
