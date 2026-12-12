import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from './schemas';

export interface GeneratedSvgAsset {
  path: string;
  content: string;
}

export type WeatherCondition =
  | 'clear-night'
  | 'cloudy-night'
  | 'rain-night'
  | 'clear-day'
  | 'cloudy-day'
  | 'rain-day';

export function encodeContributionWeeks(weeks?: number[][]): string {
  if (!weeks || weeks.length === 0) return '';
  return weeks
    .slice(-17)
    .map((w) => w.slice(0, 7).map((v) => Math.min(4, Math.max(0, v))).join(''))
    .join('-');
}

export function decodeContributionWeeks(raw: string | null): number[][] | undefined {
  if (!raw) return undefined;
  const parts = raw
    .split('-')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return undefined;
  return parts.map((w) =>
    Array.from({ length: 7 }, (_, idx) => {
      const n = Number(w[idx] ?? 0);
      return Number.isFinite(n) ? Math.min(4, Math.max(0, n)) : 0;
    })
  );
}

function buildApiUrl(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    const str = String(v).trim();
    if (str) sp.set(k, str);
  }
  return `/api/readme/pixel-card?${sp.toString()}`;
}

export function getVisualAssetDir(templateId: VisualShowcaseTemplateId): string {
  return templateId === 'pixel-studio' ? 'pixel-studio' : 'studio-assets';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildVisualAboutRowHtml(params: {
  assetDir: string;
  displayName: string;
  login: string;
  htmlUrl: string;
  avatarUrl: string;
}): string {
  const safeAvatarUrl = /^https:\/\/avatars\.githubusercontent\.com\//i.test(params.avatarUrl)
    ? params.avatarUrl
    : `https://avatars.githubusercontent.com/${encodeURIComponent(params.login)}?s=240`;

  return [
    '<p>',
    `  <img src="./${params.assetDir}/about.svg" width="76%" alt="About ${escapeHtmlAttr(params.displayName)}" />`,
    `  <a href="${escapeHtmlAttr(params.htmlUrl)}"><img src="${escapeHtmlAttr(safeAvatarUrl)}" width="17.5%" alt="${escapeHtmlAttr(params.displayName)}" /></a>`,
    '</p>',
  ].join('\n');
}

export function upgradeLegacyVisualAboutMarkdown(params: {
  markdown: string;
  login: string;
  displayName: string;
  htmlUrl: string;
  avatarUrl: string;
}): string {
  const legacyRegex = /!\[About [^\]]*\]\(\.\/(pixel-studio|studio-assets)\/about\.svg\)/;
  const match = params.markdown.match(legacyRegex);
  if (!match) return params.markdown;

  const replacement = buildVisualAboutRowHtml({
    assetDir: match[1],
    displayName: params.displayName,
    login: params.login,
    htmlUrl: params.htmlUrl,
    avatarUrl: params.avatarUrl,
  });
  return params.markdown.replace(legacyRegex, replacement);
}

export function collectVerifiedStackItems(profile: DeveloperProfile, aiOutput: AiReadmeOutput): string[] {
  return Array.from(
    new Set([
      ...profile.technologies.map((t) => t.name),
      ...aiOutput.technical_skills_section.frameworks_and_libraries,
      ...aiOutput.technical_skills_section.tools_and_platforms,
    ])
  ).filter(Boolean);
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
  const act = profile.activity_summary;
  const encodedWeeks = encodeContributionWeeks(act.contribution_weeks);

  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.map((c) => c.message).slice(0, 5)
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
      avatar: user.avatar_url,
      name: displayName,
      bio: user.bio || aiOutput.about_section || aiOutput.developer_introduction,
      loc: user.location || '',
      repos: profile.statistics.original_repos_count,
      stars: profile.statistics.total_stars,
      events: act.recent_public_events_count,
      followers: user.followers,
      contribs: act.total_contributions_last_year,
      streak: act.current_streak_days,
      bstreak: act.best_streak_days,
      weeks: encodedWeeks,
      langs: langsParam,
      commits: commitLines.join('|'),
      projs: projsParam,
    });
  }

  map[`./${assetDir}/about.svg`] = buildApiUrl({
    type: 'about',
    theme,
    user: user.login,
    avatar: user.avatar_url,
    name: displayName,
    bio: user.bio || aiOutput.about_section || aiOutput.developer_introduction,
    loc: user.location || '',
    followers: user.followers,
    repos: profile.statistics.original_repos_count,
    stars: profile.statistics.total_stars,
  });

  map[`./${assetDir}/stats.svg`] = buildApiUrl({
    type: 'stats',
    theme,
    repos: profile.statistics.original_repos_count,
    events: act.recent_public_events_count,
    stars: profile.statistics.total_stars,
    followers: user.followers,
    contribs: act.total_contributions_last_year,
    bstreak: act.best_streak_days,
  });

  const stackItems = collectVerifiedStackItems(profile, aiOutput);
  map[`./${assetDir}/stack.svg`] = buildApiUrl({
    type: 'stack',
    theme,
    user: user.login,
    langs: profile.languages.slice(0, 6).map((l) => `${l.name}:${l.percentage}`).join(','),
    items: stackItems.slice(0, 20).join('|'),
    focus: profile.developer_interests.slice(0, 3).map((i) => i.domain).join('|'),
  });

  map[`./${assetDir}/activity.svg`] = buildApiUrl({
    type: 'activity',
    theme,
    user: user.login,
    events: act.recent_public_events_count,
    repos: profile.statistics.original_repos_count,
    stars: profile.statistics.total_stars,
    lang: profile.statistics.primary_language || 'Mixed',
    seed: act.last_public_activity_at || profile.collected_at.slice(0, 10),
    contribs: act.total_contributions_last_year,
    streak: act.current_streak_days,
    bstreak: act.best_streak_days,
    prs: act.pull_requests_count,
    weeks: encodedWeeks,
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
