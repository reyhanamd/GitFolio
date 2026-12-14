import { getVisualAssetDir } from './pixel-studio.assets';
import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from './schemas';
import { resolveTechIconKey, TECH_ICON_SHAPES } from './tech.icons.svg';
import { getTechStickerSpec } from './tech.stickers';
import { getVisualThemeSpec } from './visual-themes.catalog';
import { THEME_CARD_PALETTES } from './visual-themes.svg';

export interface AutoUpdateBundleFile {
  path: string;
  content: string;
}

const SHARED_GRAPHQL_AND_HELPERS_JS = `
const TOKEN = (process.env.GITHUB_TOKEN || '').trim();
const USERNAME = (process.env.GITHUB_USER || CONFIG.username || '').trim();
const DRY_RUN = process.argv.includes('--dry-run');

function ghHeaders(extra = {}) {
  const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'GitFolio-Auto-Updater/2.0', ...extra };
  if (TOKEN) h.Authorization = \`Bearer \${TOKEN}\`;
  return h;
}
async function fetchJson(url, opts = {}, timeoutMs = 10000) {
  const res = await fetch(url, { ...opts, headers: ghHeaders(opts.headers || {}), signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(\`HTTP \${res.status} \${url}\`);
  return res.json();
}
function computeStreaks(days) {
  let bestStreakDays = 0, runStreak = 0;
  for (const d of days) {
    if (d.level > 0) { runStreak += 1; if (runStreak > bestStreakDays) bestStreakDays = runStreak; }
    else runStreak = 0;
  }
  let currentStreakDays = 0, idx = days.length - 1;
  if (idx > 0 && days[idx].level === 0) idx -= 1;
  while (idx >= 0 && days[idx].level > 0) { currentStreakDays += 1; idx -= 1; }
  return { currentStreakDays, bestStreakDays };
}
function mapGqlLevel(level) {
  return level === 'FOURTH_QUARTILE' ? 4 : level === 'THIRD_QUARTILE' ? 3 : level === 'SECOND_QUARTILE' ? 2 : level === 'FIRST_QUARTILE' ? 1 : 0;
}
async function fetchGraphqlSnapshot(username) {
  if (!TOKEN) return null;
  const query = \`query($login:String!){user(login:$login){name bio location avatarUrl url followers{totalCount} repositories(first:25,ownerAffiliations:OWNER,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name url description stargazerCount isArchived pushedAt primaryLanguage{name color} languages(first:6,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}} defaultBranchRef{target{... on Commit{history(first:3){nodes{messageHeadline committedDate}}}}}}} contributionsCollection{totalPullRequestContributions contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel date}}}}}}\`;
  const data = await fetchJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: username } }),
  }, 12000);
  const u = data?.data?.user;
  if (!u || (data?.errors && data.errors.length > 0 && !u.repositories)) return null;

  const nodes = Array.isArray(u.repositories?.nodes) ? u.repositories.nodes : [];
  const totalStars = nodes.reduce((s, r) => s + (r.stargazerCount || 0), 0);
  const langBytes = {};
  const commits = [];
  for (const r of nodes) {
    for (const edge of r.languages?.edges || []) {
      const n = edge?.node?.name;
      if (n) langBytes[n] = (langBytes[n] || 0) + (edge.size || 0);
    }
    if (r.name.toLowerCase() !== username.toLowerCase()) {
      for (const c of r.defaultBranchRef?.target?.history?.nodes || []) {
        const msg = String(c?.messageHeadline || '').trim();
        if (msg) commits.push(\`\${r.name}: \${msg}\`);
      }
    }
  }
  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langBytes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, bytes]) => ({ name, percentage: Math.max(1, Math.round((bytes / totalBytes) * 100)) }));
  const weeksRaw = u.contributionsCollection?.contributionCalendar?.weeks || [];
  const flatDays = [];
  const contributionWeeks = weeksRaw.slice(-17).map((w) =>
    (w.contributionDays || []).slice(0, 7).map((d) => {
      const lvl = mapGqlLevel(d.contributionLevel);
      flatDays.push({ date: d.date, level: lvl });
      return lvl;
    })
  );
  const allFlat = weeksRaw.flatMap((w) => (w.contributionDays || []).map((d) => ({ date: d.date, level: mapGqlLevel(d.contributionLevel) })));
  const streaks = computeStreaks(allFlat.length ? allFlat : flatDays);
  const repoMap = new Map(nodes.map((r) => [r.name.toLowerCase(), r]));
  const ranked = nodes
    .filter((r) => !r.isArchived && r.name.toLowerCase() !== username.toLowerCase())
    .sort((a, b) => (b.stargazerCount || 0) * 5 + (Date.parse(b.pushedAt || '') || 0) / 1e12 - ((a.stargazerCount || 0) * 5 + (Date.parse(a.pushedAt || '') || 0) / 1e12));
  let chosen = [];
  for (const pName of CONFIG.pinnedProjects || []) {
    const hit = repoMap.get(String(pName || '').toLowerCase());
    if (hit) chosen.push(hit);
  }
  if (chosen.length === 0) chosen = ranked.slice(0, CONFIG.maxFeaturedProjects || 4);

  return {
    user: { login: username, name: u.name, bio: u.bio, location: u.location, avatar_url: u.avatarUrl, html_url: u.url || \`https://github.com/\${username}\`, followers: u.followers?.totalCount || 0 },
    displayName: u.name || username,
    originalReposCount: u.repositories?.totalCount ?? nodes.length,
    totalAccessibleRepos: u.repositories?.totalCount ?? nodes.length,
    totalStars,
    languages,
    topProjects: chosen.slice(0, 6).map((r) => ({
      name: r.name,
      html_url: r.url,
      stars: r.stargazerCount || 0,
      language: r.primaryLanguage?.name || 'Code',
      summary: CONFIG.knownProjectSummaries[r.name.toLowerCase()] || r.description || 'Public GitHub repository.',
    })),
    calendar: {
      totalContributionsLastYear: u.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
      currentStreakDays: streaks.currentStreakDays,
      bestStreakDays: streaks.bestStreakDays,
      contributionWeeks,
    },
    eventsCount: commits.length,
    pullRequests: u.contributionsCollection?.totalPullRequestContributions || 0,
    commits: commits.slice(0, 5),
  };
}
async function fetchRestFallbackSnapshot(username) {
  const user = await fetchJson(\`https://api.github.com/users/\${encodeURIComponent(username)}\`);
  const allRepos = await fetchJson(\`https://api.github.com/users/\${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=pushed\`).catch(() => []);
  const originalRepos = allRepos.filter((r) => !r.fork);
  const totalStars = allRepos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const ranked = originalRepos.filter((r) => !r.archived && r.name.toLowerCase() !== username.toLowerCase()).sort((a, b) => (b.stargazers_count || 0) * 5 - (a.stargazers_count || 0) * 5);
  const map = new Map(allRepos.map((r) => [r.name.toLowerCase(), r]));
  let chosen = (CONFIG.pinnedProjects || []).map((n) => map.get(String(n).toLowerCase())).filter(Boolean);
  if (chosen.length === 0) chosen = ranked.slice(0, CONFIG.maxFeaturedProjects || 4);
  const langCounts = {};
  for (const r of originalRepos) if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
  const totalL = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, c]) => ({ name, percentage: Math.max(1, Math.round((c / totalL) * 100)) }));
  const events = await fetchJson(\`https://api.github.com/users/\${encodeURIComponent(username)}/events/public?per_page=30\`).catch(() => []);
  const commits = [];
  for (const ev of Array.isArray(events) ? events : []) {
    if (ev.type === 'PushEvent' && Array.isArray(ev.payload?.commits)) {
      const repoShort = (ev.repo?.name || '').split('/').pop() || 'repo';
      for (const c of ev.payload.commits) {
        const msg = String(c.message || '').split('\\n')[0].trim();
        if (msg) commits.push(\`\${repoShort}: \${msg}\`);
      }
    }
  }
  return {
    user, displayName: user.name || user.login, originalReposCount: originalRepos.length, totalAccessibleRepos: allRepos.length, totalStars, languages,
    topProjects: chosen.slice(0, 6).map((r) => ({ name: r.name, html_url: r.html_url, stars: r.stargazers_count || 0, language: r.language || 'Code', summary: CONFIG.knownProjectSummaries[r.name.toLowerCase()] || r.description || 'Public GitHub repository.' })),
    calendar: null, eventsCount: Array.isArray(events) ? events.length : 0, pullRequests: 0, commits: commits.slice(0, 5),
  };
}
function escapeXml(t) { return String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function escapeHtmlAttr(t) { return String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escapeHtmlText(t) { return String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function truncateText(t, n) { const c = String(t ?? '').trim(); return c.length <= n ? c : \`\${c.slice(0, Math.max(1, n - 1)).trimEnd()}…\`; }
function wrapTextLines(t, mc, ml) {
  const words = String(t ?? '').replace(/\\s+/g, ' ').trim().split(' ').filter(Boolean);
  const out = []; let cur = '';
  for (const w of words) {
    const cand = cur ? \`\${cur} \${w}\` : w;
    if (cand.length <= mc) cur = cand;
    else { if (cur) { out.push(cur); if (out.length === ml) { out[ml - 1] = truncateText(out[ml - 1], mc - 1); return out; } } cur = w.length > mc ? truncateText(w, mc) : w; }
  }
  if (cur && out.length < ml) out.push(cur);
  return out;
}
function hashString(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function getColorHex(name) {
  const k = String(name || '').toLowerCase();
  if (CONFIG.techColors[k]) return CONFIG.techColors[k];
  const fb = ['3178C6', '3FB950', 'F59E0B', 'A855F7', '38BDF8', 'EC4899'];
  return fb[hashString(k) % fb.length];
}
`.trim();

function buildSingleFileWorkflowConfig(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}) {
  const { profile, aiOutput, customization } = params;
  const isVisual = isVisualShowcaseTemplate(customization.templateId);
  const themeId: VisualShowcaseTemplateId = isVisualShowcaseTemplate(customization.templateId)
    ? customization.templateId
    : 'pixel-studio';
  const assetDir = getVisualAssetDir(themeId);
  const palette = THEME_CARD_PALETTES[themeId];
  const deliveryMode = !isVisual
    ? 'markdown'
    : customization.pixelDeliveryMode === 'inline-code'
    ? 'inline-code'
    : 'svg-bundle';

  const knownProjectSummaries: Record<string, string> = {};
  for (const p of aiOutput.featured_project_descriptions) {
    knownProjectSummaries[p.name.toLowerCase()] = p.summary;
  }

  return {
    username: profile.profile.login,
    themeId,
    assetDir,
    deliveryMode,
    maxFeaturedProjects: customization.maxFeaturedProjects,
    pinnedProjects: (customization.selectedProjectNames ?? []).slice(0, 6),
    palette,
    knownProjectSummaries,
    techColors: buildTechColorTable(profile, aiOutput),
  };
}

export function buildSingleFileGraphqlWorkflowYaml(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  const config = buildSingleFileWorkflowConfig(params);
  const username = params.profile.profile.login;
  const templateId = params.customization.templateId;

  const inlineScript = `import fs from 'node:fs';
import path from 'node:path';
const CONFIG = ${JSON.stringify(config)};
${SHARED_GRAPHQL_AND_HELPERS_JS}

function buildUnifiedAboutTable(data) {
  const safeHref = escapeHtmlAttr(data.user.html_url);
  const safeAlt = escapeHtmlAttr(data.displayName);
  const baseAv = data.user.avatar_url || \`https://avatars.githubusercontent.com/\${encodeURIComponent(data.user.login)}\`;
  const avatarSrc = \`\${baseAv}\${baseAv.includes('?') ? '&' : '?'}s=200\`;
  return [
    '<table>',
    '  <tr>',
    '    <td width="80%" valign="middle">',
    \`      <a href="\${safeHref}"><img src="./\${CONFIG.assetDir}/about.svg" alt="About \${safeAlt}" /></a>\`,
    '    </td>',
    '    <td width="20%" align="center" valign="middle">',
    \`      <a href="\${safeHref}"><img src="\${escapeHtmlAttr(avatarSrc)}" width="112" height="112" alt="\${safeAlt} GitHub avatar" /></a>\`,
    '    </td>',
    '  </tr>',
    '</table>',
  ].join('\\n');
}

function updateReadme(markdown, data) {
  let next = markdown;
  const cal = data.calendar;
  if (next.includes(\`./\${CONFIG.assetDir}/about.svg\`) || next.includes('./pixel-studio/about.svg') || next.includes('./studio-assets/about.svg')) {
    const aboutTable = buildUnifiedAboutTable(data);
    const rx = /<table>[\\s\\S]*?(?:pixel-studio|studio-assets)\\/about\\.svg[\\s\\S]*?<\\/table>|<a\\b[^>]*>\\s*<img\\s+src="\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg"[^>]*>\\s*<\\/a>|<p>\\s*<img src="\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg"[\\s\\S]*?<\\/p>|!\\[About [^\\]]*\\]\\(\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg\\)/i;
    if (rx.test(next)) next = next.replace(rx, aboutTable);
  } else if (/### > ABOUT/.test(next)) {
    const bio = String(data.user.bio || 'Software developer building public repositories on GitHub.').trim().replace(/\\s+/g, ' ');
    const baseAv = data.user.avatar_url || \`https://avatars.githubusercontent.com/\${encodeURIComponent(data.user.login)}\`;
    const av = \`\${baseAv}\${baseAv.includes('?') ? '&' : '?'}s=160\`;
    const meta = [data.user.location || '', \`\${data.user.followers.toLocaleString()} followers\`, \`\${data.originalReposCount.toLocaleString()} repositories\`, \`★ \${data.totalStars.toLocaleString()} stars\`].filter(Boolean).join(' · ');
    const tbl = ['### > ABOUT', '', '<table>', '  <tr>', '    <td valign="top">', \`      <a href="\${escapeHtmlAttr(data.user.html_url)}"><img src="\${escapeHtmlAttr(av)}" align="right" width="96" height="96" alt="\${escapeHtmlAttr(data.displayName)}" /></a>\`, \`      <strong>\${escapeHtmlText(data.displayName)}</strong><br /><br />\`, \`      <sub>\${escapeHtmlText(bio)}</sub><br /><br />\`, \`      <code>\${escapeHtmlText(meta)}</code>\`, '    </td>', '  </tr>', '</table>'].join('\\n');
    next = next.replace(/### > ABOUT[\\s\\S]*?<\\/table>/, tbl);
  }
  const firstVal = typeof cal?.totalContributionsLastYear === 'number' ? cal.totalContributionsLastYear.toLocaleString() : data.eventsCount.toLocaleString();
  const firstLab = typeof cal?.totalContributionsLastYear === 'number' ? 'CONTRIBUTIONS (1Y)' : 'PUBLIC EVENTS';
  const fourthVal = typeof cal?.bestStreakDays === 'number' ? \`\${cal.bestStreakDays}D\` : data.user.followers.toLocaleString();
  const fourthLab = typeof cal?.bestStreakDays === 'number' ? 'BEST STREAK' : 'FOLLOWERS';
  const statsTbl = ['<table>', '  <tr>', \`    <td width="25%" align="center"><strong>\${firstVal}</strong><br /><sub>\${firstLab}</sub></td>\`, \`    <td width="25%" align="center"><strong>\${data.originalReposCount.toLocaleString()}</strong><br /><sub>REPOSITORIES</sub></td>\`, \`    <td width="25%" align="center"><strong>\${data.totalStars.toLocaleString()}</strong><br /><sub>TOTAL STARS</sub></td>\`, \`    <td width="25%" align="center"><strong>\${fourthVal}</strong><br /><sub>\${fourthLab}</sub></td>\`, '  </tr>', '</table>'].join('\\n');
  if (/<table>\\s*<tr>\\s*<td width="25%"/.test(next)) next = next.replace(/<table>\\s*<tr>\\s*<td width="25%"[\\s\\S]*?<\\/table>/, statsTbl);
  const cm = next.match(/## (Repository Metrics|Public Metrics Summary|\\$ gh-metrics --public|GitHub Activity & Language Distribution|📊 Verified GitHub Snapshot)[\\s\\S]*?(?=\\n## |\\n---|$)/);
  if (cm) {
    const rows = [\`## \${cm[1]}\`, '', '| Metric | Value |', '| :--- | :--- |', \`| Public Repositories | \${data.originalReposCount} original (\${data.totalAccessibleRepos} total) |\`, \`| Total Stars Received | \${data.totalStars} |\`, \`| Followers | \${data.user.followers} |\`, \`| Primary Language | \${data.languages[0]?.name || 'Varied'} |\`, \`| Contributions (Last Year) | \${cal?.totalContributionsLastYear ?? data.eventsCount} |\`];
    next = next.replace(cm[0], rows.join('\\n'));
  }
  if (data.topProjects.length > 0 && /### > PROJECTS/.test(next)) {
    const rows = [];
    for (let i = 0; i < data.topProjects.length; i += 2) {
      const cells = data.topProjects.slice(i, i + 2).map((p) => \`    <td width="50%" valign="top"><a href="\${escapeHtmlAttr(p.html_url)}"><strong>\${escapeHtmlText(p.name)}</strong></a><br /><sub>\${escapeHtmlText(p.summary)}</sub><br /><br /><code>★ \${p.stars}</code> · <code>\${escapeHtmlText(p.language)}</code></td>\`);
      if (cells.length === 1) cells.push('    <td width="50%"></td>');
      rows.push(\`  <tr>\\n\${cells.join('\\n')}\\n  </tr>\`);
    }
    next = next.replace(/### > PROJECTS[\\s\\S]*?<\\/table>/, ['### > PROJECTS', '', '<table>', ...rows, '</table>'].join('\\n'));
  }
  if (next.includes('### > ACTIVITY') && cal?.contributionWeeks?.length) {
    const weeks = cal.contributionWeeks.slice(-17);
    const grid = Array.from({ length: 7 }, (_, r) => Array.from({ length: 17 }, (_, c) => (weeks[c]?.[r] ?? 0) >= 3 ? '🟩' : (weeks[c]?.[r] ?? 0) >= 1 ? '🟨' : '⬛').join(''));
    const tbl = ['### > ACTIVITY', '', '<table>', '  <tr>', '    <td valign="middle">', \`      \${grid.join('<br />\\n      ')}\`, '    </td>', '    <td valign="top">', \`      <sub>CURRENT STREAK</sub><br /><strong>\${cal.currentStreakDays ?? 0} days</strong><br /><br />\`, \`      <sub>BEST STREAK</sub><br /><strong>\${cal.bestStreakDays ?? 0} days</strong><br /><br />\`, \`      <sub>THIS YEAR</sub><br /><strong>\${cal.totalContributionsLastYear.toLocaleString()}</strong>\`, '    </td>', '  </tr>', '</table>'].join('\\n');
    next = next.replace(/### > ACTIVITY[\\s\\S]*?<\\/table>/, tbl);
  }
  if (data.commits.length > 0 && /\\*\\*Latest Public Commits\\*\\*/.test(next)) {
    next = next.replace(/\\*\\*Latest Public Commits\\*\\*[\\s\\S]*?(?=\\n### > FOCUS|\\nOrganizations:|$)/, ['**Latest Public Commits**', '', ...data.commits.slice(0, 3).map((l) => \`- \${l}\`)].join('\\n'));
  }
  return next;
}

function refreshExistingSvgs(data) {
  const dir = CONFIG.assetDir;
  if (!fs.existsSync(dir)) return;
  const p = CONFIG.palette;
  const cal = data.calendar;
  const statsPath = path.join(dir, 'stats.svg');
  if (fs.existsSync(statsPath)) {
    const hasCal = typeof cal?.totalContributionsLastYear === 'number';
    const cols = hasCal
      ? [{ v: cal.totalContributionsLastYear.toLocaleString(), l: 'CONTRIBUTIONS (1Y)', x: 34 }, { v: data.originalReposCount.toLocaleString(), l: 'ORIGINAL REPOS', x: 238 }, { v: data.totalStars.toLocaleString(), l: 'TOTAL STARS', x: 442 }, { v: \`\${cal.bestStreakDays ?? 0}D\`, l: 'BEST STREAK', x: 646 }]
      : [{ v: data.originalReposCount.toLocaleString(), l: 'REPOSITORIES', x: 34 }, { v: data.eventsCount.toLocaleString(), l: 'PUBLIC EVENTS', x: 238 }, { v: data.totalStars.toLocaleString(), l: 'STARS', x: 442 }, { v: data.user.followers.toLocaleString(), l: 'FOLLOWERS', x: 646 }];
    const svg = \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="88" viewBox="0 0 840 88" role="img" aria-label="GitHub profile statistics"><rect x="0.5" y="0.5" width="839" height="87" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/>\${cols.map((c) => \`<text x="\${c.x}" y="42" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="24" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(c.v)}</text><text x="\${c.x}" y="64" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="11" letter-spacing="1.1" fill="\${p.textMuted}">\${c.l}</text>\`).join('')}</svg>\`;
    fs.writeFileSync(statsPath, svg);
  }
  const actPath = path.join(dir, 'activity.svg');
  if (fs.existsSync(actPath) && cal?.contributionWeeks?.length) {
    const weeks = cal.contributionWeeks.slice(-17);
    const cells = [];
    for (let c = 0; c < weeks.length; c++) for (let r = 0; r < 7; r++) cells.push(\`<rect x="\${28 + c * 19}" y="\${44 + r * 15}" width="12" height="12" rx="2.5" fill="\${p.heatmapLevels[weeks[c]?.[r] ?? 0]}"/>\`);
    const svg = \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="168" viewBox="0 0 840 168" role="img" aria-label="GitHub activity summary"><rect x="0.5" y="0.5" width="839" height="167" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="28" y="29" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">&gt; ACTIVITY</text><text x="348" y="29" text-anchor="end" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="10" fill="\${p.textMuted}">LAST 17 WEEKS · LIVE</text>\${cells.join('')}<line x1="376" y1="24" x2="376" y2="144" stroke="\${p.cardBorder}"/><text x="404" y="48" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">CURRENT STREAK</text><text x="404" y="70" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${cal.currentStreakDays ?? 0} days</text><text x="404" y="106" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">THIS YEAR</text><text x="404" y="128" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${cal.totalContributionsLastYear.toLocaleString()} contribs</text><text x="614" y="48" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">BEST STREAK</text><text x="614" y="70" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${cal.bestStreakDays ?? 0} days</text><text x="614" y="106" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">RECENT FEED</text><text x="614" y="128" font-family="sans-serif" font-size="16" font-weight="700" fill="\${p.textPrimary}">\${data.commits.length} commits · \${data.pullRequests} PRs</text></svg>\`;
    fs.writeFileSync(actPath, svg);
  }
  const aboutPath = path.join(dir, 'about.svg');
  if (fs.existsSync(aboutPath)) {
    const bioLines = wrapTextLines((data.user.bio || 'Software developer building public repositories on GitHub.').trim(), 72, 2);
    const meta = [data.user.location, \`\${data.user.followers.toLocaleString()} followers\`, \`\${data.originalReposCount.toLocaleString()} repositories\`, \`★ \${data.totalStars.toLocaleString()} stars\`].filter(Boolean).join(' · ');
    const svg = \`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="154" viewBox="0 0 680 154" role="img" aria-label="About \${escapeXml(data.displayName)}"><rect x="0.5" y="0.5" width="679" height="153" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="28" y="34" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">&gt; ABOUT</text><text x="28" y="64" font-family="sans-serif" font-size="21" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(truncateText(data.displayName, 42))}</text>\${bioLines.map((l, i) => \`<text x="28" y="\${88 + i * 18}" font-family="sans-serif" font-size="13" fill="\${p.textSecondary}">\${escapeXml(l)}</text>\`).join('')}<text x="28" y="134" font-family="sans-serif" font-size="11.5" fill="\${p.textMuted}">\${escapeXml(meta)}</text></svg>\`;
    fs.writeFileSync(aboutPath, svg);
  }
  data.topProjects.forEach((proj, idx) => {
    const pp = path.join(dir, \`project-\${idx + 1}.svg\`);
    if (fs.existsSync(pp)) {
      let cur = fs.readFileSync(pp, 'utf8');
      cur = cur.replace(/★\\s*[\\d,]+/, \`★ \${proj.stars.toLocaleString()}\`);
      fs.writeFileSync(pp, cur);
    }
  });
}

async function main() {
  if (!USERNAME) throw new Error('Missing GITHUB_USER');
  const live = (await fetchGraphqlSnapshot(USERNAME).catch(() => null)) || (await fetchRestFallbackSnapshot(USERNAME));
  if (DRY_RUN) { console.log(JSON.stringify({ followers: live.user.followers, repos: live.originalReposCount, stars: live.totalStars, commits: live.commits.length })); return; }
  refreshExistingSvgs(live);
  if (fs.existsSync('README.md')) {
    const cur = fs.readFileSync('README.md', 'utf8');
    const next = updateReadme(cur, live);
    if (next !== cur) fs.writeFileSync('README.md', next);
  }
  console.log(\`Synced @\${USERNAME}: \${live.originalReposCount} repos, ★\${live.totalStars}, \${live.user.followers} followers\`);
}
main().catch((err) => { console.error(err); process.exit(1); });`;

  const indentedScript = inlineScript
    .split('\n')
    .map((line) => (line ? `          ${line}` : ''))
    .join('\n');

  return [
    'name: Update GitFolio Profile README',
    '',
    'on:',
    '  schedule:',
    "    - cron: '*/30 * * * *'",
    '  workflow_dispatch:',
    '  push:',
    '    paths:',
    "      - '.github/workflows/update-readme.yml'",
    '',
    'permissions:',
    '  contents: write',
    '',
    'concurrency:',
    '  group: update-readme',
    '  cancel-in-progress: true',
    '',
    'jobs:',
    '  update-readme:',
    '    runs-on: ubuntu-latest',
    '    timeout-minutes: 5',
    '    steps:',
    '      - name: Checkout profile repository',
    '        uses: actions/checkout@v4',
    '        with:',
    '          token: ${{ secrets.GITHUB_TOKEN }}',
    '          fetch-depth: 1',
    '',
    '      - name: Set up Node.js',
    '        uses: actions/setup-node@v4',
    '        with:',
    "          node-version: '22'",
    '',
    '      - name: Fetch live GitHub GraphQL stats & update README',
    '        env:',
    '          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
    `          GITHUB_USER: ${username}`,
    '        run: |',
    "          node --input-type=module - <<'EOF'",
    indentedScript,
    '          EOF',
    '',
    '      - name: Commit & push updated README',
    '        run: |',
    '          git config user.name "github-actions[bot]"',
    '          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"',
    '          git add -A',
    '          if ! git diff --cached --quiet; then',
    `            git commit -m "chore(${templateId}): auto-update live GitHub stats & activity"`,
    '            BRANCH="${GITHUB_REF_NAME:-main}"',
    '            git pull --rebase --autostash origin "$BRANCH" || true',
    '            if ! git push origin "HEAD:$BRANCH"; then',
    '              echo "::error::Push failed. Check Settings -> Actions -> General -> Workflow permissions -> Read and write permissions."',
    '              exit 1',
    '            fi',
    '          fi',
    '',
  ].join('\n');
}

export function buildAutoUpdateWorkflowYaml(params: {
  username: string;
  templateId: string;
}): string {
  return [
    'name: Update GitFolio Profile README',
    '',
    'on:',
    '  schedule:',
    "    - cron: '*/30 * * * *'",
    '  workflow_dispatch:',
    '  push:',
    '    paths:',
    "      - '.github/scripts/update-readme.mjs'",
    "      - '.github/workflows/update-readme.yml'",
    '',
    'permissions:',
    '  contents: write',
    '',
    'concurrency:',
    '  group: update-readme',
    '  cancel-in-progress: true',
    '',
    'jobs:',
    '  update-readme:',
    '    runs-on: ubuntu-latest',
    '    timeout-minutes: 5',
    '    steps:',
    '      - name: Checkout profile repository',
    '        uses: actions/checkout@v4',
    '        with:',
    '          token: ${{ secrets.GITHUB_TOKEN }}',
    '          fetch-depth: 1',
    '',
    '      - name: Set up Node.js',
    '        uses: actions/setup-node@v4',
    '        with:',
    "          node-version: '22'",
    '',
    '      - name: Verify script & regenerate profile assets',
    '        env:',
    '          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
    `          GITHUB_USER: ${params.username}`,
    '        run: |',
    '          node --check .github/scripts/update-readme.mjs',
    '          node .github/scripts/update-readme.mjs',
    '',
    '      - name: Commit updated README & SVG assets',
    '        run: |',
    '          git config user.name "github-actions[bot]"',
    '          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"',
    '          git add -A',
    '          if ! git diff --cached --quiet; then',
    `            git commit -m "chore(${params.templateId}): auto-update live GitHub stats & activity"`,
    '            BRANCH="${GITHUB_REF_NAME:-main}"',
    '            git pull --rebase --autostash origin "$BRANCH" || true',
    '            if ! git push origin "HEAD:$BRANCH"; then',
    '              echo "::error::Push failed. Check Settings -> Actions -> General -> Workflow permissions -> Read and write permissions."',
    '              exit 1',
    '            fi',
    '          fi',
    '',
  ].join('\n');
}

function buildTechColorTable(
  profile: DeveloperProfile,
  aiOutput: AiReadmeOutput
): Record<string, string> {
  const candidates = [
    ...profile.languages.map((l) => l.name),
    ...profile.technologies.map((t) => t.name),
    ...aiOutput.technical_skills_section.primary_languages,
    ...aiOutput.technical_skills_section.secondary_languages,
    ...aiOutput.technical_skills_section.frameworks_and_libraries,
    ...aiOutput.technical_skills_section.tools_and_platforms,
    ...profile.featured_projects.map((p) => p.primary_language || ''),
    'TypeScript',
    'JavaScript',
    'Python',
    'Go',
    'Rust',
    'Java',
  ].filter(Boolean);

  const map: Record<string, string> = {};
  for (const item of candidates) {
    const spec = getTechStickerSpec(item);
    map[item.toLowerCase()] = spec.hex;
    map[spec.name.toLowerCase()] = spec.hex;
  }
  return map;
}

function buildSelectedIconShapesTable(
  profile: DeveloperProfile,
  aiOutput: AiReadmeOutput
): Record<string, string> {
  const keys = new Set<string>([
    'typescript',
    'javascript',
    'python',
    'html',
    'css',
    'go',
    'rust',
    'react',
    'next.js',
    'node.js',
  ]);

  const detected = [
    ...profile.languages.slice(0, 12).map((l) => l.name),
    ...profile.technologies.slice(0, 16).map((t) => t.name),
    ...aiOutput.technical_skills_section.primary_languages,
    ...aiOutput.technical_skills_section.secondary_languages,
    ...aiOutput.technical_skills_section.frameworks_and_libraries.slice(0, 10),
    ...aiOutput.technical_skills_section.tools_and_platforms.slice(0, 10),
  ];
  for (const name of detected) {
    const resolved = resolveTechIconKey(name);
    if (TECH_ICON_SHAPES[resolved]) keys.add(resolved);
  }

  const out: Record<string, string> = {};
  for (const k of keys) {
    if (TECH_ICON_SHAPES[k]) out[k] = TECH_ICON_SHAPES[k];
  }
  return out;
}

function renderSvgBundleOnlyCode(params: {
  isPixelRoom: boolean;
  iconShapes: Record<string, string>;
}): string {
  const { isPixelRoom, iconShapes } = params;

  const iconCode = `const ICON_SHAPES = ${JSON.stringify(iconShapes)};
const ICON_ALIASES = { ts:'typescript', js:'javascript', py:'python', html5:'html', css3:'css', kt:'kotlin', golang:'go', cpp:'c++', csharp:'c#', bat:'batchfile', cmd:'batchfile', make:'makefile', gnumake:'makefile', sh:'shell', zsh:'shell', yml:'yaml', md:'markdown', nextjs:'next.js', tailwindcss:'tailwind css', nodejs:'node.js', dockerfile:'docker', postgres:'postgresql' };
function renderTechIconSvg(rawName, x, y, size = 14) {
  const clean = String(rawName || '').trim().toLowerCase();
  const key = ICON_SHAPES[clean] ? clean : (ICON_ALIASES[clean] || clean);
  const shape = ICON_SHAPES[key];
  const scale = (size / 16).toFixed(3);
  if (shape) return \`<g transform="translate(\${x} \${y}) scale(\${scale})">\${shape}</g>\`;
  const words = String(rawName || '').replace(/[^a-zA-Z0-9#+]/g, ' ').trim().split(/\\s+/).filter(Boolean);
  const mono = escapeXml(words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : (words[0] || '??').slice(0, 2).toUpperCase());
  return \`<g transform="translate(\${x} \${y}) scale(\${scale})"><rect width="16" height="16" rx="3.5" fill="#\${getColorHex(rawName)}"/><text x="8" y="10.6" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6.4" font-weight="800" fill="#fff">\${mono}</text></g>\`;
}`;

  const pixelRoomCode = `async function resolveWeather(location) {
  const cleanLoc = (location || '').trim();
  if (!cleanLoc) return 'clear-night';
  try {
    const geo = await fetch(\`https://geocoding-api.open-meteo.com/v1/search?name=\${encodeURIComponent(cleanLoc)}&count=1&format=json\`, { signal: AbortSignal.timeout(2000) }).then((r) => (r.ok ? r.json() : null));
    const first = geo?.results?.[0];
    if (!first) return 'clear-night';
    const wx = await fetch(\`https://api.open-meteo.com/v1/forecast?latitude=\${first.latitude}&longitude=\${first.longitude}&current=weather_code,is_day\`, { signal: AbortSignal.timeout(2000) }).then((r) => (r.ok ? r.json() : null));
    const code = wx?.current?.weather_code ?? 0, isDay = wx?.current?.is_day === 1;
    if (code >= 51) return isDay ? 'rain-day' : 'rain-night';
    if (code >= 2) return isDay ? 'cloudy-day' : 'cloudy-night';
    return isDay ? 'clear-day' : 'clear-night';
  } catch { return 'clear-night'; }
}
function renderPixelRoomSvg({ displayName, commits, languages, weather }) {
  const p = CONFIG.palette, nameLabel = escapeXml(truncateText((displayName || 'DEVELOPER').toUpperCase(), 20));
  const safeCommits = commits.length > 0 ? commits.slice(0, 5) : ['feat: update repositories', 'docs: refresh profile'];
  const safeLangs = languages.length > 0 ? languages.slice(0, 8) : ['TypeScript', 'JavaScript'];
  const isDay = weather.endsWith('-day'), isRain = weather.startsWith('rain'), isCloudy = weather.startsWith('cloudy') || isRain;
  const skyFill = isDay ? '#22456e' : '#0b1222';
  const stripes = Array.from({ length: 29 }, (_, idx) => \`<rect x="\${24 + idx * 28}" y="0" width="12" height="284" fill="#1b2232" opacity="0.5"/>\`).join('');
  const commitLinesSvg = safeCommits.map((l, i) => \`<text x="328" y="\${114 + i * 14}" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.accent}">\${escapeXml(truncateText(l, 33))}</text>\`).join('');
  const booksTop = safeLangs.slice(0, 5).map((lang, i) => { const bx = 648 + i * 19, bh = 28 + ((i * 5) % 8), by = 148 - bh; return \`<rect x="\${bx}" y="\${by}" width="14" height="\${bh}" rx="1.5" fill="#\${getColorHex(lang)}"/>\`; }).join('');
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="Pixel Studio room for \${nameLabel}"><defs><clipPath id="rc"><rect width="840" height="360" rx="14"/></clipPath></defs><g clip-path="url(#rc)"><rect width="840" height="284" fill="\${p.cardBg}"/>\${stripes}<rect y="276" width="840" height="8" fill="\${p.cardBorder}"/><rect y="284" width="840" height="76" fill="#4f3622"/><rect x="292" y="18" width="256" height="44" fill="#0d1119" stroke="#d8dee9" stroke-width="3"/><text x="420" y="46" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="#f8fafc">\${nameLabel}</text><rect x="70" y="52" width="142" height="116" fill="#3a2819"/><rect x="76" y="58" width="130" height="104" fill="\${skyFill}"/>\${isCloudy ? '<rect x="86" y="88" width="44" height="12" fill="#94a3b8"/>' : ''}\${isRain ? '<rect x="108" y="102" width="3" height="14" fill="#7dd3fc"/>' : ''}<rect x="242" y="202" width="356" height="14" fill="#704826"/><rect x="312" y="88" width="228" height="106" rx="4" fill="#0b0f17" stroke="\${p.accent}" stroke-width="1.5"/>\${commitLinesSvg}<text x="328" y="182" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.accent}">$ git log --oneline</text><rect x="636" y="148" width="144" height="8" fill="#704826"/>\${booksTop}</g></svg>\`;
}`;

  const visualHeroCode = `function renderVisualHeroSvg({ displayName, username, bio, location, repos, stars, followers, totalContributions, currentStreak, bestStreak, languages, commits }) {
  const p = CONFIG.palette;
  const safeName = escapeXml(truncateText(displayName || username, 30));
  const safeBio = escapeXml(truncateText((bio || 'Software builder on GitHub.').replace(/\\s+/g, ' '), 74));
  const pills = languages.slice(0, 5).map((l, i) => {
    const px = 34 + i * 124;
    return \`<rect x="\${px}" y="138" width="116" height="26" rx="6" fill="#0b0f17" stroke="\${p.cardBorder}"/>\${renderTechIconSvg(l.name, px + 8, 144, 14)}<text x="\${px + 27}" y="155" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textPrimary}">\${escapeXml(truncateText(l.name, 10))}</text>\`;
  }).join('');
  const cVal = typeof totalContributions === 'number' ? totalContributions.toLocaleString() : String(repos);
  const cLab = typeof totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'REPOSITORIES';
  const line1 = escapeXml(truncateText(commits[0] || 'feat: update repository', 42));
  const line2 = escapeXml(truncateText(commits[1] || \`streak: \${currentStreak ?? 0}d (best \${bestStreak ?? 0}d)\`, 42));
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="280" viewBox="0 0 840 280" role="img" aria-label="\${safeName} profile hero"><rect x="0.5" y="0.5" width="839" height="279" rx="14" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="34" y="42" font-family="ui-monospace, monospace" font-size="12" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">@\${escapeXml(username)}\${location ? \` · \${escapeXml(location)}\` : ''}</text><text x="34" y="84" font-family="sans-serif" font-size="30" font-weight="800" fill="\${p.textPrimary}">\${safeName}</text><text x="34" y="112" font-family="sans-serif" font-size="13.5" fill="\${p.textSecondary}">\${safeBio}</text>\${pills}<rect x="34" y="182" width="772" height="72" rx="10" fill="#0b0f17" stroke="\${p.cardBorder}"/><text x="54" y="210" font-family="ui-monospace, monospace" font-size="11.5" fill="\${p.accent}">$ git log --live</text><text x="54" y="230" font-family="ui-monospace, monospace" font-size="11" fill="\${p.textSecondary}">&gt; \${line1}</text><text x="54" y="246" font-family="ui-monospace, monospace" font-size="11" fill="\${p.textMuted}">&gt; \${line2}</text><text x="786" y="216" text-anchor="end" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="\${p.textPrimary}">★ \${stars.toLocaleString()} · \${cVal}</text><text x="786" y="238" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">STARS · \${cLab} · \${followers.toLocaleString()} FOLLOWERS</text></svg>\`;
}`;

  return `
${iconCode}
${isPixelRoom ? pixelRoomCode : visualHeroCode}

function renderSymmetricPixelSprite(seedText, x, y, size = 64) {
  const hash = hashString(seedText.toLowerCase()), cell = 6, off = (size - cell * 8) / 2;
  const rects = [\`<rect x="\${x}" y="\${y}" width="\${size}" height="\${size}" rx="8" fill="#0c1f3d" stroke="#2a3140" stroke-width="1"/>\`];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
    const val = ((hash >>> ((r * 4 + c) % 28)) ^ (r * 7 + c * 13)) & 3;
    if (val === 0 && r > 0 && r < 7 && c > 0) continue;
    const fill = val >= 2 ? CONFIG.palette.accent : '#3b82f6';
    rects.push(\`<rect x="\${x + off + c * cell}" y="\${y + off + r * cell}" width="\${cell}" height="\${cell}" fill="\${fill}"/><rect x="\${x + off + (7 - c) * cell}" y="\${y + off + r * cell}" width="\${cell}" height="\${cell}" fill="\${fill}"/>\`);
  }
  return rects.join('');
}

function renderAboutCardSvg({ name, bio, location, followers, repos, stars }) {
  const p = CONFIG.palette, safeName = escapeXml(truncateText(name || 'Developer', 42));
  const bioLines = wrapTextLines((bio || 'Software developer building public repositories on GitHub.').trim().replace(/\\s+/g, ' '), 72, 2);
  const meta = [location, \`\${followers.toLocaleString()} followers\`, \`\${repos.toLocaleString()} repositories\`, \`★ \${stars.toLocaleString()} stars\`].filter(Boolean).join(' · ');
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="154" viewBox="0 0 680 154" role="img" aria-label="About \${safeName}"><rect x="0.5" y="0.5" width="679" height="153" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="28" y="34" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">&gt; ABOUT</text><text x="28" y="64" font-family="sans-serif" font-size="21" font-weight="700" fill="\${p.textPrimary}">\${safeName}</text>\${bioLines.map((l, idx) => \`<text x="28" y="\${88 + idx * 18}" font-family="sans-serif" font-size="13" fill="\${p.textSecondary}">\${escapeXml(l)}</text>\`).join('')}<text x="28" y="134" font-family="sans-serif" font-size="11.5" fill="\${p.textMuted}">\${escapeXml(meta)}</text></svg>\`;
}

function renderStatsBarSvg({ repos, events, stars, followers, contributions, bestStreak }) {
  const p = CONFIG.palette;
  const cols = typeof contributions === 'number'
    ? [{ value: contributions.toLocaleString(), label: 'CONTRIBUTIONS (1Y)', x: 34 }, { value: repos.toLocaleString(), label: 'ORIGINAL REPOS', x: 238 }, { value: stars.toLocaleString(), label: 'TOTAL STARS', x: 442 }, { value: \`\${bestStreak ?? 0}D\`, label: 'BEST STREAK', x: 646 }]
    : [{ value: repos.toLocaleString(), label: 'REPOSITORIES', x: 34 }, { value: events.toLocaleString(), label: 'PUBLIC EVENTS', x: 238 }, { value: stars.toLocaleString(), label: 'STARS', x: 442 }, { value: followers.toLocaleString(), label: 'FOLLOWERS', x: 646 }];
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="88" viewBox="0 0 840 88" role="img" aria-label="GitHub profile statistics"><rect x="0.5" y="0.5" width="839" height="87" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/>\${cols.map((c) => \`<text x="\${c.x}" y="42" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(c.value)}</text><text x="\${c.x}" y="64" font-family="ui-monospace, monospace" font-size="11" letter-spacing="1.1" fill="\${p.textMuted}">\${c.label}</text>\`).join('')}</svg>\`;
}

function renderTechStackCardSvg({ username, languages }) {
  const p = CONFIG.palette, langs = languages.slice(0, 12), barW = 784, barX = 28, barY = 46;
  let cx = barX;
  const totalPct = langs.reduce((s, l) => s + Math.max(0.5, l.percentage), 0) || 100;
  const segs = langs.map((l, idx) => { const w = idx === langs.length - 1 ? Math.max(4, barX + barW - cx) : Math.max(6, Math.round((Math.max(0.5, l.percentage) / totalPct) * barW)); const s = \`<rect x="\${cx}" y="\${barY}" width="\${w}" height="8" fill="#\${getColorHex(l.name)}"/>\`; cx += w; return s; }).join('');
  const legend = langs.map((l, idx) => { const lx = 28 + (idx % 3) * 262, ly = 62 + Math.floor(idx / 3) * 24; return \`\${renderTechIconSvg(l.name, lx, ly, 14)}<text x="\${lx + 20}" y="\${ly + 11}" font-family="ui-monospace, monospace" font-size="11.5" fill="\${p.textSecondary}">\${escapeXml(truncateText(l.name, 16))} \${l.percentage}%</text>\`; }).join('');
  const legendRows = Math.ceil(langs.length / 3);
  const legendY = legendRows > 0 ? 56 + legendRows * 24 : 58;
  const uniqueChips = Array.from(new Set([...langs.map((l) => l.name), ...CONFIG.stackItems])).filter(Boolean).slice(0, 20);
  const chipEls = []; let chipX = 28, chipY = legendY + 12, rows = 1;
  for (const labelRaw of uniqueChips) {
    const label = truncateText(labelRaw, 16), cw = Math.max(70, Math.round(label.length * 6.9 + 37));
    if (chipX + cw > 812) { if (rows >= 4) break; chipX = 28; chipY += 32; rows += 1; }
    chipEls.push(\`<rect x="\${chipX}" y="\${chipY}" width="\${cw}" height="26" rx="6" fill="#0b0f17" stroke="\${p.cardBorder}"/>\${renderTechIconSvg(labelRaw, chipX + 8, chipY + 6, 14)}<text x="\${chipX + 27}" y="\${chipY + 17}" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="\${p.textPrimary}">\${escapeXml(label)}</text>\`);
    chipX += cw + 8;
  }
  const bottomY = chipEls.length > 0 ? chipY + 26 : legendY + 8, totalH = bottomY + 24;
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="\${totalH}" viewBox="0 0 840 \${totalH}" role="img" aria-label="Tech stack for \${escapeXml(username)}"><defs><clipPath id="lb"><rect x="\${barX}" y="\${barY}" width="\${barW}" height="8" rx="4"/></clipPath></defs><rect x="0.5" y="0.5" width="839" height="\${totalH - 1}" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="28" y="30" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">&gt; TECH STACK</text><text x="812" y="30" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">\${langs.length} LANGUAGES · \${uniqueChips.length} VERIFIED</text><rect x="\${barX}" y="\${barY}" width="\${barW}" height="8" rx="4" fill="#1a212c"/><g clip-path="url(#lb)">\${segs}</g>\${legend}\${chipEls.join('')}</svg>\`;
}

function renderProjectCardSvg({ name, summary, stars, language }) {
  const p = CONFIG.palette, safeName = escapeXml(truncateText(name || 'repository', 26)), descLines = wrapTextLines(summary || 'Public GitHub repository.', 40, 2);
  const langDisp = truncateText(language || 'Code', 12), lx = Math.max(242, Math.round(390 - langDisp.length * 6.8 - 20));
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="408" height="124" viewBox="0 0 408 124" role="img" aria-label="Project \${safeName}"><rect x="0.5" y="0.5" width="407" height="123" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/>\${renderSymmetricPixelSprite(name || 'repo', 18, 28, 64)}<text x="98" y="34" font-family="sans-serif" font-size="14.5" font-weight="700" fill="\${p.textPrimary}">\${safeName}</text>\${descLines.map((l, idx) => \`<text x="98" y="\${54 + idx * 17}" font-family="sans-serif" font-size="12" fill="\${p.textSecondary}">\${escapeXml(l)}</text>\`).join('')}<text x="98" y="106" font-family="ui-monospace, monospace" font-size="12" font-weight="600" fill="\${p.accent}">★ \${stars.toLocaleString()}</text>\${renderTechIconSvg(language || 'Code', lx, 94, 14)}<text x="390" y="105" text-anchor="end" font-family="sans-serif" font-size="11.5" fill="\${p.textMuted}">\${escapeXml(langDisp)}</text></svg>\`;
}

function renderActivityCardSvg({ username, events, repos, stars, totalContributions, currentStreak, bestStreak, pullRequests, contributionWeeks }) {
  const p = CONFIG.palette, greens = p.heatmapLevels, weeks = Array.isArray(contributionWeeks) && contributionWeeks.length > 0 ? contributionWeeks.slice(-17) : null;
  const cells = [];
  for (let col = 0; col < (weeks ? weeks.length : 17); col++) {
    const w = weeks ? weeks[col] || [] : [];
    for (let row = 0; row < 7; row++) cells.push(\`<rect x="\${28 + col * 19}" y="\${44 + row * 15}" width="12" height="12" rx="2.5" fill="\${greens[weeks ? Math.min(4, Math.max(0, w[row] ?? 0)) : 0]}"/>\`);
  }
  const hasCal = typeof totalContributions === 'number';
  const c1L = hasCal ? 'CURRENT STREAK' : 'RECENT EVENTS', c1V = hasCal ? \`\${currentStreak ?? 0} days\` : events.toLocaleString();
  const c2L = hasCal ? 'BEST STREAK' : 'ORIGINAL REPOS', c2V = hasCal ? \`\${bestStreak ?? 0} days\` : repos.toLocaleString();
  const c3L = hasCal ? 'THIS YEAR' : 'TOTAL STARS', c3V = hasCal ? \`\${totalContributions.toLocaleString()} contribs\` : stars.toLocaleString();
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="168" viewBox="0 0 840 168" role="img" aria-label="Activity summary for \${escapeXml(username)}"><rect x="0.5" y="0.5" width="839" height="167" rx="12" fill="\${p.cardBg}" stroke="\${p.cardBorder}"/><text x="28" y="29" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="\${p.accent}">&gt; ACTIVITY</text><text x="348" y="29" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="\${p.textMuted}">\${hasCal ? 'LAST 17 WEEKS · LIVE' : 'RECENT SNAPSHOT'}</text>\${cells.join('')}<line x1="376" y1="24" x2="376" y2="144" stroke="\${p.cardBorder}"/><text x="404" y="48" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">\${c1L}</text><text x="404" y="70" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(c1V)}</text><text x="404" y="106" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">\${c3L}</text><text x="404" y="128" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(c3V)}</text><text x="614" y="48" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">\${c2L}</text><text x="614" y="70" font-family="sans-serif" font-size="18" font-weight="700" fill="\${p.textPrimary}">\${escapeXml(c2V)}</text><text x="614" y="106" font-family="ui-monospace, monospace" font-size="10.5" fill="\${p.textMuted}">RECENT FEED</text><text x="614" y="128" font-family="sans-serif" font-size="16" font-weight="700" fill="\${p.textPrimary}">\${events.toLocaleString()} events · \${pullRequests ?? 0} PRs</text></svg>\`;
}

function updateReadmeForSvgBundle(markdown, data) {
  let next = markdown;
  const baseAv = data.user.avatar_url || \`https://avatars.githubusercontent.com/\${encodeURIComponent(data.user.login)}\`;
  const avSrc = \`\${baseAv}\${baseAv.includes('?') ? '&' : '?'}s=200\`;
  const aboutBlock = ['<table>', '  <tr>', '    <td width="80%" valign="middle">', \`      <a href="\${escapeHtmlAttr(data.user.html_url)}"><img src="./\${CONFIG.assetDir}/about.svg" alt="About \${escapeHtmlAttr(data.displayName)}" /></a>\`, '    </td>', '    <td width="20%" align="center" valign="middle">', \`      <a href="\${escapeHtmlAttr(data.user.html_url)}"><img src="\${escapeHtmlAttr(avSrc)}" width="112" height="112" alt="\${escapeHtmlAttr(data.displayName)} GitHub avatar" /></a>\`, '    </td>', '  </tr>', '</table>'].join('\\n');
  const aboutRx = /<table>[\\s\\S]*?(?:pixel-studio|studio-assets)\\/about\\.svg[\\s\\S]*?<\\/table>|<a\\b[^>]*>\\s*<img\\s+src="\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg"[^>]*>\\s*<\\/a>|<p>\\s*<img src="\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg"[\\s\\S]*?<\\/p>|!\\[About [^\\]]*\\]\\(\\.\\/(?:pixel-studio|studio-assets)\\/about\\.svg\\)/i;
  if (aboutRx.test(next)) next = next.replace(aboutRx, aboutBlock);
  if (data.topProjects.length > 0) {
    const cards = data.topProjects.map((p, idx) => \`<a href="\${escapeHtmlAttr(p.html_url)}"><img src="./\${CONFIG.assetDir}/project-\${idx + 1}.svg" width="48.5%" alt="\${escapeHtmlAttr(p.name)}" /></a>\`);
    const rows = ['## > PROJECTS', ''];
    for (let i = 0; i < cards.length; i += 2) rows.push(\`<p>\\n  \${cards.slice(i, i + 2).join('\\n  ')}\\n</p>\`);
    const projectsRegex = /## > PROJECTS[\\s\\S]*?(?=\\n!\\[GitHub activity|\\n## > FOCUS|\\nOrganizations:|$)/;
    if (projectsRegex.test(next)) next = next.replace(projectsRegex, rows.join('\\n\\n'));
  }
  return next;
}

function writeUpdatedAssets(liveData) {
  fs.mkdirSync(CONFIG.assetDir, { recursive: true });
  ${
    isPixelRoom
      ? `fs.writeFileSync(path.join(CONFIG.assetDir, 'room.svg'), renderPixelRoomSvg({ displayName: liveData.displayName, commits: liveData.commits, languages: liveData.languages.map((l) => l.name), weather: liveData.weather || 'clear-night' }));`
      : `fs.writeFileSync(path.join(CONFIG.assetDir, 'hero.svg'), renderVisualHeroSvg({ displayName: liveData.displayName, username: liveData.user.login, bio: liveData.user.bio || '', location: liveData.user.location || '', repos: liveData.originalReposCount, stars: liveData.totalStars, followers: liveData.user.followers || 0, totalContributions: liveData.calendar?.totalContributionsLastYear, currentStreak: liveData.calendar?.currentStreakDays, bestStreak: liveData.calendar?.bestStreakDays, languages: liveData.languages, commits: liveData.commits }));`
  }
  fs.writeFileSync(path.join(CONFIG.assetDir, 'about.svg'), renderAboutCardSvg({ name: liveData.displayName, bio: liveData.user.bio || '', location: liveData.user.location || '', followers: liveData.user.followers || 0, repos: liveData.originalReposCount, stars: liveData.totalStars }));
  if (CONFIG.showStats) {
    fs.writeFileSync(path.join(CONFIG.assetDir, 'stats.svg'), renderStatsBarSvg({ repos: liveData.originalReposCount, events: liveData.eventsCount, stars: liveData.totalStars, followers: liveData.user.followers || 0, contributions: liveData.calendar?.totalContributionsLastYear, bestStreak: liveData.calendar?.bestStreakDays }));
    fs.writeFileSync(path.join(CONFIG.assetDir, 'activity.svg'), renderActivityCardSvg({ username: liveData.user.login, events: liveData.eventsCount, repos: liveData.originalReposCount, stars: liveData.totalStars, totalContributions: liveData.calendar?.totalContributionsLastYear, currentStreak: liveData.calendar?.currentStreakDays, bestStreak: liveData.calendar?.bestStreakDays, pullRequests: liveData.pullRequests, contributionWeeks: liveData.calendar?.contributionWeeks }));
  }
  if (CONFIG.showStack && liveData.languages.length > 0) {
    fs.writeFileSync(path.join(CONFIG.assetDir, 'stack.svg'), renderTechStackCardSvg({ username: liveData.user.login, languages: liveData.languages }));
  }
  liveData.topProjects.forEach((proj, idx) => fs.writeFileSync(path.join(CONFIG.assetDir, \`project-\${idx + 1}.svg\`), renderProjectCardSvg(proj)));
  if (fs.existsSync('README.md')) {
    const cur = fs.readFileSync('README.md', 'utf8');
    const next = updateReadmeForSvgBundle(cur, liveData);
    if (next !== cur) fs.writeFileSync('README.md', next);
  }
}`;
}

function renderMarkdownOnlyCode(): string {
  return `
function updateReadmeForMarkdown(markdown, data) {
  let next = markdown;
  const cal = data.calendar;
  if (/### > ABOUT/.test(next)) {
    const bio = String(data.user.bio || 'Software developer building public repositories on GitHub.').trim().replace(/\\s+/g, ' ');
    const baseAv = data.user.avatar_url || \`https://avatars.githubusercontent.com/\${encodeURIComponent(data.user.login)}\`;
    const avatarSrc = \`\${baseAv}\${baseAv.includes('?') ? '&' : '?'}s=160\`;
    const aboutMeta = [data.user.location || '', \`\${data.user.followers.toLocaleString()} followers\`, \`\${data.originalReposCount.toLocaleString()} repositories\`, \`★ \${data.totalStars.toLocaleString()} stars\`].filter(Boolean).join(' · ');
    const aboutTable = ['### > ABOUT', '', '<table>', '  <tr>', '    <td valign="top">', \`      <a href="\${escapeHtmlAttr(data.user.html_url)}"><img src="\${escapeHtmlAttr(avatarSrc)}" align="right" width="96" height="96" alt="\${escapeHtmlAttr(data.displayName)}" /></a>\`, \`      <strong>\${escapeHtmlText(data.displayName)}</strong><br /><br />\`, \`      <sub>\${escapeHtmlText(bio)}</sub><br /><br />\`, \`      <code>\${escapeHtmlText(aboutMeta)}</code>\`, '    </td>', '  </tr>', '</table>'].join('\\n');
    next = next.replace(/### > ABOUT[\\s\\S]*?<\\/table>/, aboutTable);
  }
  const firstVal = typeof cal?.totalContributionsLastYear === 'number' ? cal.totalContributionsLastYear.toLocaleString() : data.eventsCount.toLocaleString();
  const firstLabel = typeof cal?.totalContributionsLastYear === 'number' ? 'CONTRIBUTIONS (1Y)' : 'PUBLIC EVENTS';
  const fourthVal = typeof cal?.bestStreakDays === 'number' ? \`\${cal.bestStreakDays}D\` : data.user.followers.toLocaleString();
  const fourthLabel = typeof cal?.bestStreakDays === 'number' ? 'BEST STREAK' : 'FOLLOWERS';
  const statsTable = ['<table>', '  <tr>', \`    <td width="25%" align="center"><strong>\${firstVal}</strong><br /><sub>\${firstLabel}</sub></td>\`, \`    <td width="25%" align="center"><strong>\${data.originalReposCount.toLocaleString()}</strong><br /><sub>REPOSITORIES</sub></td>\`, \`    <td width="25%" align="center"><strong>\${data.totalStars.toLocaleString()}</strong><br /><sub>TOTAL STARS</sub></td>\`, \`    <td width="25%" align="center"><strong>\${fourthVal}</strong><br /><sub>\${fourthLabel}</sub></td>\`, '  </tr>', '</table>'].join('\\n');
  if (/<table>\\s*<tr>\\s*<td width="25%"/.test(next)) next = next.replace(/<table>\\s*<tr>\\s*<td width="25%"[\\s\\S]*?<\\/table>/, statsTable);
  if (data.topProjects.length > 0 && /### > PROJECTS/.test(next)) {
    const rows = [];
    for (let i = 0; i < data.topProjects.length; i += 2) {
      const cells = data.topProjects.slice(i, i + 2).map((p) => \`    <td width="50%" valign="top"><a href="\${escapeHtmlAttr(p.html_url)}"><strong>\${escapeHtmlText(p.name)}</strong></a><br /><sub>\${escapeHtmlText(p.summary)}</sub><br /><br /><code>★ \${p.stars}</code> · <code>\${escapeHtmlText(p.language)}</code></td>\`);
      if (cells.length === 1) cells.push('    <td width="50%"></td>');
      rows.push(\`  <tr>\\n\${cells.join('\\n')}\\n  </tr>\`);
    }
    next = next.replace(/### > PROJECTS[\\s\\S]*?<\\/table>/, ['### > PROJECTS', '', '<table>', ...rows, '</table>'].join('\\n'));
  }
  if (next.includes('### > ACTIVITY') && cal?.contributionWeeks?.length) {
    const weeks = cal.contributionWeeks.slice(-17);
    const grid = Array.from({ length: 7 }, (_, r) => Array.from({ length: 17 }, (_, c) => (weeks[c]?.[r] ?? 0) >= 3 ? '🟩' : (weeks[c]?.[r] ?? 0) >= 1 ? '🟨' : '⬛').join(''));
    const tbl = ['### > ACTIVITY', '', '<table>', '  <tr>', '    <td valign="middle">', \`      \${grid.join('<br />\\n      ')}\`, '    </td>', '    <td valign="top">', \`      <sub>CURRENT STREAK</sub><br /><strong>\${cal.currentStreakDays ?? 0} days</strong><br /><br />\`, \`      <sub>BEST STREAK</sub><br /><strong>\${cal.bestStreakDays ?? 0} days</strong><br /><br />\`, \`      <sub>THIS YEAR</sub><br /><strong>\${cal.totalContributionsLastYear.toLocaleString()}</strong>\`, '    </td>', '  </tr>', '</table>'].join('\\n');
    next = next.replace(/### > ACTIVITY[\\s\\S]*?<\\/table>/, tbl);
  }
  if (data.commits.length > 0 && /\\*\\*Latest Public Commits\\*\\*/.test(next)) {
    next = next.replace(/\\*\\*Latest Public Commits\\*\\*[\\s\\S]*?(?=\\n### > FOCUS|\\nOrganizations:|$)/, ['**Latest Public Commits**', '', ...data.commits.slice(0, 3).map((l) => \`- \${l}\`)].join('\\n'));
  }
  return next;
}

function writeUpdatedAssets(liveData) {
  if (fs.existsSync('README.md')) {
    const cur = fs.readFileSync('README.md', 'utf8');
    const next = updateReadmeForMarkdown(cur, liveData);
    if (next !== cur) fs.writeFileSync('README.md', next);
  }
}`;
}

export function buildAutoUpdateScriptMjs(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  const { profile, aiOutput, customization } = params;
  const isVisual = isVisualShowcaseTemplate(customization.templateId);
  const themeId: VisualShowcaseTemplateId = isVisualShowcaseTemplate(customization.templateId)
    ? customization.templateId
    : 'pixel-studio';
  const assetDir = getVisualAssetDir(themeId);
  const spec = getVisualThemeSpec(themeId);
  const palette = THEME_CARD_PALETTES[themeId];
  const deliveryMode = !isVisual
    ? 'markdown'
    : customization.pixelDeliveryMode === 'inline-code'
    ? 'inline-code'
    : 'svg-bundle';

  const knownProjectSummaries: Record<string, string> = {};
  for (const p of aiOutput.featured_project_descriptions) {
    knownProjectSummaries[p.name.toLowerCase()] = p.summary;
  }

  const stackItems = Array.from(
    new Set([
      ...profile.technologies.map((t) => t.name),
      ...aiOutput.technical_skills_section.frameworks_and_libraries,
      ...aiOutput.technical_skills_section.tools_and_platforms,
    ])
  )
    .filter(Boolean)
    .slice(0, 20);

  const config = {
    username: profile.profile.login,
    themeId,
    assetDir,
    deliveryMode,
    showStats: customization.showStats,
    showStack: customization.showTechStickers || customization.showLanguages,
    maxFeaturedProjects: customization.maxFeaturedProjects,
    pinnedProjects: (customization.selectedProjectNames ?? []).slice(0, 6),
    palette,
    knownProjectSummaries,
    stackItems,
    techColors: buildTechColorTable(profile, aiOutput),
  };

  const iconShapes =
    deliveryMode === 'svg-bundle' ? buildSelectedIconShapesTable(profile, aiOutput) : {};

  const modeSpecificBlock =
    deliveryMode === 'svg-bundle'
      ? renderSvgBundleOnlyCode({ isPixelRoom: spec.engine === 'pixel-room', iconShapes })
      : renderMarkdownOnlyCode();

  return `// Auto-generated by GitFolio README Studio (<20KB compact GraphQL + SVG regenerator)
import fs from 'node:fs';
import path from 'node:path';
const CONFIG = ${JSON.stringify(config)};
${SHARED_GRAPHQL_AND_HELPERS_JS}
${modeSpecificBlock}
async function run() {
  if (!USERNAME) throw new Error('Missing GITHUB_USER');
  const liveData = (await fetchGraphqlSnapshot(USERNAME).catch(() => null)) || (await fetchRestFallbackSnapshot(USERNAME));
  if (typeof resolveWeather === 'function') liveData.weather = await resolveWeather(liveData.user.location);
  if (DRY_RUN) {
    console.log('Dry run summary:', JSON.stringify({ displayName: liveData.displayName, followers: liveData.user.followers, originalReposCount: liveData.originalReposCount, totalStars: liveData.totalStars }));
    return;
  }
  writeUpdatedAssets(liveData);
  console.log('GitFolio README & SVG assets updated cleanly.');
}
run().catch((err) => { console.error(err); process.exit(1); });
`;
}

export function buildGitHubAutoUpdateFiles(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): AutoUpdateBundleFile[] {
  if (params.customization.autoUpdateMethod === 'svg-script') {
    return [
      {
        path: '.github/workflows/update-readme.yml',
        content: buildAutoUpdateWorkflowYaml({
          username: params.profile.profile.login,
          templateId: params.customization.templateId,
        }),
      },
      {
        path: '.github/scripts/update-readme.mjs',
        content: buildAutoUpdateScriptMjs(params),
      },
    ];
  }

  return [
    {
      path: '.github/workflows/update-readme.yml',
      content: buildSingleFileGraphqlWorkflowYaml(params),
    },
  ];
}
