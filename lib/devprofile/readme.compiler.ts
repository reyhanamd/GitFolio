import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from './schemas';
import {
  buildVisualAboutRowHtml,
  getVisualAssetDir,
  resolveSelectedProjectItems,
} from './pixel-studio.assets';
import { getVisualThemeSpec } from './visual-themes.catalog';
import { THEME_PASTE_CONFIGS } from './visual-themes.svg';

function escapeMdTableCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n+/g, ' ').trim();
}

function isDecorative(customization: ReadmeCustomization): boolean {
  return (
    customization.templateId === 'genz-creative' ||
    customization.templateId === 'creative-developer' ||
    customization.decorationStyle === 'genz'
  );
}

function getSectionHeading(
  key: 'about' | 'focus' | 'skills' | 'projects' | 'stats' | 'orgs' | 'links',
  customization: ReadmeCustomization
): string {
  if (customization.templateId === 'terminal-inspired') {
    const termMap = {
      about: '## $ cat about.md',
      focus: '## $ git log --focus',
      skills: '## $ tech-stack --verified',
      projects: '## ./featured-projects',
      stats: '## $ gh-metrics --public',
      orgs: '## $ gh orgs --public',
      links: '## $ whois --links',
    };
    return termMap[key];
  }

  if (isDecorative(customization) && customization.decorationStyle !== 'minimal') {
    const creativeMap = {
      about: '## ✦ About Me',
      focus: '## ⚡ Current Focus & Craft',
      skills: '## 🛠️ Languages & Tech Stickers',
      projects: '## 🚀 Featured Builds',
      stats: '## 📊 Verified GitHub Snapshot',
      orgs: '## 🌐 Public Organizations',
      links: '## 🤝 Connect',
    };
    return creativeMap[key];
  }

  const standardMap = {
    about: '## About',
    focus: '## Focus & Technical Interests',
    skills: '## Technical Stack',
    projects: '## Featured Projects',
    stats: '## GitHub Activity & Language Distribution',
    orgs: '## Public Organizations',
    links: '## Connect',
  };
  return standardMap[key];
}

function renderProjectsSection(
  output: AiReadmeOutput,
  profile: DeveloperProfile,
  customization: ReadmeCustomization
): string {
  const projects = resolveSelectedProjectItems({
    profile,
    aiOutput: output,
    customization,
  });
  if (projects.length === 0) return '';

  const heading = getSectionHeading('projects', customization);

  if (
    customization.templateId === 'data-driven' ||
    customization.templateId === 'open-source-developer'
  ) {
    const lines = [
      heading,
      '',
      '| Repository | Category | Stack | Stars | Status |',
      '| --- | --- | --- | ---: | --- |',
    ];
    for (const p of projects) {
      const stack = p.tech_highlights.slice(0, 3).join(', ') || p.language || '—';
      const stars = String(p.stars);
      const status = p.archived
        ? 'Archived'
        : p.fork
        ? 'Fork'
        : p.license
        ? p.license
        : 'Active';
      lines.push(
        `| [${escapeMdTableCell(p.name)}](${p.html_url}) | ${escapeMdTableCell(p.category || 'Project')} | ${escapeMdTableCell(stack)} | ${stars} | ${escapeMdTableCell(status)} |`
      );
    }
    lines.push('');
    for (const p of projects) {
      lines.push(`- **[${p.name}](${p.html_url})** — ${p.summary}`);
    }
    return lines.join('\n');
  }

  const lines = [heading, ''];
  for (const p of projects) {
    const metaBits: string[] = [];
    if (p.language && p.language !== 'Code') metaBits.push(p.language);
    if (p.stars > 0) metaBits.push(`${p.stars} stars`);
    if (p.fork) metaBits.push('Fork');
    if (p.archived) metaBits.push('Archived');

    const suffix = metaBits.length > 0 ? ` *(${metaBits.join(' · ')})*` : '';
    const stackLine =
      p.tech_highlights.length > 0 ? `  \n  Stack: \`${p.tech_highlights.join('` · `')}\`` : '';
    const bulletPrefix = customization.templateId === 'genz-creative' ? '▸' : '-';
    lines.push(`${bulletPrefix} **[${p.name}](${p.html_url})**${suffix} — ${p.summary}${stackLine}`);
  }
  return lines.join('\n');
}

function renderSkillsSection(output: AiReadmeOutput, customization: ReadmeCustomization): string {
  const s = output.technical_skills_section;
  const hasAny =
    s.primary_languages.length > 0 ||
    s.secondary_languages.length > 0 ||
    s.frameworks_and_libraries.length > 0 ||
    s.tools_and_platforms.length > 0;
  if (!hasAny) return '';

  const heading = getSectionHeading('skills', customization);

  const uniqueStackNames = Array.from(
    new Set([
      ...s.primary_languages,
      ...s.secondary_languages,
      ...s.frameworks_and_libraries,
      ...s.tools_and_platforms,
    ])
  ).filter(Boolean);
  const stickerStrip =
    customization.showTechStickers && uniqueStackNames.length > 0
      ? uniqueStackNames.map((name) => `\`${name}\``).join(' ')
      : '';

  if (customization.templateId === 'minimal-professional') {
    const lines = [heading, ''];
    if (stickerStrip) {
      lines.push(stickerStrip);
      lines.push('');
    }
    if (s.primary_languages.length > 0) {
      lines.push(`- **Primary Languages:** ${s.primary_languages.join(', ')}`);
    }
    if (s.secondary_languages.length > 0) {
      lines.push(`- **Additional Languages:** ${s.secondary_languages.join(', ')}`);
    }
    if (s.frameworks_and_libraries.length > 0) {
      lines.push(`- **Frameworks & Libraries:** ${s.frameworks_and_libraries.join(', ')}`);
    }
    if (s.tools_and_platforms.length > 0) {
      lines.push(`- **Tools & Platforms:** ${s.tools_and_platforms.join(', ')}`);
    }
    return lines.join('\n');
  }

  const lines = [heading, ''];
  if (stickerStrip) {
    lines.push(stickerStrip);
    lines.push('');
  }
  if (s.primary_languages.length > 0) {
    lines.push(`**Primary Languages:** \`${s.primary_languages.join('` `')}\``);
    lines.push('');
  }
  if (s.secondary_languages.length > 0) {
    lines.push(`**Secondary Languages:** \`${s.secondary_languages.join('` `')}\``);
    lines.push('');
  }
  if (s.frameworks_and_libraries.length > 0) {
    lines.push(`**Frameworks & Libraries:** \`${s.frameworks_and_libraries.join('` `')}\``);
    lines.push('');
  }
  if (s.tools_and_platforms.length > 0) {
    lines.push(`**Tools & Platforms:** \`${s.tools_and_platforms.join('` `')}\``);
    lines.push('');
  }
  if (s.summary_note) {
    lines.push(`_${s.summary_note}_`);
  }
  return lines.join('\n').trim();
}

function renderStatisticsSection(profile: DeveloperProfile, customization: ReadmeCustomization): string {
  if (!customization.showStats && !customization.showLanguages) return '';

  const heading = getSectionHeading('stats', customization);
  const lines = [heading, ''];
  const act = profile.activity_summary;

  if (customization.showStats) {
    if (customization.showStatStickers && customization.decorationStyle !== 'minimal') {
      const statChips = [
        typeof act.total_contributions_last_year === 'number'
          ? `\`Contributions (1Y): ${act.total_contributions_last_year.toLocaleString()}\``
          : `\`Public Events: ${act.recent_public_events_count}\``,
        `\`Repos: ${profile.statistics.original_repos_count}\``,
        `\`Stars: ${profile.statistics.total_stars}\``,
        typeof act.best_streak_days === 'number'
          ? `\`Best Streak: ${act.best_streak_days}d\``
          : `\`Followers: ${profile.profile.followers}\``,
      ];
      if (profile.statistics.primary_language) {
        statChips.push(`\`Top: ${profile.statistics.primary_language}\``);
      }
      lines.push(statChips.join(' · '));
      lines.push('');
    }

    lines.push('| Metric | Verified Public Value |');
    lines.push('| --- | ---: |');
    if (typeof act.total_contributions_last_year === 'number') {
      lines.push(
        `| Contributions (Last 12 Months) | ${act.total_contributions_last_year.toLocaleString()} |`
      );
    }
    if (typeof act.current_streak_days === 'number') {
      lines.push(`| Current Contribution Streak | ${act.current_streak_days} days |`);
    }
    if (typeof act.best_streak_days === 'number') {
      lines.push(`| Best Contribution Streak | ${act.best_streak_days} days |`);
    }
    lines.push(`| Accessible Public Repositories | ${profile.statistics.total_accessible_repos} |`);
    lines.push(`| Original Repositories | ${profile.statistics.original_repos_count} |`);
    lines.push(`| Total Stars Received | ${profile.statistics.total_stars} |`);
    lines.push(`| Followers | ${profile.profile.followers} |`);
    if (typeof act.pull_requests_count === 'number' && act.pull_requests_count > 0) {
      lines.push(`| Recent Public Pull Requests | ${act.pull_requests_count} |`);
    }
    lines.push('');

    if (act.recent_commits && act.recent_commits.length > 0) {
      lines.push('**Latest Public Commits**');
      lines.push('');
      for (const commit of act.recent_commits.slice(0, 5)) {
        const repoShort = commit.repo.includes('/')
          ? commit.repo.split('/').slice(1).join('/')
          : commit.repo;
        lines.push(`- \`${repoShort}\`: ${commit.message}`);
      }
      lines.push('');
    }
  }

  if (customization.showLanguages && profile.languages.length > 0) {
    lines.push('**Language Byte Breakdown**');
    lines.push('');
    for (const lang of profile.languages.slice(0, 8)) {
      const filledBlocks = Math.max(1, Math.round(lang.percentage / 10));
      const bar =
        customization.templateId === 'genz-creative' || customization.decorationStyle === 'genz'
          ? ` \`${'█'.repeat(filledBlocks)}${'░'.repeat(10 - filledBlocks)}\``
          : '';
      lines.push(
        `- **${lang.name}**:${bar} ${lang.percentage}% (${lang.repo_count} ${
          lang.repo_count === 1 ? 'repo' : 'repos'
        })`
      );
    }
    lines.push('');
    lines.push(`> ${profile.statistics.language_distribution_scope_note}`);
  }

  return lines.join('\n').trim();
}

function renderOrganizationsSection(
  profile: DeveloperProfile,
  customization: ReadmeCustomization
): string {
  if (!customization.showOrganizations || profile.organizations.length === 0) return '';
  const heading = getSectionHeading('orgs', customization);
  const lines = [heading, ''];
  for (const org of profile.organizations) {
    lines.push(
      `- **[@${org.login}](${org.html_url})**${org.description ? ` — ${org.description}` : ''}`
    );
  }
  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function fitText(text: string, width: number): string {
  const clean = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= width) return clean.padEnd(width, ' ');
  if (width <= 3) return clean.slice(0, width);
  return `${clean.slice(0, width - 3)}...`;
}

function centerText(text: string, width: number): string {
  const clean = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  const clipped = clean.length > width ? clean.slice(0, width) : clean;
  const left = Math.floor((width - clipped.length) / 2);
  const right = width - clipped.length - left;
  return `${' '.repeat(left)}${clipped}${' '.repeat(right)}`;
}

function buildPureCodeActivityGrid(profile: DeveloperProfile): string {
  const weeks = profile.activity_summary.contribution_weeks;
  if (weeks && weeks.length > 0) {
    const sliceWeeks = weeks.slice(-17);
    const rows: string[] = [];
    for (let day = 0; day < 7; day++) {
      let line = '';
      for (const week of sliceWeeks) {
        const lvl = week[day] ?? 0;
        if (lvl >= 3) line += '🟨';
        else if (lvl >= 1) line += '🟩';
        else line += '⬛';
      }
      rows.push(line);
    }
    return rows.join('<br />\n      ');
  }

  const username = profile.profile.login;
  const events = profile.activity_summary.recent_public_events_count;
  const repos = profile.statistics.original_repos_count;
  const stars = profile.statistics.total_stars;
  const seed = hashSeed(`${username}:${events}:${repos}:${stars}`);
  const rows: string[] = [];
  const activeThreshold = events > 10 ? 2 : events > 0 ? 4 : 7;
  for (let r = 0; r < 7; r++) {
    let line = '';
    for (let c = 0; c < 14; c++) {
      const v = hashSeed(`${seed}:${r}:${c}`) % 10;
      if (v >= 8 && events > 0) line += '🟨';
      else if (v >= activeThreshold) line += '🟩';
      else line += '⬛';
    }
    rows.push(line);
  }
  return rows.join('<br />\n      ');
}

function renderPureCodeHeroBlock(params: {
  theme: VisualShowcaseTemplateId;
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
}): string {
  const { theme, profile, aiOutput } = params;
  const user = profile.profile;
  const displayName = user.name || user.login;
  const topLangs = profile.languages.slice(0, 4).map((l) => l.name);
  const act = profile.activity_summary;
  const yearlyContributions = act.total_contributions_last_year;
  const contribMetricLabel =
    typeof yearlyContributions === 'number'
      ? `${yearlyContributions} contribs`
      : `${act.recent_public_events_count} events`;
  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.slice(0, 3).map((c) => {
          const shortRepo = c.repo.includes('/') ? c.repo.split('/').slice(1).join('/') : c.repo;
          return `${shortRepo}: ${c.message}`;
        })
      : profile.featured_projects
          .slice(0, 3)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const c0 = fitText(`> ${commitLines[0] || 'shipping verified builds'}`, 27);
  const c1 = fitText(`> ${commitLines[1] || 'clean commits on github'}`, 27);
  const c2 = fitText(`> ${commitLines[2] || 'open source workspace'}`, 27);

  const engine = getVisualThemeSpec(theme).engine;

  if (engine === 'pixel-room') {
    const plaque = centerText(displayName.toUpperCase(), 19);
    const shelf1 = fitText(
      topLangs.slice(0, 2).map((l) => `[${l}]`).join(' ') || '[Code]',
      18
    );
    const shelf2 = fitText(
      topLangs.slice(2, 4).map((l) => `[${l}]`).join(' ') || '[Git]',
      18
    );
    return [
      '```text',
      '+--------------------------------------------------------------------+',
      `|  *  .       [ ${plaque} ]                        (/)   |`,
      '| . +---+  +-----------------------------+   +--------------------+  |',
      `|   | * |  | ${c0} |   | ${shelf1} |  |`,
      `|   |  .|  | ${c1} |   | ${shelf2} |  |`,
      `|   +---+  | ${c2} |   +--------------------+  |`,
      '|          | $ git log --oneline         |                           |',
      '|   \\|/    +-----------------------------+         =^._.^=  z        |',
      '|  [___]      ||                     ||           (_____)            |',
      '+====================================================================+',
      '```',
    ].join('\n');
  }

  if (engine === 'anime-battle' || engine === 'cartoon-scene' || engine === 'marvel-scene') {
    const spec = getVisualThemeSpec(theme);
    const bannerTitle = fitText(`${spec.name.toUpperCase()} :: @${user.login.toUpperCase()}`, 66);
    const sub = fitText(spec.environment.heroSubtitle, 66);
    const stackLine = fitText(`STACK: ${topLangs.join(' · ') || 'Open Source'}`, 66);
    const kpiLine = fitText(
      `${contribMetricLabel.toUpperCase()} · REPOS: ${profile.statistics.original_repos_count} · STARS: ★ ${profile.statistics.total_stars}`,
      66
    );
    return [
      '```text',
      '+====================================================================+',
      `| ${bannerTitle} |`,
      `| ${sub} |`,
      '|--------------------------------------------------------------------|',
      `| ${stackLine} |`,
      `| ${kpiLine} |`,
      '+====================================================================+',
      '```',
    ].join('\n');
  }

  if (theme === 'wow-ascii') {
    const header = centerText(`WOW PROFILE :: @${user.login.toUpperCase()}`, 64);
    const nameLine = fitText(displayName.toUpperCase(), 32);
    const stackLine = fitText(topLangs.join(' / ') || 'Software Engineering', 32);
    const kpiLine = fitText(
      typeof yearlyContributions === 'number'
        ? `CONTRIBS:${yearlyContributions}  REPOS:${profile.statistics.original_repos_count}  STARS:${profile.statistics.total_stars}`
        : `REPOS:${profile.statistics.original_repos_count}  STARS:${profile.statistics.total_stars}  EVENTS:${act.recent_public_events_count}`,
      32
    );
    return [
      '```text',
      '+--------------------------------------------------------------------+',
      `| ${header} |`,
      '+------------------------------------------+-------------------------+',
      `|  ${nameLine}        |       .::####::.        |`,
      `|  ${stackLine}        |      :#@@@@@@@@#:       |`,
      `|  ${fitText(user.location || `@${user.login}`, 32)}        |      :@::@@@@::@:       |`,
      `|  ${kpiLine}        |       .::####::.        |`,
      `|  ${fitText(`FOLLOWERS: ${user.followers} · STREAK: ${act.best_streak_days ?? 0}d`, 32)}        |      *##########*       |`,
      '+------------------------------------------+-------------------------+',
      '```',
    ].join('\n');
  }

  if (theme === 'contribution-city') {
    const blocks = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    const weeks = act.contribution_weeks;
    let skylineTop = '';
    let skylineMid = '';
    if (weeks && weeks.length > 0) {
      const cols = Array.from({ length: 42 }, (_, idx) => {
        const wk = weeks[idx % weeks.length] || [];
        return wk.reduce((sum, lvl) => sum + lvl, 0);
      });
      const maxCol = Math.max(1, ...cols);
      for (const total of cols) {
        const h = Math.min(7, Math.max(0, Math.round((total / maxCol) * 7)));
        skylineTop += h >= 4 ? blocks[h] : ' ';
        skylineMid += blocks[Math.min(7, h + 1)];
      }
    } else {
      const seed = hashSeed(`${user.login}:${profile.statistics.original_repos_count}:${profile.statistics.total_stars}`);
      for (let i = 0; i < 42; i++) {
        const h = hashSeed(`${seed}:${i}`) % 8;
        skylineTop += h >= 4 ? blocks[h] : ' ';
        skylineMid += blocks[Math.min(7, h + 1)];
      }
    }
    return [
      '```text',
      '+--------------------------------------------------------------------+',
      `| ${fitText(`CONTRIBUTION CITY :: @${user.login}`, 66)} |`,
      `| ${fitText('The city I built this year', 66)} |`,
      `|   ${skylineTop}                       |`,
      `|   ${skylineMid}                       |`,
      `| ${fitText(`${contribMetricLabel} · ${profile.statistics.original_repos_count} repos · ★ ${profile.statistics.total_stars} · best ${act.best_streak_days ?? 0}d streak`, 66)} |`,
      '+--------------------------------------------------------------------+',
      '```',
    ].join('\n');
  }

  if (theme === 'repo-galaxy') {
    const topRepos = profile.featured_projects.slice(0, 3);
    const r0 = topRepos[0] ? `* ${topRepos[0].name} (★${topRepos[0].stargazers_count})` : '* public-workspace';
    const r1 = topRepos[1] ? `✦ ${topRepos[1].name} (★${topRepos[1].stargazers_count})` : '✦ open-source';
    const r2 = topRepos[2] ? `★ ${topRepos[2].name} (★${topRepos[2].stargazers_count})` : '★ git-history';
    return [
      '```text',
      '+--------------------------------------------------------------------+',
      `| ${fitText(`REPO GALAXY :: @${user.login}`, 66)} |`,
      `|    .    *        ${fitText(r0, 48)} |`,
      `|  ✦          .    ${fitText(r1, 48)} |`,
      `|      ·    ★      ${fitText(r2, 48)} |`,
      `| ${fitText(`Languages: ${topLangs.join(' · ') || 'Mixed'}`, 66)} |`,
      '+--------------------------------------------------------------------+',
      '```',
    ].join('\n');
  }

  if (theme === 'commit-matrix') {
    const weeks = act.contribution_weeks;
    const sliceWeeks = weeks && weeks.length > 0 ? weeks.slice(-12) : null;
    const seed = hashSeed(user.login);
    const row = (r: number) =>
      Array.from({ length: 12 }, (_, c) => {
        if (sliceWeeks && sliceWeeks[c]) {
          const lvl = sliceWeeks[c][r] ?? 0;
          return lvl >= 3 ? '🟨' : lvl >= 1 ? '🟩' : '⬛';
        }
        const v = hashSeed(`${seed}:${r}:${c}`) % 9;
        return v >= 7 ? '🟨' : v >= 3 ? '🟩' : '⬛';
      }).join('');
    return [
      '```text',
      '+--------------------------------------------------------------------+',
      `| ${fitText(`COMMIT MATRIX :: ${displayName} (@${user.login})`, 66)} |`,
      `|   ${row(1)}   ${fitText(`> ${commitLines[0] || 'shipping code'}`, 35)} |`,
      `|   ${row(3)}   ${fitText(`> ${commitLines[1] || 'verified builds'}`, 35)} |`,
      `|   ${row(5)}   ${fitText(`${contribMetricLabel} · ${profile.statistics.original_repos_count} repos · ★ ${profile.statistics.total_stars}`, 35)} |`,
      '+--------------------------------------------------------------------+',
      '```',
    ].join('\n');
  }

  if (theme === 'retro-crt') {
    const prompt = `${user.login.toLowerCase()}@github:~/$ neofetch --profile`;
    return [
      '```text',
      '======================================================================',
      `  ${fitText(prompt, 66)}`,
      '----------------------------------------------------------------------',
      `  ${fitText(displayName.toUpperCase(), 66)}`,
      `  ${fitText(`${contribMetricLabel.toUpperCase()} | REPOS: ${profile.statistics.original_repos_count} | STARS: ${profile.statistics.total_stars} | FOLLOWERS: ${user.followers}`, 66)}`,
      `  ${fitText(`> ${commitLines[0] || 'init: public workspace ready'}`, 66)}`,
      `  ${fitText(`> ${commitLines[1] || 'feat: shipping verified builds'}`, 66)}`,
      '  $ status: ONLINE _',
      '======================================================================',
      '```',
    ].join('\n');
  }

  if (theme === 'bento-dark') {
    const topLang = profile.languages[0];
    const langSummary = topLang ? `${topLang.name} (${topLang.percentage}%)` : 'Multi-stack';
    return [
      '```text',
      '+--------------------------------------+-----------------------------+',
      `| ${fitText(`BENTO :: ${displayName}`, 36)} | ${fitText(`PRIMARY: ${langSummary}`, 27)} |`,
      `| ${fitText(`@${user.login} · ${contribMetricLabel}`, 36)} | ${fitText(`STARS: ★ ${profile.statistics.total_stars}`, 27)} |`,
      `| ${fitText(user.location || 'GitHub Open Source', 36)} | ${fitText(`REPOS: ${profile.statistics.original_repos_count} · STREAK: ${act.best_streak_days ?? 0}d`, 27)} |`,
      '+--------------------------------------+-----------------------------+',
      '```',
    ].join('\n');
  }

  // showcase-gradient
  const bioLine = fitText(aiOutput.developer_introduction || user.bio || 'Software builder on GitHub.', 66);
  const langPills = fitText(topLangs.map((l) => `[ ${l} ]`).join('  ') || '[ Open Source ]', 66);
  return [
    '```text',
    '╔════════════════════════════════════════════════════════════════════╗',
    `║ ${fitText(`@${user.login}  ·  ${displayName}`, 66)} ║`,
    `║ ${bioLine} ║`,
    `║ ${langPills} ║`,
    `║ ${fitText(`${contribMetricLabel}  |  ★ ${profile.statistics.total_stars} Stars  |  ${profile.statistics.original_repos_count} Repos  |  ${user.followers} Followers`, 66)} ║`,
    '╚════════════════════════════════════════════════════════════════════╝',
    '```',
  ].join('\n');
}

function getVisualThemeCaption(
  theme: VisualShowcaseTemplateId,
  profile: DeveloperProfile,
  topLangsList: string[]
): string {
  const spec = getVisualThemeSpec(theme);
  const location = profile.profile.location;
  const langLabel =
    topLangsList.length > 0 ? topLangsList.join(', ') : 'my public repositories';

  switch (spec.engine) {
    case 'anime-scene':
    case 'anime-battle':
    case 'cartoon-scene':
    case 'marvel-scene':
      return `${spec.environment.worldLabel} — ${spec.environment.heroSubtitle} · ${langLabel}.`;
    case 'pixel-room':
      return location
        ? `${spec.name} window reflects ${location} weather live; the monitor streams latest commits and shelves hold ${langLabel}.`
        : `${spec.name} pixel workspace streaming latest commits and bookshelves across ${langLabel}.`;
    case 'showcase-gradient':
      return location
        ? `${spec.name} profile snapshot from ${location} — primary stack across ${langLabel}.`
        : `${spec.name} developer snapshot across ${langLabel}.`;
    case 'wow-ascii':
      return `${spec.name} geometric wordmark & live monospace telemetry across ${langLabel}.`;
    case 'contribution-city': {
      const yearly = profile.activity_summary.total_contributions_last_year;
      return `Isometric ${spec.name} skyline shaped by ${
        typeof yearly === 'number'
          ? `${yearly.toLocaleString()} contributions in the last year and `
          : ''
      }${profile.statistics.original_repos_count} public repositories.`;
    }
    case 'repo-galaxy':
      return `${spec.name} plotting top public repositories as a constellation across ${langLabel}.`;
    case 'commit-matrix':
      return `${spec.name} contribution mosaic and live commit stream across ${langLabel}.`;
    case 'bento-dark':
      return `${spec.name} overview highlighting ${profile.statistics.original_repos_count} original repositories and ${profile.statistics.total_stars} stars.`;
    case 'retro-crt':
      return `${spec.name} CRT terminal dossier streaming recent commits across ${langLabel}.`;
    default:
      return `${spec.name} — ${spec.description} (${langLabel}).`;
  }
}

function compileVisualShowcaseBundleReadme(params: {
  theme: VisualShowcaseTemplateId;
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  const { theme, profile, aiOutput, customization } = params;
  const user = profile.profile;
  const displayName = user.name || user.login;
  const assetDir = getVisualAssetDir(theme);
  const spec = getVisualThemeSpec(theme);
  const cfg = THEME_PASTE_CONFIGS[theme];

  const topLangsList = profile.languages.slice(0, 4).map((l) => l.name);
  const caption = getVisualThemeCaption(theme, profile, topLangsList);

  const linksList =
    aiOutput.social_links.length > 0
      ? aiOutput.social_links
      : [{ label: 'GitHub', url: user.html_url }];
  const linksLine = linksList.map((l) => `[${l.label}](${l.url})`).join(' · ');

  const heroImage =
    spec.engine === 'pixel-room'
      ? `![${spec.name} developer room for ${displayName}](./${assetDir}/room.svg)`
      : `![${cfg.tagline} hero for ${displayName}](./${assetDir}/hero.svg)`;

  const aboutRow = buildVisualAboutRowHtml({
    assetDir,
    displayName,
    login: user.login,
    htmlUrl: user.html_url,
    avatarUrl: user.avatar_url,
  });

  const blocks: string[] = [
    heroImage,
    caption,
    linksLine,
    aboutRow,
  ];

  if (customization.showStats) {
    blocks.push(`![GitHub statistics for ${user.login}](./${assetDir}/stats.svg)`);
  }

  if (customization.showTechStickers || customization.showLanguages) {
    blocks.push(`![Tech stack and languages for ${user.login}](./${assetDir}/stack.svg)`);
  }

  const isUniverseTheme =
    spec.family === 'anime-studio' ||
    spec.family === 'anime-fights' ||
    spec.family === 'cartoon-studio' ||
    spec.family === 'marvel-studio';
  const env = spec.environment;
  const projectsHeading = isUniverseTheme ? `## > ${env.projectsLabel}` : '## > PROJECTS';
  const focusHeading = isUniverseTheme ? `## > ${env.focusLabel}` : '## > FOCUS';
  const footerLine = isUniverseTheme
    ? `${env.footerSignoff} · generated with GitFolio README Studio`
    : `${cfg.tagline} · generated with GitFolio README Studio`;

  const projects = resolveSelectedProjectItems({ profile, aiOutput, customization });
  if (projects.length > 0) {
    const cards = projects.map(
      (p, idx) =>
        `<a href="${escapeHtml(p.html_url)}"><img src="./${assetDir}/project-${idx + 1}.svg" width="48.5%" alt="${escapeHtml(p.name)}" /></a>`
    );
    const rows: string[] = [projectsHeading, ''];
    for (let i = 0; i < cards.length; i += 2) {
      rows.push(`<p>\n  ${cards.slice(i, i + 2).join('\n  ')}\n</p>`);
    }
    blocks.push(rows.join('\n\n'));
  }

  if (customization.showStats) {
    blocks.push(`![GitHub activity for ${user.login}](./${assetDir}/activity.svg)`);
  }

  if (customization.showCurrentFocus && aiOutput.current_focus_notes.length > 0) {
    blocks.push(
      [focusHeading, '', ...aiOutput.current_focus_notes.slice(0, 4).map((n) => `- ${n}`)].join('\n')
    );
  }

  if (customization.showOrganizations && profile.organizations.length > 0) {
    blocks.push(
      `Organizations: ${profile.organizations
        .map((o) => `[@${o.login}](${o.html_url})`)
        .join(' · ')}`
    );
  }

  if (customization.includeVerificationNote) {
    blocks.push(footerLine);
  }

  return blocks.filter(Boolean).join('\n\n') + '\n';
}

function compileVisualShowcasePureCodeReadme(params: {
  theme: VisualShowcaseTemplateId;
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  const { theme, profile, aiOutput, customization } = params;
  const user = profile.profile;
  const displayName = user.name || user.login;
  const spec = getVisualThemeSpec(theme);
  const env = spec.environment;
  const isUniverseTheme =
    spec.family === 'anime-studio' ||
    spec.family === 'anime-fights' ||
    spec.family === 'cartoon-studio' ||
    spec.family === 'marvel-studio';
  const cfg = THEME_PASTE_CONFIGS[theme];
  const act = profile.activity_summary;

  const topLangsList = profile.languages.slice(0, 4).map((l) => l.name);
  const heroBlock = renderPureCodeHeroBlock({ theme, profile, aiOutput });
  const caption = getVisualThemeCaption(theme, profile, topLangsList);

  const linksList =
    aiOutput.social_links.length > 0
      ? aiOutput.social_links
      : [{ label: 'GitHub', url: user.html_url }];
  const linksLine = linksList.map((l) => `[${l.label}](${l.url})`).join(' · ');

  const cleanUserBio = user.bio
    ? user.bio.trim().replace(/\s*\r?\n+\s*/g, ' · ').replace(/\s+/g, ' ').trim()
    : '';
  const cleanAiAbout = aiOutput.about_section
    ? aiOutput.about_section.trim().replace(/\s*\r?\n+\s*/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  const cleanIntro = aiOutput.developer_introduction
    ? aiOutput.developer_introduction.trim().replace(/\s*\r?\n+\s*/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  const aboutBio = escapeHtml(cleanUserBio || cleanAiAbout || cleanIntro);
  const showSupplementalAbout =
    Boolean(cleanUserBio) &&
    Boolean(cleanAiAbout) &&
    cleanAiAbout.toLowerCase() !== cleanUserBio.toLowerCase() &&
    !cleanUserBio.toLowerCase().includes(cleanAiAbout.toLowerCase());
  const supplementalAboutHtml = showSupplementalAbout
    ? `\n      <br /><br />\n      <sub>${escapeHtml(cleanAiAbout)}</sub>`
    : '';

  const metaTags: string[] = [];
  if (user.location) metaTags.push(`<code>${escapeHtml(user.location)}</code>`);
  metaTags.push(`<code>@${escapeHtml(user.login)}</code>`);
  metaTags.push(`<code>${user.followers.toLocaleString()} followers</code>`);
  metaTags.push(`<code>${profile.statistics.original_repos_count.toLocaleString()} repositories</code>`);
  metaTags.push(`<code>★ ${profile.statistics.total_stars.toLocaleString()} stars</code>`);

  const safeAvatarUrl = /^https:\/\/avatars\.githubusercontent\.com\//i.test(user.avatar_url)
    ? user.avatar_url
    : `https://avatars.githubusercontent.com/${encodeURIComponent(user.login)}?s=120`;

  const aboutHeading = isUniverseTheme ? `### > ${env.aboutLabel}` : '### > ABOUT';
  const stackHeading = isUniverseTheme ? `### > ${env.stackLabel}` : '### > TECH STACK';
  const projectsHeading = isUniverseTheme ? `### > ${env.projectsLabel}` : '### > PROJECTS';
  const activityHeading = isUniverseTheme ? `### > ${env.activityLabel}` : '### > ACTIVITY';
  const focusHeading = isUniverseTheme ? `### > ${env.focusLabel}` : '### > FOCUS';
  const pureFooterLine = isUniverseTheme
    ? `${env.footerSignoff} · generated with GitFolio README Studio`
    : `${cfg.tagline} · generated with GitFolio README Studio`;

  const aboutTable = [
    aboutHeading,
    '',
    '<table>',
    '  <tr>',
    '    <td valign="top">',
    `      <a href="${escapeHtml(user.html_url)}"><img src="${escapeHtml(safeAvatarUrl)}" align="right" width="96" height="96" alt="${escapeHtml(displayName)}" /></a>`,
    `      <strong>${escapeHtml(displayName)}</strong><br /><br />`,
    `      <sub>${aboutBio}</sub>${supplementalAboutHtml}<br /><br />`,
    `      ${metaTags.join(' · ')}`,
    '    </td>',
    '  </tr>',
    '</table>',
  ].join('\n');

  const blocks: string[] = [heroBlock, caption, linksLine, aboutTable];

  if (customization.showStats) {
    const firstVal =
      typeof act.total_contributions_last_year === 'number'
        ? act.total_contributions_last_year.toLocaleString()
        : act.recent_public_events_count.toLocaleString();
    const firstLabel =
      typeof act.total_contributions_last_year === 'number' ? 'CONTRIBUTIONS (1Y)' : 'PUBLIC EVENTS';
    const fourthVal =
      typeof act.best_streak_days === 'number'
        ? `${act.best_streak_days}D`
        : user.followers.toLocaleString();
    const fourthLabel = typeof act.best_streak_days === 'number' ? 'BEST STREAK' : 'FOLLOWERS';

    const statsBar = [
      '<table>',
      '  <tr>',
      `    <td width="25%" align="center"><strong>${firstVal}</strong><br /><sub>${firstLabel}</sub></td>`,
      `    <td width="25%" align="center"><strong>${profile.statistics.original_repos_count.toLocaleString()}</strong><br /><sub>REPOSITORIES</sub></td>`,
      `    <td width="25%" align="center"><strong>${profile.statistics.total_stars.toLocaleString()}</strong><br /><sub>TOTAL STARS</sub></td>`,
      `    <td width="25%" align="center"><strong>${fourthVal}</strong><br /><sub>${fourthLabel}</sub></td>`,
      '  </tr>',
      '</table>',
    ].join('\n');
    blocks.push(statsBar);
  }

  if (customization.showTechStickers || customization.showLanguages) {
    const stackLines: string[] = [stackHeading, ''];
    if (profile.languages.length > 0) {
      stackLines.push(
        `**Languages:** ${profile.languages
          .slice(0, 12)
          .map((l) => `\`${l.name} (${l.percentage}%)\``)
          .join(' · ')}`
      );
    }
    const frameworks = aiOutput.technical_skills_section.frameworks_and_libraries;
    const tools = aiOutput.technical_skills_section.tools_and_platforms;
    if (frameworks.length > 0) {
      stackLines.push(
        `**Frameworks & Libraries:** ${frameworks
          .slice(0, 10)
          .map((f) => `\`${f}\``)
          .join(' ')}`
      );
    }
    if (tools.length > 0) {
      stackLines.push(
        `**Tools & Platforms:** ${tools
          .slice(0, 10)
          .map((t) => `\`${t}\``)
          .join(' ')}`
      );
    }
    if (stackLines.length > 2) {
      blocks.push(stackLines.join('\n\n'));
    }
  }

  const projects = resolveSelectedProjectItems({ profile, aiOutput, customization });
  if (projects.length > 0) {
    const cells = projects.map((p) => {
      const stars = p.stars;
      const lang = p.language || 'Code';
      return [
        '    <td width="50%" valign="top">',
        `      <a href="${escapeHtml(p.html_url)}"><strong>${escapeHtml(p.name)}</strong></a><br />`,
        `      <sub>${escapeHtml(p.summary)}</sub><br /><br />`,
        `      <code>★ ${stars}</code> · <code>${escapeHtml(lang)}</code>`,
        '    </td>',
      ].join('\n');
    });

    const tableRows: string[] = [projectsHeading, '', '<table>'];
    for (let i = 0; i < cells.length; i += 2) {
      tableRows.push('  <tr>');
      tableRows.push(cells[i]);
      if (cells[i + 1]) {
        tableRows.push(cells[i + 1]);
      } else {
        tableRows.push('    <td width="50%"></td>');
      }
      tableRows.push('  </tr>');
    }
    tableRows.push('</table>');
    blocks.push(tableRows.join('\n'));
  }

  if (customization.showStats) {
    const grid = buildPureCodeActivityGrid(profile);
    const hasCal = typeof act.total_contributions_last_year === 'number';
    const activityTable = [
      activityHeading,
      '',
      '<table>',
      '  <tr>',
      '    <td valign="middle">',
      `      ${grid}`,
      '    </td>',
      '    <td valign="top">',
      hasCal
        ? `      <sub>CURRENT STREAK</sub><br /><strong>${act.current_streak_days ?? 0} days</strong><br /><br />`
        : `      <sub>RECENT EVENTS</sub><br /><strong>${act.recent_public_events_count}</strong><br /><br />`,
      hasCal
        ? `      <sub>BEST STREAK</sub><br /><strong>${act.best_streak_days ?? 0} days</strong><br /><br />`
        : `      <sub>ORIGINAL REPOS</sub><br /><strong>${profile.statistics.original_repos_count}</strong><br /><br />`,
      hasCal
        ? `      <sub>THIS YEAR</sub><br /><strong>${act.total_contributions_last_year?.toLocaleString()}</strong>`
        : `      <sub>TOP LANGUAGE</sub><br /><strong>${escapeHtml(profile.statistics.primary_language || 'Mixed')}</strong>`,
      '    </td>',
      '  </tr>',
      '</table>',
    ].join('\n');
    blocks.push(activityTable);

    if (act.recent_commits && act.recent_commits.length > 0) {
      const commitBullets = act.recent_commits.slice(0, 3).map((c) => {
        const shortRepo = c.repo.includes('/') ? c.repo.split('/').slice(1).join('/') : c.repo;
        return `- \`${shortRepo}\` — ${c.message}`;
      });
      blocks.push(['**Latest Public Commits**', '', ...commitBullets].join('\n'));
    }
  }

  if (customization.showCurrentFocus && aiOutput.current_focus_notes.length > 0) {
    blocks.push(
      [focusHeading, '', ...aiOutput.current_focus_notes.slice(0, 4).map((n) => `- ${n}`)].join(
        '\n'
      )
    );
  }

  if (customization.showOrganizations && profile.organizations.length > 0) {
    blocks.push(
      `Organizations: ${profile.organizations
        .map((o) => `[@${o.login}](${o.html_url})`)
        .join(' · ')}`
    );
  }

  if (customization.includeVerificationNote) {
    blocks.push(pureFooterLine);
  }

  return blocks.filter(Boolean).join('\n\n') + '\n';
}

function compileVisualShowcaseReadme(params: {
  theme: VisualShowcaseTemplateId;
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  if (params.customization.pixelDeliveryMode === 'inline-code') {
    return compileVisualShowcasePureCodeReadme(params);
  }
  return compileVisualShowcaseBundleReadme(params);
}

export function compileMarkdownReadme(params: {
  profile: DeveloperProfile;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
}): string {
  const { profile, aiOutput, customization } = params;
  if (isVisualShowcaseTemplate(customization.templateId)) {
    return compileVisualShowcaseReadme({
      theme: customization.templateId,
      profile,
      aiOutput,
      customization,
    });
  }
  const sections: string[] = [];

  // Header & Introduction
  if (customization.templateId === 'terminal-inspired') {
    sections.push(
      `# whoami -> ${aiOutput.readme_title}\n\n\`\`\`text\nhandle   : @${profile.profile.login}\n${
        profile.profile.location ? `location : ${profile.profile.location}\n` : ''
      }${profile.profile.company ? `company  : ${profile.profile.company}\n` : ''}repos    : ${profile.statistics.original_repos_count} original / ${profile.statistics.total_accessible_repos} public\n\`\`\`\n\n${aiOutput.developer_introduction}`
    );
  } else if (customization.templateId === 'genz-creative') {
    const metaBits: string[] = [`[@${profile.profile.login}](${profile.profile.html_url})`];
    if (profile.profile.location) metaBits.push(`📍 ${profile.profile.location}`);
    if (profile.profile.company) metaBits.push(`🏢 ${profile.profile.company}`);
    const statBadges = customization.showStatStickers
      ? `\n\n\`Repos: ${profile.statistics.original_repos_count}\` · \`Stars: ${profile.statistics.total_stars}\` · \`Followers: ${profile.profile.followers}\`${
          profile.statistics.primary_language
            ? ` · \`Top: ${profile.statistics.primary_language}\``
            : ''
        }`
      : '';

    sections.push(
      `# ✦ Hey, I'm ${aiOutput.readme_title} ✦\n\n${metaBits.join(' · ')}${statBadges}\n\n> ${aiOutput.developer_introduction}`
    );
  } else if (customization.templateId === 'creative-developer') {
    const headerBadges =
      customization.showStatStickers && customization.decorationStyle !== 'minimal'
        ? `\n\n\`Repos: ${profile.statistics.original_repos_count}\` · \`Stars: ${profile.statistics.total_stars}\` · \`Followers: ${profile.profile.followers}\``
        : '';
    sections.push(
      `# ✦ ${aiOutput.readme_title}${headerBadges}\n\n> ${aiOutput.developer_introduction}`
    );
  } else {
    const metaBits: string[] = [`[@${profile.profile.login}](${profile.profile.html_url})`];
    if (profile.profile.location) metaBits.push(profile.profile.location);
    if (profile.profile.company) metaBits.push(profile.profile.company);
    sections.push(
      `# ${aiOutput.readme_title}\n\n${metaBits.join(' · ')}\n\n${aiOutput.developer_introduction}`
    );
  }

  const skillsMd = renderSkillsSection(aiOutput, customization);
  const projectsMd = renderProjectsSection(aiOutput, profile, customization);
  const statsMd = renderStatisticsSection(profile, customization);
  const orgsMd = renderOrganizationsSection(profile, customization);

  const aboutMd = aiOutput.about_section.trim()
    ? `${getSectionHeading('about', customization)}\n\n${aiOutput.about_section}`
    : '';

  const focusMd =
    customization.showCurrentFocus && aiOutput.current_focus_notes.length > 0
      ? `${getSectionHeading('focus', customization)}\n\n${aiOutput.current_focus_notes
          .map((note) => `- ${note}`)
          .join('\n')}`
      : '';

  const linksMd = (() => {
    if (aiOutput.social_links.length === 0) return '';
    const linksHeading = getSectionHeading('links', customization);
    const linksLine = aiOutput.social_links.map((l) => `[${l.label}](${l.url})`).join(' · ');
    return `${linksHeading}\n\n${linksLine}`;
  })();

  const sectionBlocks: Record<
    'about' | 'focus' | 'skills' | 'projects' | 'statistics' | 'organizations' | 'links',
    string
  > = {
    about: aboutMd,
    focus: focusMd,
    skills: skillsMd,
    projects: projectsMd,
    statistics: statsMd,
    organizations: orgsMd,
    links: linksMd,
  };

  const defaultOrder: NonNullable<AiReadmeOutput['section_order']> =
    customization.templateId === 'data-driven'
      ? ['about', 'focus', 'statistics', 'projects', 'skills', 'organizations', 'links']
      : ['about', 'focus', 'skills', 'projects', 'statistics', 'organizations', 'links'];

  const resolvedOrder =
    aiOutput.section_order && aiOutput.section_order.length > 0
      ? aiOutput.section_order
      : defaultOrder;

  for (const key of resolvedOrder) {
    const block = sectionBlocks[key];
    if (block) sections.push(block);
  }

  // Verification / Footer
  if (customization.includeVerificationNote && aiOutput.footer.trim()) {
    sections.push(`---\n\n_${aiOutput.footer}_`);
  }

  return sections.filter(Boolean).join('\n\n') + '\n';
}
