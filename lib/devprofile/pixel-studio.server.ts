import zlib from 'node:zlib';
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
  renderTechStackCardSvg,
} from './pixel-studio.svg';
import { THEME_CARD_PALETTES, renderVisualThemeHeroSvg } from './visual-themes.svg';
import {
  GeneratedSvgAsset,
  WeatherCondition,
  collectVerifiedStackItems,
  getVisualAssetDir,
} from './pixel-studio.assets';

interface CachedValue<T> {
  value: T;
  expiresAt: number;
}

const g = globalThis as unknown as {
  __pixel_weather_cache__?: Map<string, CachedValue<WeatherCondition>>;
  __pixel_avatar_cache__?: Map<string, CachedValue<string | null>>;
  __pixel_avatar_grid_cache__?: Map<string, CachedValue<string[][] | null>>;
};

function getWeatherCache() {
  if (!g.__pixel_weather_cache__) g.__pixel_weather_cache__ = new Map();
  return g.__pixel_weather_cache__;
}

function getAvatarCache() {
  if (!g.__pixel_avatar_cache__) g.__pixel_avatar_cache__ = new Map();
  return g.__pixel_avatar_cache__;
}

function getAvatarGridCache() {
  if (!g.__pixel_avatar_grid_cache__) g.__pixel_avatar_grid_cache__ = new Map();
  return g.__pixel_avatar_grid_cache__;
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

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function toShortHex(n: number): string {
  const nibble = Math.max(0, Math.min(15, Math.round(n / 17)));
  return nibble.toString(16);
}

export function decodePngToPixelGrid(buf: Buffer, gridSize = 16): string[][] | null {
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    return null;
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatChunks: Buffer[] = [];
  let palette: Buffer | null = null;

  while (offset + 12 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    if (offset + 12 + len > buf.length) break;
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR' && data.length >= 13) {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'PLTE') {
      palette = data;
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + len;
  }

  if (
    !width ||
    !height ||
    width > 256 ||
    height > 256 ||
    interlace !== 0 ||
    (bitDepth !== 8 && bitDepth !== 16) ||
    idatChunks.length === 0
  ) {
    return null;
  }

  const channels =
    colorType === 6
      ? 4
      : colorType === 2
      ? 3
      : colorType === 4
      ? 2
      : colorType === 0 || colorType === 3
      ? 1
      : 0;
  if (!channels) return null;

  const bytesPerSample = bitDepth === 16 ? 2 : 1;
  const bpp = channels * bytesPerSample;

  let raw: Buffer;
  try {
    raw = zlib.inflateSync(Buffer.concat(idatChunks));
  } catch {
    return null;
  }

  const stride = width * bpp;
  if (raw.length < height * (stride + 1)) return null;
  const recon = Buffer.alloc(height * stride);

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + x];
      const a = x >= bpp ? recon[outStart + x - bpp] : 0;
      const b = y > 0 ? recon[outStart - stride + x] : 0;
      const c = y > 0 && x >= bpp ? recon[outStart - stride + x - bpp] : 0;
      let res = val;
      if (filter === 1) res = (val + a) & 0xff;
      else if (filter === 2) res = (val + b) & 0xff;
      else if (filter === 3) res = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) res = (val + paethPredictor(a, b, c)) & 0xff;
      recon[outStart + x] = res;
    }
  }

  const grid: string[][] = [];
  for (let gy = 0; gy < gridSize; gy++) {
    const row: string[] = [];
    const sy = Math.min(height - 1, Math.floor(((gy + 0.5) * height) / gridSize));
    for (let gx = 0; gx < gridSize; gx++) {
      const sx = Math.min(width - 1, Math.floor(((gx + 0.5) * width) / gridSize));
      const si = (sy * width + sx) * bpp;
      const s = (ch: number) => recon[si + ch * bytesPerSample] ?? 0;

      let r = 0;
      let gVal = 0;
      let bVal = 0;
      if (colorType === 6 || colorType === 2) {
        r = s(0);
        gVal = s(1);
        bVal = s(2);
      } else if (colorType === 4 || colorType === 0) {
        r = gVal = bVal = s(0);
      } else if (colorType === 3 && palette) {
        const pi = s(0) * 3;
        r = palette[pi] ?? 0;
        gVal = palette[pi + 1] ?? 0;
        bVal = palette[pi + 2] ?? 0;
      }
      row.push(`#${toShortHex(r)}${toShortHex(gVal)}${toShortHex(bVal)}`);
    }
    grid.push(row);
  }
  return grid;
}

export async function resolveAvatarPixelGrid(username: string): Promise<string[][] | null> {
  const cleanUser = username.trim().replace(/[^a-zA-Z0-9-]/g, '');
  if (!cleanUser) return null;

  const cache = getAvatarGridCache();
  const key = cleanUser.toLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  let grid: string[][] | null = null;
  try {
    const res = await fetch(
      `https://avatars.githubusercontent.com/${encodeURIComponent(cleanUser)}?s=24`,
      { signal: AbortSignal.timeout(1800) }
    );
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      grid = decodePngToPixelGrid(buf, 16);
    }
  } catch {
    grid = null;
  }

  cache.set(key, { value: grid, expiresAt: Date.now() + 30 * 60 * 1000 });
  return grid;
}

function buildSafeGitHubAvatarUrl(
  username: string,
  avatarUrl: string | undefined,
  size: number
): string | null {
  const cleanUser = username.trim().replace(/[^a-zA-Z0-9-]/g, '');
  if (avatarUrl && /^https:\/\/avatars\.githubusercontent\.com\//i.test(avatarUrl.trim())) {
    try {
      const parsed = new URL(avatarUrl.trim());
      parsed.searchParams.set('s', String(size));
      return parsed.toString();
    } catch {
      // Fall through to username URL
    }
  }
  if (!cleanUser) return null;
  return `https://avatars.githubusercontent.com/${encodeURIComponent(cleanUser)}?s=${size}`;
}

export async function resolveAvatarDataUri(
  username: string,
  avatarUrl?: string
): Promise<string | null> {
  const cleanUser = username.trim().replace(/[^a-zA-Z0-9-]/g, '');
  const primaryUrl = buildSafeGitHubAvatarUrl(cleanUser, avatarUrl, 96);
  if (!primaryUrl) return null;

  const cache = getAvatarCache();
  const key = (avatarUrl?.trim() || cleanUser).toLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  let dataUri: string | null = null;
  for (const size of [96, 64]) {
    const candidateUrl = buildSafeGitHubAvatarUrl(cleanUser, avatarUrl, size);
    if (!candidateUrl) continue;
    try {
      const res = await fetch(candidateUrl, { signal: AbortSignal.timeout(2500) });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || 'image/png';
      if (!contentType.startsWith('image/')) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 0 && buf.length <= 120_000) {
        dataUri = `data:${contentType};base64,${buf.toString('base64')}`;
        break;
      }
    } catch {
      // Try smaller fallback size
    }
  }

  cache.set(key, { value: dataUri, expiresAt: Date.now() + 30 * 60 * 1000 });
  return dataUri;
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
  const act = profile.activity_summary;

  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.map((c) => c.message).slice(0, 5)
      : profile.featured_projects
          .slice(0, 4)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const [weather, avatarPixelGrid] = await Promise.all([
    theme === 'pixel-studio'
      ? resolveLiveWeather(user.location || '')
      : Promise.resolve('clear-night' as WeatherCondition),
    theme === 'showcase-gradient' ? resolveAvatarPixelGrid(user.login) : Promise.resolve(null),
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
        bio: user.bio || aiOutput.about_section || aiOutput.developer_introduction,
        location: user.location || '',
        repos: profile.statistics.original_repos_count,
        stars: profile.statistics.total_stars,
        events: act.recent_public_events_count,
        followers: user.followers,
        totalContributions: act.total_contributions_last_year,
        currentStreak: act.current_streak_days,
        bestStreak: act.best_streak_days,
        contributionWeeks: act.contribution_weeks,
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
        avatarDataUri: null,
        avatarPixelGrid,
      }),
    });
  }

  assets.push({
    path: `${assetDir}/about.svg`,
    content: renderAboutCardSvg({
      name: displayName,
      bio: user.bio || aiOutput.about_section || aiOutput.developer_introduction,
      location: user.location || '',
      followers: user.followers,
      repos: profile.statistics.original_repos_count,
      stars: profile.statistics.total_stars,
      avatarDataUri: null,
      avatarPixelGrid: null,
      palette,
    }),
  });

  if (customization.showStats) {
    assets.push({
      path: `${assetDir}/stats.svg`,
      content: renderStatsBarSvg({
        repos: profile.statistics.original_repos_count,
        events: act.recent_public_events_count,
        stars: profile.statistics.total_stars,
        followers: user.followers,
        contributions: act.total_contributions_last_year,
        bestStreak: act.best_streak_days,
        palette,
      }),
    });
  }

  if (customization.showTechStickers || customization.showLanguages) {
    const stackItems = collectVerifiedStackItems(profile, aiOutput);
    if (profile.languages.length > 0 || stackItems.length > 0) {
      assets.push({
        path: `${assetDir}/stack.svg`,
        content: renderTechStackCardSvg({
          username: user.login,
          languages: profile.languages.slice(0, 6).map((l) => ({
            name: l.name,
            percentage: l.percentage,
          })),
          stackItems,
          focusAreas: profile.developer_interests.map((i) => i.domain),
          palette,
        }),
      });
    }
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

  if (customization.showStats) {
    assets.push({
      path: `${assetDir}/activity.svg`,
      content: renderActivityCardSvg({
        username: user.login,
        events: act.recent_public_events_count,
        repos: profile.statistics.original_repos_count,
        stars: profile.statistics.total_stars,
        primaryLanguage: profile.statistics.primary_language || 'Mixed',
        seedDates: act.last_public_activity_at || profile.collected_at.slice(0, 10),
        totalContributions: act.total_contributions_last_year,
        currentStreak: act.current_streak_days,
        bestStreak: act.best_streak_days,
        pullRequests: act.pull_requests_count,
        contributionWeeks: act.contribution_weeks,
        palette,
      }),
    });
  }

  return assets;
}
