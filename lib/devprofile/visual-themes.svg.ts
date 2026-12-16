import { VisualShowcaseTemplateId } from './schemas';
import { getTechStickerSpec } from './tech.stickers';
import { renderTechIconSvg } from './tech.icons.svg';
import {
  ThemeCardPalette,
  WeatherCondition,
  escapeXml,
  hashString,
  renderAvatarPixelGridSvg,
  renderPixelRoomSvg,
  truncateText,
  wrapTextLines,
} from './pixel-studio.svg';
import {
  VISUAL_THEME_CATALOG,
  VisualThemeCatalogItem,
  getVisualThemeSpec,
} from './visual-themes.catalog';

export interface VisualHeroInput {
  theme: VisualShowcaseTemplateId;
  username: string;
  displayName: string;
  bio: string;
  location: string;
  repos: number;
  stars: number;
  events: number;
  followers: number;
  totalContributions?: number;
  currentStreak?: number;
  bestStreak?: number;
  contributionWeeks?: number[][];
  languages: Array<{ name: string; percentage: number }>;
  commits: string[];
  projects: Array<{ name: string; stars: number; language: string }>;
  avatarDataUri: string | null;
  avatarPixelGrid?: string[][] | null;
  weather?: WeatherCondition;
}

export const THEME_CARD_PALETTES: Record<VisualShowcaseTemplateId, ThemeCardPalette> =
  Object.fromEntries(
    VISUAL_THEME_CATALOG.map((item) => [item.id, item.palette])
  ) as Record<VisualShowcaseTemplateId, ThemeCardPalette>;

export interface ThemePasteConfig {
  capsuleColors: string;
  accentHex: string;
  typingColor: string;
  typingBg: string;
  chartColor: string;
  badgeLabelBg: string;
  badgeValueBg: string;
  tagline: string;
}

function stripHash(hex: string): string {
  return hex.replace(/^#/, '');
}

export const THEME_PASTE_CONFIGS: Record<VisualShowcaseTemplateId, ThemePasteConfig> =
  Object.fromEntries(
    VISUAL_THEME_CATALOG.map((item) => [
      item.id,
      {
        capsuleColors: `0:${stripHash(item.heroColors.bg1)},55:${stripHash(item.heroColors.bg2)},100:${stripHash(item.heroColors.bg3)}`,
        accentHex: stripHash(item.heroColors.accent),
        typingColor: stripHash(item.heroColors.accent).toUpperCase(),
        typingBg: stripHash(item.heroColors.bg1).toUpperCase(),
        chartColor: stripHash(item.heroColors.accent),
        badgeLabelBg: stripHash(item.heroColors.bg1),
        badgeValueBg: stripHash(item.palette.cardBg),
        tagline: item.tagline,
      },
    ])
  ) as Record<VisualShowcaseTemplateId, ThemePasteConfig>;

function renderShowcaseGradientHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const safeHandle = escapeXml(`@${input.username}`);
  const bioLines = wrapTextLines(input.bio || 'Software builder shipping public work on GitHub.', 52, 2);
  const langs = input.languages.slice(0, 4);

  const pills = langs
    .map((lang, idx) => {
      const px = 34 + idx * 126;
      return `
        <rect x="${px}" y="170" width="118" height="28" rx="6" fill="${c.bg1}" fill-opacity="0.82" stroke="${c.accent}" stroke-opacity="0.35"/>
        ${renderTechIconSvg(lang.name, px + 8, 177, 14)}
        <text x="${px + 27}" y="188" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="${c.textPrimary}">${escapeXml(
          truncateText(lang.name, 11)
        )}</text>`;
    })
    .join('');

  const avatarEl = input.avatarDataUri
    ? `<clipPath id="avClip"><rect x="34" y="34" width="58" height="58" rx="12"/></clipPath>
       <image href="${input.avatarDataUri}" x="34" y="34" width="58" height="58" clip-path="url(#avClip)" preserveAspectRatio="xMidYMid slice"/>`
    : input.avatarPixelGrid && input.avatarPixelGrid.length > 0
    ? renderAvatarPixelGridSvg(input.avatarPixelGrid, 34, 34, 58, 12)
    : `<rect x="34" y="34" width="58" height="58" rx="12" fill="${c.bg2}" stroke="${c.accent}" stroke-width="1.5"/>
       <text x="63" y="71" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.accent}">${escapeXml(
         (input.username[0] || 'D').toUpperCase()
       )}</text>`;

  const hasContribs = typeof input.totalContributions === 'number';
  const kpis = [
    { val: input.followers.toLocaleString(), label: 'Followers', x: 105 },
    { val: input.repos.toLocaleString(), label: 'Repositories', x: 315 },
    { val: input.stars.toLocaleString(), label: 'Stars', x: 525 },
    {
      val: (hasContribs ? input.totalContributions ?? 0 : input.events).toLocaleString(),
      label: hasContribs ? 'Contributions (1Y)' : 'Recent Events',
      x: 735,
    },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="310" viewBox="0 0 840 310" role="img" aria-label="${escapeXml(spec.name)} banner for ${safeName}">
  <defs>
    <linearGradient id="showcaseBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="55%" stop-color="${c.bg2}"/>
      <stop offset="100%" stop-color="${c.bg3}"/>
    </linearGradient>
    <radialGradient id="accentOrb" cx="85%" cy="24%" r="52%">
      <stop offset="0%" stop-color="${c.accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${c.accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="scClip"><rect x="0" y="0" width="840" height="222" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="310" rx="14" fill="${spec.palette.cardBg}"/>
  <g clip-path="url(#scClip)">
    <rect x="0" y="0" width="840" height="222" fill="url(#showcaseBg)"/>
    <rect x="0" y="0" width="840" height="222" fill="url(#accentOrb)"/>
    <path d="M0 156 H840 M600 0 V222" stroke="${c.accent}" stroke-opacity="0.1" stroke-width="1"/>
    ${avatarEl}
    <text x="108" y="54" font-family="ui-monospace, monospace" font-size="12.5" font-weight="600" fill="${c.accent}">${safeHandle}</text>
    <text x="108" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="30" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    ${bioLines
      .map(
        (line, idx) =>
          `<text x="34" y="${126 + idx * 19}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
            line
          )}</text>`
      )
      .join('')}
    ${pills}
    <text x="802" y="108" text-anchor="end" font-family="ui-monospace, monospace" font-size="46" font-weight="800" fill="${c.accent}" opacity="0.28">${input.stars.toLocaleString()} ★</text>
    <text x="802" y="128" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.8" fill="${c.secondaryAccent}" opacity="0.72">TOTAL STARS</text>
    <text x="802" y="192" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" fill="${c.textSecondary}">${escapeXml(
      input.location || 'GitHub Open Source'
    )}</text>
  </g>
  <rect x="12" y="234" width="816" height="64" rx="10" fill="${c.bg1}" stroke="${spec.palette.cardBorder}"/>
  <line x1="210" y1="246" x2="210" y2="286" stroke="${spec.palette.cardBorder}"/>
  <line x1="420" y1="246" x2="420" y2="286" stroke="${spec.palette.cardBorder}"/>
  <line x1="630" y1="246" x2="630" y2="286" stroke="${spec.palette.cardBorder}"/>
  ${kpis
    .map(
      (k) => `
    <text x="${k.x}" y="264" text-anchor="middle" font-family="ui-monospace, monospace" font-size="19" font-weight="700" fill="${c.textPrimary}">${escapeXml(
        k.val
      )}</text>
    <text x="${k.x}" y="283" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="${spec.palette.textMuted}">${k.label}</text>`
    )
    .join('')}
</svg>`;
}

function renderWowAsciiHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const nameWords = (input.displayName || input.username).toUpperCase().trim().split(/\s+/);
  const line1 = escapeXml(truncateText(nameWords[0] || input.username.toUpperCase(), 14));
  const line2 =
    nameWords.length > 1 ? escapeXml(truncateText(nameWords.slice(1).join(' '), 14)) : '';
  const safeHandle = escapeXml(input.username.toUpperCase());
  const seed = hashString(input.username.toLowerCase());

  const gridLines: string[] = [];
  for (let x = 24; x < 840; x += 24) {
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="310" stroke="${c.grid}" stroke-opacity="0.55" stroke-width="1"/>`);
  }
  for (let y = 24; y < 310; y += 24) {
    gridLines.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="${c.grid}" stroke-opacity="0.55" stroke-width="1"/>`);
  }

  const portraitRows: string[] = [];
  const rows = 18;
  const cols = 22;
  for (let r = 0; r < rows; r++) {
    let rowStr = '';
    for (let col = 0; col < cols; col++) {
      const dx = (col - (cols - 1) / 2) / (cols / 2);
      const dy = (r - 6.6) / 6.2;
      const headDist = Math.sqrt(dx * dx * 1.15 + dy * dy);
      const inNeck = r >= 12 && r <= 14 && Math.abs(dx) < 0.28;
      const inShoulders = r >= 14 && Math.abs(dx) < 0.92 - (17 - r) * 0.1;

      if (headDist < 0.68 || inNeck || inShoulders) {
        const isHair = headDist < 0.68 && dy < -0.25;
        const isEyeBand = headDist < 0.56 && Math.abs(dy + 0.05) < 0.14 && Math.abs(dx) > 0.14 && Math.abs(dx) < 0.44;
        const n = ((seed >> ((r * 3 + col) % 16)) + r * 7 + col * 11) % 3;
        if (isHair) rowStr += n === 0 ? '@' : '#';
        else if (isEyeBand) rowStr += ':';
        else if (inShoulders) rowStr += n === 0 ? '#' : '*';
        else if (headDist < 0.38) rowStr += n === 0 ? '+' : ':';
        else rowStr += '.';
      } else {
        rowStr += ' ';
      }
    }
    portraitRows.push(
      `<text x="536" y="${64 + r * 12.5}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" letter-spacing="2.2" fill="${c.textSecondary}" opacity="${
        0.58 + (r % 3) * 0.14
      }">${escapeXml(rowStr)}</text>`
    );
  }

  const langsLine = escapeXml(
    input.languages
      .slice(0, 4)
      .map((l) => l.name)
      .join(' / ') || 'Software Engineering'
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="310" viewBox="0 0 840 310" role="img" aria-label="${escapeXml(spec.name)} 3D wordmark for ${escapeXml(
    input.displayName || input.username
  )}">
  <defs>
    <clipPath id="wowClip"><rect x="0" y="0" width="840" height="310" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#wowClip)">
    <rect x="0" y="0" width="840" height="310" fill="${c.bg1}"/>
    ${gridLines.join('')}
    <text x="420" y="24" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" letter-spacing="3.2" fill="${spec.palette.textMuted}">${escapeXml(spec.name.toUpperCase())} · ${safeHandle}</text>

    <circle cx="678" cy="158" r="112" fill="${c.bg2}" fill-opacity="0.55" stroke="${c.accent}" stroke-opacity="0.28" stroke-dasharray="3 4"/>
    <circle cx="678" cy="158" r="78" fill="none" stroke="${c.accent}" stroke-opacity="0.18"/>
    <line x1="556" y1="158" x2="800" y2="158" stroke="${c.accent}" stroke-opacity="0.14"/>
    <line x1="678" y1="38" x2="678" y2="278" stroke="${c.accent}" stroke-opacity="0.14"/>
    ${portraitRows.join('')}

    <text x="45" y="102" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.bg3}">${line1}</text>
    <text x="42" y="99" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.secondaryAccent}">${line1}</text>
    <text x="39" y="96" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.textPrimary}">${line1}</text>
    ${
      line2
        ? `<text x="45" y="146" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.bg3}">${line2}</text>
           <text x="42" y="143" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.secondaryAccent}">${line2}</text>
           <text x="39" y="140" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="${c.textPrimary}">${line2}</text>`
        : ''
    }

    <text x="40" y="182" font-family="ui-monospace, monospace" font-size="13" fill="${c.accent}">${langsLine}</text>
    <text x="40" y="202" font-family="ui-monospace, monospace" font-size="11.5" fill="${spec.palette.textMuted}">${escapeXml(
      input.location || `@${input.username}`
    )}</text>
    <line x1="40" y1="224" x2="500" y2="224" stroke="${spec.palette.cardBorder}"/>

    <text x="40" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.repos.toLocaleString()}</text>
    <text x="40" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">REPOSITORIES</text>

    <text x="166" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.stars.toLocaleString()}</text>
    <text x="166" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">STARS</text>

    <text x="276" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.events
    ).toLocaleString()}</text>
    <text x="276" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'EVENTS'
    }</text>

    <text x="388" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.followers.toLocaleString()}</text>
    <text x="388" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">FOLLOWERS</text>
  </g>
</svg>`;
}

function renderContributionCityHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const h = spec.palette.heatmapLevels;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(`${input.username}:${input.repos}:${input.stars}:${input.events}`);

  const towers: string[] = [];
  const dx = 20;
  const dy = 10;
  const originX = 330;
  const originY = 216;

  const weeks =
    input.contributionWeeks && input.contributionWeeks.length > 0
      ? input.contributionWeeks.slice(-17)
      : null;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 17; col++) {
      let baseH = 14;
      if (weeks) {
        const w = weeks[col] || [];
        const lvlA = w[row * 2] ?? 0;
        const lvlB = row * 2 + 1 < 7 ? w[row * 2 + 1] ?? 0 : lvlA;
        const avg = (lvlA + lvlB) / 2;
        baseH = avg === 0 ? 12 : Math.round(22 + avg * 24);
      } else {
        const hVal = hashString(`${seed}:${col}:${row}`) % 10;
        baseH =
          input.events === 0 && input.repos === 0
            ? 8
            : hVal < 2
            ? 14
            : hVal < 5
            ? 30 + hVal * 6
            : hVal < 8
            ? 56 + hVal * 7
            : 90 + (hVal - 7) * 18;
      }

      const cx = originX + col * 28 - row * 22;
      const cy = originY + col * 6.5 + row * 16;
      const topY = cy - baseH;

      const topColor = baseH > 88 ? h[4] : baseH > 58 ? h[3] : h[2];
      const leftColor = baseH > 88 ? h[3] : baseH > 58 ? h[2] : h[1];
      const rightColor = c.bg1;

      towers.push(
        `<g>` +
          `<polygon points="${cx},${topY} ${cx + dx},${topY + dy} ${cx},${topY + dy * 2} ${cx - dx},${topY + dy}" fill="${topColor}" stroke="${c.bg1}" stroke-width="0.6"/>` +
          `<polygon points="${cx - dx},${topY + dy} ${cx},${topY + dy * 2} ${cx},${cy + dy * 2} ${cx - dx},${cy + dy}" fill="${leftColor}" stroke="${c.bg1}" stroke-width="0.6"/>` +
          `<polygon points="${cx},${topY + dy * 2} ${cx + dx},${topY + dy} ${cx + dx},${cy + dy} ${cx},${cy + dy * 2}" fill="${rightColor}" stroke="${c.bg1}" stroke-width="0.6"/>` +
          `</g>`
      );
    }
  }

  const cityMainMetric =
    typeof input.totalContributions === 'number' ? input.totalContributions : input.events;
  const citySubLabel =
    typeof input.totalContributions === 'number'
      ? 'CONTRIBUTIONS THIS YEAR'
      : 'RECENT ACTIVITY SKYLINE';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="320" viewBox="0 0 840 320" role="img" aria-label="${escapeXml(spec.name)} 3D skyline for ${safeName}">
  <defs>
    <linearGradient id="cityHeader" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <linearGradient id="citySky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <clipPath id="cityPanelClip"><rect x="0" y="108" width="840" height="212" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="320" rx="14" fill="${spec.palette.cardBg}"/>
  <rect x="0" y="0" width="840" height="82" rx="12" fill="url(#cityHeader)"/>
  <text x="28" y="30" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="${c.accent}">@${escapeXml(input.username)}</text>
  <text x="28" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  <text x="812" y="48" text-anchor="end" font-family="ui-monospace, monospace" font-size="28" font-weight="800" fill="${c.accent}" opacity="0.55">${input.stars.toLocaleString()} ★</text>
  <text x="812" y="65" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${c.secondaryAccent}" opacity="0.72">TOTAL STARS</text>

  <text x="14" y="101" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="600" fill="${c.textSecondary}">The city I built this year · ${escapeXml(spec.name)}</text>

  <g clip-path="url(#cityPanelClip)">
    <rect x="0" y="108" width="840" height="212" fill="url(#citySky)"/>
    ${towers.join('')}
    <rect x="0" y="108" width="265" height="212" fill="url(#citySky)" opacity="0.78"/>
    <text x="28" y="142" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="28" y="182" font-family="ui-monospace, monospace" font-size="38" font-weight="800" fill="${c.textPrimary}">${cityMainMetric.toLocaleString()}</text>
    <text x="28" y="204" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.1" fill="${c.secondaryAccent}">${citySubLabel}</text>
    <text x="28" y="284" font-family="ui-monospace, monospace" font-size="12" fill="${c.textSecondary}">${input.repos} public repos · ${input.bestStreak ?? 0}d best streak</text>
  </g>
</svg>`;
}

function renderRepoGalaxyHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(input.username.toLowerCase());

  const bgStars: string[] = [];
  for (let i = 0; i < 48; i++) {
    const sx = (hashString(`${seed}:sx:${i}`) % 800) + 20;
    const sy = (hashString(`${seed}:sy:${i}`) % 235) + 74;
    const r = (i % 4 === 0 ? 1.8 : 1.0).toFixed(1);
    bgStars.push(`<circle cx="${sx}" cy="${sy}" r="${r}" fill="#e2e8f0" opacity="${0.22 + (i % 4) * 0.16}"/>`);
  }

  const nodes = input.projects.slice(0, 6);
  const coords = [
    { x: 432, y: 158 },
    { x: 565, y: 120 },
    { x: 696, y: 174 },
    { x: 495, y: 248 },
    { x: 636, y: 272 },
    { x: 752, y: 118 },
  ];

  const links: string[] = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = coords[i];
    const b = coords[i + 1];
    links.push(
      `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c.accent}" stroke-opacity="0.34" stroke-width="1.1" stroke-dasharray="3 3"/>`
    );
  }

  const starsSvg = nodes
    .map((proj, idx) => {
      const pt = coords[idx];
      const langSpec = getTechStickerSpec(proj.language || 'TypeScript');
      const radius = Math.min(16, Math.max(6, 6 + Math.floor(Math.sqrt(proj.stars + 1) * 1.7)));
      return `
        <g>
          <circle cx="${pt.x}" cy="${pt.y}" r="${radius + 9}" fill="#${langSpec.hex}" opacity="0.22"/>
          <circle cx="${pt.x}" cy="${pt.y}" r="${radius}" fill="#${langSpec.hex}" stroke="#f8fafc" stroke-width="1.2"/>
          <text x="${pt.x + radius + 7}" y="${pt.y + 4}" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="${c.textPrimary}">${escapeXml(
            truncateText(proj.name, 15)
          )} ★${proj.stars}</text>
        </g>`;
    })
    .join('');

  const legend = input.languages
    .slice(0, 4)
    .map((l, idx) => {
      const ly = 224 + idx * 22;
      return `
        ${renderTechIconSvg(l.name, 34, ly - 11, 14)}
        <text x="54" y="${ly}" font-family="ui-monospace, monospace" font-size="11.5" fill="${c.textSecondary}">${escapeXml(l.name)}</text>
        <text x="200" y="${ly}" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${spec.palette.textMuted}">${l.percentage}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="320" viewBox="0 0 840 320" role="img" aria-label="${escapeXml(spec.name)} constellation for ${safeName}">
  <defs>
    <radialGradient id="nebula1" cx="68%" cy="56%" r="55%">
      <stop offset="0%" stop-color="${c.bg3}" stop-opacity="0.46"/>
      <stop offset="60%" stop-color="${c.bg2}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${c.bg1}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="galClip"><rect x="0" y="64" width="840" height="256" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="320" rx="14" fill="${spec.palette.cardBg}"/>
  <text x="420" y="28" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="18" font-weight="700" fill="${c.textPrimary}">${safeName}</text>
  <text x="420" y="48" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" fill="${c.textSecondary}">${escapeXml(
    truncateText(input.bio || 'Building public repositories on GitHub', 64)
  )}</text>

  <g clip-path="url(#galClip)">
    <rect x="0" y="64" width="840" height="256" fill="${c.bg1}"/>
    <rect x="0" y="64" width="840" height="256" fill="url(#nebula1)"/>
    ${bgStars.join('')}
    ${links.join('')}
    ${starsSvg}
    <text x="34" y="96" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="130" font-family="ui-monospace, monospace" font-size="25" font-weight="800" fill="${c.textPrimary}">@${escapeXml(input.username)}</text>
    <text x="34" y="152" font-family="ui-monospace, monospace" font-size="12" fill="${c.secondaryAccent}">${input.stars.toLocaleString()} stars · ${input.repos} repositories</text>
    <text x="34" y="172" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="${spec.palette.textMuted}">Each star is a repository, sized by its stars.</text>
    <text x="34" y="202" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.2" fill="${c.accent}">LANGUAGES</text>
    ${legend}
  </g>
</svg>`;
}

function renderCommitMatrixHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const greens = spec.palette.heatmapLevels;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(`${input.username}:${input.events}:${input.stars}`);

  const specks: string[] = [];
  for (let i = 0; i < 28; i++) {
    const sx = (hashString(`${seed}:sp:${i}`) % 800) + 20;
    const sy = (hashString(`${seed}:sy:${i}`) % 230) + 15;
    specks.push(`<circle cx="${sx}" cy="${sy}" r="1.2" fill="${c.textSecondary}" opacity="${0.2 + (i % 3) * 0.15}"/>`);
  }

  const tiles: string[] = [];
  const realWeeks =
    input.contributionWeeks && input.contributionWeeks.length > 0
      ? input.contributionWeeks.slice(-17)
      : null;

  if (realWeeks) {
    for (let col = 0; col < realWeeks.length; col++) {
      const week = realWeeks[col] || [];
      for (let row = 0; row < 7; row++) {
        const level = Math.min(4, Math.max(0, week[row] ?? 0));
        const isPeak = level === 4;
        const fill = level === 0 ? greens[0] : isPeak ? c.secondaryAccent : greens[level];
        const x = 394 + col * 24;
        const y = 48 + row * 24;
        const anim =
          isPeak || level === 3
            ? `<animate attributeName="opacity" values="0.95;0.45;0.95" dur="${2.0 + ((col + row) % 3) * 0.6}s" repeatCount="indefinite"/>`
            : '';
        tiles.push(`<rect x="${x}" y="${y}" width="17" height="17" rx="3.5" fill="${fill}">${anim}</rect>`);
      }
    }
  } else {
    for (let col = 0; col < 22; col++) {
      for (let row = 0; row < 10; row++) {
        const distCenter = Math.abs(col - 9) * 0.7 + Math.abs(row - 4.5);
        const v = hashString(`${seed}:${col}:${row}`) % 16;
        const inCluster = distCenter < 4.4 || (col > 16 && row > 5 && v > 6);
        if (!inCluster && v < 12) continue;
        const isPeak = inCluster && v >= 13;
        const fill = isPeak ? c.secondaryAccent : greens[1 + (v % 4)];
        const x = 358 + col * 20;
        const y = 32 + row * 20;
        const anim =
          isPeak || v % 5 === 0
            ? `<animate attributeName="opacity" values="0.95;0.42;0.95" dur="${2.1 + ((col + row) % 3) * 0.7}s" repeatCount="indefinite"/>`
            : '';
        tiles.push(`<rect x="${x}" y="${y}" width="15" height="15" rx="3.5" fill="${fill}">${anim}</rect>`);
      }
    }
  }

  const latestCommit = escapeXml(truncateText(input.commits[0] || 'feat: ship continuous updates', 44));
  const summaryMetric =
    typeof input.totalContributions === 'number'
      ? `${input.totalContributions.toLocaleString()} contribs · ${input.bestStreak ?? 0}d streak · ★ ${input.stars}`
      : `${input.events} events · ${input.repos} repos · ★ ${input.stars}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="256" viewBox="0 0 840 256" role="img" aria-label="${escapeXml(spec.name)} for ${safeName}">
  <defs>
    <clipPath id="matClip"><rect x="0" y="0" width="840" height="256" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#matClip)">
    <rect x="0" y="0" width="840" height="256" fill="${c.bg1}"/>
    ${specks.join('')}
    ${tiles.join('')}
    <text x="34" y="48" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.6" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="90" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="28" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="116" font-family="ui-monospace, monospace" font-size="13" fill="${c.textSecondary}">@${escapeXml(input.username)}</text>
    <text x="34" y="168" font-family="ui-monospace, monospace" font-size="12" fill="${c.accent}">&gt; ${latestCommit}</text>
    <text x="34" y="216" font-family="ui-monospace, monospace" font-size="12" fill="${spec.palette.textMuted}">${escapeXml(summaryMetric)}</text>
  </g>
</svg>`;
}

function renderBentoDarkHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const bioLines = wrapTextLines(input.bio || 'Engineering public tools and libraries.', 42, 2);
  const topLang = input.languages[0]?.name || 'TypeScript';
  const topLangPct = input.languages[0]?.percentage ?? 100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="250" viewBox="0 0 840 250" role="img" aria-label="${escapeXml(spec.name)} showcase for ${safeName}">
  <rect x="0" y="0" width="840" height="250" rx="14" fill="${c.bg1}"/>
  <rect x="18" y="18" width="490" height="214" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="40" y="52" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
  <text x="40" y="92" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="28" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  <text x="40" y="116" font-family="ui-monospace, monospace" font-size="13" fill="${c.secondaryAccent}">@${escapeXml(input.username)}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="40" y="${152 + idx * 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
          line
        )}</text>`
    )
    .join('')}
  <text x="40" y="210" font-family="ui-monospace, monospace" font-size="12" fill="${spec.palette.textMuted}">${escapeXml(
    input.location || 'GitHub Open Source'
  )}</text>

  <rect x="524" y="18" width="298" height="100" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="546" y="48" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.2" fill="${spec.palette.textMuted}">PRIMARY LANGUAGE</text>
  <text x="546" y="82" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="${c.textPrimary}">${escapeXml(
    truncateText(topLang, 14)
  )}</text>
  <text x="800" y="82" text-anchor="end" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="${c.accent}">${topLangPct}%</text>

  <rect x="524" y="132" width="298" height="100" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="546" y="162" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.2" fill="${spec.palette.textMuted}">PUBLIC IMPACT</text>
  <text x="546" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">★ ${input.stars}</text>
  <text x="646" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.repos}</text>
  <text x="736" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.followers}</text>
  <text x="546" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">STARS</text>
  <text x="646" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">REPOS</text>
  <text x="736" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">FOLLOWERS</text>
</svg>`;
}

function renderRetroCrtHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const commits =
    input.commits.length > 0
      ? input.commits.slice(0, 3)
      : ['init: public workspace ready', 'feat: shipping verified builds'];

  const scanlines: string[] = [];
  for (let y = 0; y < 270; y += 6) {
    scanlines.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#000000" stroke-opacity="0.24" stroke-width="1"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="270" viewBox="0 0 840 270" role="img" aria-label="${escapeXml(spec.name)} terminal for ${safeName}">
  <defs>
    <clipPath id="crtClip"><rect x="0" y="0" width="840" height="270" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#crtClip)">
    <rect x="0" y="0" width="840" height="270" fill="${c.bg1}"/>
    <rect x="14" y="14" width="812" height="242" rx="10" fill="none" stroke="${spec.palette.cardBorder}" stroke-width="2"/>
    <text x="34" y="46" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12.5" fill="${c.secondaryAccent}">${escapeXml(
      input.username.toLowerCase()
    )}@github:~/$ neofetch --${escapeXml(spec.id)}</text>
    <text x="34" y="88" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="28" font-weight="700" fill="${c.accent}">${safeName}</text>
    <text x="34" y="114" font-family="ui-monospace, monospace" font-size="12.5" fill="${c.textSecondary}">REPOS: ${input.repos}  |  STARS: ${input.stars}  |  ${
      typeof input.totalContributions === 'number'
        ? `CONTRIBS (1Y): ${input.totalContributions}  |  STREAK: ${input.bestStreak ?? 0}d`
        : `EVENTS: ${input.events}  |  FOLLOWERS: ${input.followers}`
    }</text>
    <line x1="34" y1="132" x2="800" y2="132" stroke="${spec.palette.cardBorder}"/>
    ${commits
      .map(
        (cm, idx) =>
          `<text x="34" y="${160 + idx * 22}" font-family="ui-monospace, monospace" font-size="12.5" fill="${c.textPrimary}">&gt; ${escapeXml(
            truncateText(cm, 68)
          )}</text>`
      )
      .join('')}
    <text x="34" y="232" font-family="ui-monospace, monospace" font-size="12.5" fill="${c.accent}">$ status: ONLINE</text>
    <rect x="166" y="220" width="8" height="13" fill="${c.accent}">
      <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>
    </rect>
    ${scanlines.join('')}
  </g>
</svg>`;
}

function renderCircuitPcbHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 26));
  const langs = input.languages.slice(0, 4);
  const traces = [
    `M 540 0 V 58 L 580 98 H 840`,
    `M 580 0 V 38 L 620 78 H 840`,
    `M 520 270 V 212 L 560 172 H 840`,
    `M 640 270 V 225 L 680 185 H 840`,
    `M 0 218 H 320 L 352 250 H 520`,
  ];

  const chips = langs
    .map((l, idx) => {
      const cy = 62 + idx * 46;
      return `
        <rect x="612" y="${cy}" width="194" height="32" rx="6" fill="${c.bg1}" stroke="${c.accent}" stroke-opacity="0.5"/>
        ${renderTechIconSvg(l.name, 622, cy + 9, 14)}
        <text x="644" y="${cy + 20}" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="${c.textPrimary}">${escapeXml(truncateText(l.name, 14))}</text>
        <text x="794" y="${cy + 20}" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${c.accent}">${l.percentage}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="270" viewBox="0 0 840 270" role="img" aria-label="${escapeXml(spec.name)} schematic for ${safeName}">
  <defs>
    <clipPath id="pcbClip"><rect x="0" y="0" width="840" height="270" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#pcbClip)">
    <rect x="0" y="0" width="840" height="270" fill="${c.bg1}"/>
    <rect x="0" y="0" width="840" height="270" fill="${c.bg2}" opacity="0.35"/>
    ${traces.map((d) => `<path d="${d}" fill="none" stroke="${c.accent}" stroke-opacity="0.28" stroke-width="2"/>`).join('')}
    <circle cx="580" cy="98" r="4" fill="${c.secondaryAccent}"/>
    <circle cx="620" cy="78" r="4" fill="${c.accent}"/>
    <circle cx="560" cy="172" r="4" fill="${c.accent}"/>
    <circle cx="352" cy="250" r="4" fill="${c.secondaryAccent}"/>

    <text x="34" y="42" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.6" fill="${c.accent}">BUS // ${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="30" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="114" font-family="ui-monospace, monospace" font-size="13" fill="${c.secondaryAccent}">@${escapeXml(input.username)}${input.location ? ` · ${escapeXml(input.location)}` : ''}</text>
    <text x="34" y="150" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Hardware-grade code and verified open-source architecture.', 54)
    )}</text>

    <rect x="34" y="176" width="144" height="56" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="50" y="202" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="${c.textPrimary}">${input.repos}</text>
    <text x="50" y="220" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">REPOSITORIES</text>

    <rect x="190" y="176" width="144" height="56" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="206" y="202" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="${c.accent}">★ ${input.stars}</text>
    <text x="206" y="220" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">STARS</text>

    <rect x="346" y="176" width="180" height="56" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="362" y="202" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.followers
    ).toLocaleString()}</text>
    <text x="362" y="220" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'FOLLOWERS'
    }</text>

    <text x="612" y="44" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">ACTIVE STACK CHANNELS</text>
    ${chips}
  </g>
</svg>`;
}

function renderWaveMeshHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(input.username);

  const waves: string[] = [];
  for (let w = 0; w < 5; w++) {
    const baseY = 178 + w * 18;
    const amp = 22 + (w % 3) * 10;
    const phase = ((seed % 7) + w) * 0.6;
    const pts: string[] = [];
    for (let x = 0; x <= 840; x += 28) {
      const y = baseY + Math.sin(x / 85 + phase) * amp;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    const strokeCol = w % 2 === 0 ? c.accent : c.secondaryAccent;
    waves.push(
      `<path d="${pts.join(' ')}" fill="none" stroke="${strokeCol}" stroke-opacity="${(0.55 - w * 0.08).toFixed(2)}" stroke-width="2"/>`
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="270" viewBox="0 0 840 270" role="img" aria-label="${escapeXml(spec.name)} waveform for ${safeName}">
  <defs>
    <linearGradient id="waveBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <clipPath id="waveClip"><rect x="0" y="0" width="840" height="270" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#waveClip)">
    <rect x="0" y="0" width="840" height="270" fill="url(#waveBg)"/>
    ${waves.join('')}
    <text x="34" y="42" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.8" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="32" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="114" font-family="ui-monospace, monospace" font-size="13" fill="${c.secondaryAccent}">@${escapeXml(input.username)} · ${escapeXml(
      input.languages.slice(0, 3).map((l) => l.name).join(' · ') || 'Open Source'
    )}</text>
    <text x="34" y="142" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Shipping resilient software on GitHub.', 60)
    )}</text>
    <text x="804" y="88" text-anchor="end" font-family="ui-monospace, monospace" font-size="36" font-weight="800" fill="${c.accent}">${input.stars.toLocaleString()} ★</text>
    <text x="804" y="110" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${c.textSecondary}">${input.repos} REPOS · ${input.followers} FOLLOWERS</text>
  </g>
</svg>`;
}

function renderOrbitalHudHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const langs = input.languages.slice(0, 4);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="280" viewBox="0 0 840 280" role="img" aria-label="${escapeXml(spec.name)} HUD for ${safeName}">
  <defs>
    <clipPath id="hudClip"><rect x="0" y="0" width="840" height="280" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#hudClip)">
    <rect x="0" y="0" width="840" height="280" fill="${c.bg1}"/>
    <circle cx="660" cy="140" r="106" fill="${c.bg2}" fill-opacity="0.45" stroke="${c.accent}" stroke-opacity="0.3" stroke-dasharray="4 4"/>
    <circle cx="660" cy="140" r="76" fill="none" stroke="${c.secondaryAccent}" stroke-opacity="0.35"/>
    <circle cx="660" cy="140" r="46" fill="none" stroke="${c.accent}" stroke-opacity="0.45"/>
    <line x1="540" y1="140" x2="780" y2="140" stroke="${c.accent}" stroke-opacity="0.18"/>
    <line x1="660" y1="20" x2="660" y2="260" stroke="${c.accent}" stroke-opacity="0.18"/>
    <text x="660" y="136" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.repos
    ).toLocaleString()}</text>
    <text x="660" y="156" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.2" fill="${c.accent}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS' : 'REPOS'
    }</text>

    ${langs
      .map((l, idx) => {
        const angle = (idx * Math.PI) / 2 + 0.55;
        const ox = 660 + Math.cos(angle) * 76;
        const oy = 140 + Math.sin(angle) * 76;
        const lSpec = getTechStickerSpec(l.name);
        return `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="6" fill="#${lSpec.hex}" stroke="#f8fafc" stroke-width="1.2"/>`;
      })
      .join('')}

    <text x="34" y="42" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.6" fill="${c.accent}">ORBIT // ${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="30" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="114" font-family="ui-monospace, monospace" font-size="13" fill="${c.secondaryAccent}">@${escapeXml(input.username)}</text>
    <text x="34" y="150" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Telemetry-backed open source profile.', 52)
    )}</text>
    <text x="34" y="218" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="${c.textPrimary}">★ ${input.stars.toLocaleString()} STARS  ·  ${input.repos} REPOS  ·  ${input.followers} FOLLOWERS</text>
    <text x="34" y="242" font-family="ui-monospace, monospace" font-size="11.5" fill="${spec.palette.textMuted}">${escapeXml(
      langs.map((l) => `${l.name} ${l.percentage}%`).join(' · ') || 'Multi-language'
    )}</text>
  </g>
</svg>`;
}

function renderEditorialPosterHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const bioLines = wrapTextLines(input.bio || 'Software architecture & open-source engineering.', 48, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="260" viewBox="0 0 840 260" role="img" aria-label="${escapeXml(spec.name)} poster for ${safeName}">
  <rect x="0.5" y="0.5" width="839" height="259" rx="14" fill="${c.bg1}" stroke="${spec.palette.cardBorder}"/>
  <rect x="28" y="26" width="784" height="4" fill="${c.accent}"/>
  <text x="28" y="54" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="2" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())} · @${escapeXml(input.username.toUpperCase())}</text>
  <text x="812" y="54" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${spec.palette.textMuted}">${escapeXml(input.location || 'GITHUB FOLIO')}</text>

  <text x="28" y="108" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="38" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="28" y="${138 + idx * 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
          line
        )}</text>`
    )
    .join('')}

  <line x1="28" y1="186" x2="812" y2="186" stroke="${spec.palette.cardBorder}"/>
  <text x="28" y="218" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.textPrimary}">${input.repos.toLocaleString()}</text>
  <text x="28" y="236" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${spec.palette.textMuted}">REPOSITORIES</text>

  <text x="220" y="218" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.accent}">★ ${input.stars.toLocaleString()}</text>
  <text x="220" y="236" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${spec.palette.textMuted}">STARS</text>

  <text x="410" y="218" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.textPrimary}">${input.followers.toLocaleString()}</text>
  <text x="410" y="236" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${spec.palette.textMuted}">FOLLOWERS</text>

  <text x="812" y="218" text-anchor="end" font-family="ui-monospace, monospace" font-size="16" font-weight="700" fill="${c.secondaryAccent}">${escapeXml(
    input.languages[0]?.name || 'Engineering'
  )}</text>
  <text x="812" y="236" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${spec.palette.textMuted}">PRIMARY LANGUAGE</text>
</svg>`;
}

export function renderVisualThemeHeroSvg(input: VisualHeroInput): string {
  const spec = getVisualThemeSpec(input.theme);
  switch (spec.engine) {
    case 'pixel-room':
      return renderPixelRoomSvg({
        displayName: input.displayName || input.username,
        commits: input.commits,
        languages: input.languages.map((l) => l.name),
        weather: input.weather || 'clear-night',
        sceneId: input.theme,
        colors: {
          wallBg: spec.heroColors.bg1,
          stripeBg: spec.heroColors.bg2,
          trimBg: spec.heroColors.bg3,
          accent: spec.heroColors.accent,
          secondaryAccent: spec.heroColors.secondaryAccent,
          label: spec.name,
        },
      });
    case 'showcase-gradient':
      return renderShowcaseGradientHeroSvg(input, spec);
    case 'wow-ascii':
      return renderWowAsciiHeroSvg(input, spec);
    case 'contribution-city':
      return renderContributionCityHeroSvg(input, spec);
    case 'repo-galaxy':
      return renderRepoGalaxyHeroSvg(input, spec);
    case 'commit-matrix':
      return renderCommitMatrixHeroSvg(input, spec);
    case 'bento-dark':
      return renderBentoDarkHeroSvg(input, spec);
    case 'retro-crt':
      return renderRetroCrtHeroSvg(input, spec);
    case 'circuit-pcb':
      return renderCircuitPcbHeroSvg(input, spec);
    case 'wave-mesh':
      return renderWaveMeshHeroSvg(input, spec);
    case 'orbital-hud':
      return renderOrbitalHudHeroSvg(input, spec);
    case 'editorial-poster':
      return renderEditorialPosterHeroSvg(input, spec);
    default:
      return renderShowcaseGradientHeroSvg(input, spec);
  }
}
