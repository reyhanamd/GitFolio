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

export interface ResolvedProjectItem {
  name: string;
  html_url: string;
  summary: string;
  stars: number;
  language: string;
  category: string;
  fork: boolean;
  archived: boolean;
  license: string | null;
  tech_highlights: string[];
}

export function resolveSelectedProjectItems(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): ResolvedProjectItem[] {
  const { profile, aiOutput, customization } = params;
  const aiMap = new Map(
    aiOutput.featured_project_descriptions.map((p) => [p.name.toLowerCase(), p])
  );
  const featMap = new Map(
    profile.featured_projects.map((p) => [p.name.toLowerCase(), p])
  );
  const summaryMap = new Map(
    profile.all_repositories_summary.map((r) => [r.name.toLowerCase(), r])
  );

  const selectedNames = (customization.selectedProjectNames ?? [])
    .map((n) => n.trim())
    .filter(Boolean);

  if (selectedNames.length > 0) {
    const resolved: ResolvedProjectItem[] = [];
    const seen = new Set<string>();
    for (const rawName of selectedNames) {
      const key = rawName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const aiItem = aiMap.get(key);
      const feat = featMap.get(key);
      const summary = summaryMap.get(key);
      if (!aiItem && !feat && !summary) continue;

      const name = feat?.name || summary?.name || aiItem?.name || rawName;
      const html_url = feat?.html_url || summary?.html_url || aiItem?.html_url || profile.profile.html_url;
      const stars = feat?.stargazers_count ?? summary?.stars ?? 0;
      const language =
        feat?.primary_language || summary?.language || aiItem?.tech_highlights[0] || 'Code';
      const category = feat?.category || summary?.category || 'Software Project';
      const itemSummary =
        aiItem?.summary ||
        feat?.description ||
        feat?.readme_summary ||
        summary?.description ||
        `${category} repository (${language}).`;
      const techHighlights =
        aiItem?.tech_highlights && aiItem.tech_highlights.length > 0
          ? aiItem.tech_highlights
          : feat?.detected_technologies.slice(0, 4).map((t) => t.name) ||
            (summary?.language ? [summary.language] : []);

      resolved.push({
        name,
        html_url,
        summary: itemSummary,
        stars,
        language,
        category,
        fork: feat?.fork ?? summary?.fork ?? false,
        archived: feat?.archived ?? summary?.archived ?? false,
        license: feat?.license ?? null,
        tech_highlights: techHighlights,
      });
      if (resolved.length >= 6) break;
    }
    if (resolved.length > 0) return resolved;
  }

  return aiOutput.featured_project_descriptions
    .slice(0, customization.maxFeaturedProjects)
    .map((p) => {
      const feat = featMap.get(p.name.toLowerCase());
      const summary = summaryMap.get(p.name.toLowerCase());
      return {
        name: p.name,
        html_url: p.html_url,
        summary: p.summary,
        stars: feat?.stargazers_count ?? summary?.stars ?? 0,
        language: feat?.primary_language || summary?.language || p.tech_highlights[0] || 'Code',
        category: feat?.category || summary?.category || 'Software Project',
        fork: feat?.fork ?? summary?.fork ?? false,
        archived: feat?.archived ?? summary?.archived ?? false,
        license: feat?.license ?? null,
        tech_highlights: p.tech_highlights,
      };
    });
}

export function buildVisualAboutRowHtml(params: {
  assetDir: string;
  displayName: string;
  login?: string;
  htmlUrl: string;
  avatarUrl?: string;
}): string {
  return `<a href="${escapeHtmlAttr(params.htmlUrl)}"><img src="./${params.assetDir}/about.svg" alt="About ${escapeHtmlAttr(params.displayName)}" /></a>`;
}

export function upgradeLegacyVisualAboutMarkdown(params: {
  markdown: string;
  login: string;
  displayName: string;
  htmlUrl: string;
  avatarUrl: string;
}): string {
  const splitOrLegacyRegex =
    /<p>\s*<img src="\.\/(pixel-studio|studio-assets)\/about\.svg"[\s\S]*?<\/p>|!\[About [^\]]*\]\(\.\/(pixel-studio|studio-assets)\/about\.svg\)/;
  const match = params.markdown.match(splitOrLegacyRegex);
  if (!match) return params.markdown;

  const assetDir = match[1] || match[2] || 'pixel-studio';
  const replacement = buildVisualAboutRowHtml({
    assetDir,
    displayName: params.displayName,
    login: params.login,
    htmlUrl: params.htmlUrl,
    avatarUrl: params.avatarUrl,
  });
  return params.markdown.replace(splitOrLegacyRegex, replacement);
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

  const selectedProjects = resolveSelectedProjectItems({ profile, aiOutput, customization });

  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.map((c) => c.message).slice(0, 5)
      : selectedProjects.slice(0, 4).map((p) => `${p.name}: ${p.language || p.category}`);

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
    const projsParam = selectedProjects
      .slice(0, 6)
      .map((p) => `${p.name}:${p.stars}:${p.language || 'Code'}`)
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

  selectedProjects.forEach((p, idx) => {
    map[`./${assetDir}/project-${idx + 1}.svg`] = buildApiUrl({
      type: 'project',
      theme,
      name: p.name,
      desc: p.summary,
      stars: p.stars,
      lang: p.language || 'Code',
    });
  });

  return map;
}
