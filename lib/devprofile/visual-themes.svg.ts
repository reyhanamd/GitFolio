import { VisualShowcaseTemplateId } from './schemas';
import { getTechStickerSpec } from './tech.stickers';
import { renderTechIconSvg } from './tech.icons.svg';
import {
  ThemeCardPalette,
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
  type VisualHeroInput,
  getVisualThemeSpec,
} from './visual-themes.catalog';
import { renderAnimeBattleHeroSvg } from './themes/anime-fights';
import { renderCartoonHeroSvg } from './themes/cartoon-universe';
import { renderMarvelHeroSvg } from './themes/marvel-heroes';

export type { VisualHeroInput };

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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} banner for ${safeName}">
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
    <clipPath id="scClip"><rect x="0" y="0" width="840" height="258" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="360" rx="14" fill="${spec.palette.cardBg}"/>
  <g clip-path="url(#scClip)">
    <rect x="0" y="0" width="840" height="258" fill="url(#showcaseBg)"/>
    <rect x="0" y="0" width="840" height="258" fill="url(#accentOrb)"/>
    <path d="M0 176 H840 M600 0 V258" stroke="${c.accent}" stroke-opacity="0.1" stroke-width="1"/>
    ${avatarEl}
    <text x="108" y="54" font-family="ui-monospace, monospace" font-size="12.5" font-weight="600" fill="${c.accent}">${safeHandle}</text>
    <text x="108" y="90" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="31" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    ${bioLines
      .map(
        (line, idx) =>
          `<text x="34" y="${132 + idx * 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
            line
          )}</text>`
      )
      .join('')}
    <g transform="translate(0, 26)">${pills}</g>
    <text x="802" y="116" text-anchor="end" font-family="ui-monospace, monospace" font-size="46" font-weight="800" fill="${c.accent}" opacity="0.28">${input.stars.toLocaleString()} ★</text>
    <text x="802" y="136" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.8" fill="${c.secondaryAccent}" opacity="0.72">TOTAL STARS</text>
    <text x="802" y="218" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" fill="${c.textSecondary}">${escapeXml(
      input.location || 'GitHub Open Source'
    )}</text>
  </g>
  <rect x="14" y="272" width="812" height="72" rx="10" fill="${c.bg1}" stroke="${spec.palette.cardBorder}"/>
  <line x1="210" y1="286" x2="210" y2="330" stroke="${spec.palette.cardBorder}"/>
  <line x1="420" y1="286" x2="420" y2="330" stroke="${spec.palette.cardBorder}"/>
  <line x1="630" y1="286" x2="630" y2="330" stroke="${spec.palette.cardBorder}"/>
  ${kpis
    .map(
      (k) => `
    <text x="${k.x}" y="305" text-anchor="middle" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="${c.textPrimary}">${escapeXml(
        k.val
      )}</text>
    <text x="${k.x}" y="325" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="${spec.palette.textMuted}">${k.label}</text>`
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
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" stroke="${c.grid}" stroke-opacity="0.55" stroke-width="1"/>`);
  }
  for (let y = 24; y < 360; y += 24) {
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
      `<text x="536" y="${84 + r * 12.5}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" letter-spacing="2.2" fill="${c.textSecondary}" opacity="${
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} 3D wordmark for ${escapeXml(
    input.displayName || input.username
  )}">
  <defs>
    <clipPath id="wowClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#wowClip)">
    <rect x="0" y="0" width="840" height="360" fill="${c.bg1}"/>
    ${gridLines.join('')}
    <text x="420" y="28" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="3.2" fill="${spec.palette.textMuted}">${escapeXml(spec.name.toUpperCase())} · ${safeHandle}</text>

    <circle cx="678" cy="184" r="118" fill="${c.bg2}" fill-opacity="0.55" stroke="${c.accent}" stroke-opacity="0.28" stroke-dasharray="3 4"/>
    <circle cx="678" cy="184" r="82" fill="none" stroke="${c.accent}" stroke-opacity="0.18"/>
    <line x1="556" y1="184" x2="800" y2="184" stroke="${c.accent}" stroke-opacity="0.14"/>
    <line x1="678" y1="60" x2="678" y2="308" stroke="${c.accent}" stroke-opacity="0.14"/>
    ${portraitRows.join('')}

    <text x="45" y="114" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.bg3}">${line1}</text>
    <text x="42" y="111" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.secondaryAccent}">${line1}</text>
    <text x="39" y="108" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.textPrimary}">${line1}</text>
    ${
      line2
        ? `<text x="45" y="160" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.bg3}">${line2}</text>
           <text x="42" y="157" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.secondaryAccent}">${line2}</text>
           <text x="39" y="154" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="42" font-weight="800" fill="${c.textPrimary}">${line2}</text>`
        : ''
    }

    <text x="40" y="204" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.accent}">${langsLine}</text>
    <text x="40" y="226" font-family="ui-monospace, monospace" font-size="12" fill="${spec.palette.textMuted}">${escapeXml(
      input.location || `@${input.username}`
    )}</text>
    <line x1="40" y1="252" x2="500" y2="252" stroke="${spec.palette.cardBorder}"/>

    <text x="40" y="288" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${input.repos.toLocaleString()}</text>
    <text x="40" y="310" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">REPOSITORIES</text>

    <text x="166" y="288" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${input.stars.toLocaleString()}</text>
    <text x="166" y="310" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">STARS</text>

    <text x="276" y="288" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.events
    ).toLocaleString()}</text>
    <text x="276" y="310" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'EVENTS'
    }</text>

    <text x="388" y="288" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${input.followers.toLocaleString()}</text>
    <text x="388" y="310" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">FOLLOWERS</text>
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} 3D skyline for ${safeName}">
  <defs>
    <linearGradient id="cityHeader" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <linearGradient id="citySky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <clipPath id="cityPanelClip"><rect x="0" y="114" width="840" height="246" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="360" rx="14" fill="${spec.palette.cardBg}"/>
  <rect x="0" y="0" width="840" height="86" rx="12" fill="url(#cityHeader)"/>
  <text x="28" y="32" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="${c.accent}">@${escapeXml(input.username)}</text>
  <text x="28" y="64" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="25" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  <text x="812" y="50" text-anchor="end" font-family="ui-monospace, monospace" font-size="28" font-weight="800" fill="${c.accent}" opacity="0.55">${input.stars.toLocaleString()} ★</text>
  <text x="812" y="68" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="${c.secondaryAccent}" opacity="0.72">TOTAL STARS</text>

  <text x="18" y="106" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="600" fill="${c.textSecondary}">The city I built this year · ${escapeXml(spec.name)}</text>

  <g clip-path="url(#cityPanelClip)">
    <rect x="0" y="114" width="840" height="246" fill="url(#citySky)"/>
    <g transform="translate(0, 22)">${towers.join('')}</g>
    <rect x="0" y="114" width="270" height="246" fill="url(#citySky)" opacity="0.78"/>
    <text x="28" y="154" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="28" y="198" font-family="ui-monospace, monospace" font-size="40" font-weight="800" fill="${c.textPrimary}">${cityMainMetric.toLocaleString()}</text>
    <text x="28" y="222" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.1" fill="${c.secondaryAccent}">${citySubLabel}</text>
    <text x="28" y="318" font-family="ui-monospace, monospace" font-size="12.5" fill="${c.textSecondary}">${input.repos} public repos · ${input.bestStreak ?? 0}d best streak</text>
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} constellation for ${safeName}">
  <defs>
    <radialGradient id="nebula1" cx="68%" cy="56%" r="55%">
      <stop offset="0%" stop-color="${c.bg3}" stop-opacity="0.46"/>
      <stop offset="60%" stop-color="${c.bg2}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${c.bg1}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="galClip"><rect x="0" y="68" width="840" height="292" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="360" rx="14" fill="${spec.palette.cardBg}"/>
  <text x="420" y="30" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="19" font-weight="700" fill="${c.textPrimary}">${safeName}</text>
  <text x="420" y="51" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" fill="${c.textSecondary}">${escapeXml(
    truncateText(input.bio || 'Building public repositories on GitHub', 64)
  )}</text>

  <g clip-path="url(#galClip)">
    <rect x="0" y="68" width="840" height="292" fill="${c.bg1}"/>
    <rect x="0" y="68" width="840" height="292" fill="url(#nebula1)"/>
    <g transform="translate(0, 18)">
      ${bgStars.join('')}
      ${links.join('')}
      ${starsSvg}
    </g>
    <text x="34" y="106" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="142" font-family="ui-monospace, monospace" font-size="26" font-weight="800" fill="${c.textPrimary}">@${escapeXml(input.username)}</text>
    <text x="34" y="166" font-family="ui-monospace, monospace" font-size="12" fill="${c.secondaryAccent}">${input.stars.toLocaleString()} stars · ${input.repos} repositories</text>
    <text x="34" y="186" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="${spec.palette.textMuted}">Each star is a repository, sized by its stars.</text>
    <text x="34" y="218" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.2" fill="${c.accent}">LANGUAGES</text>
    <g transform="translate(0, 18)">${legend}</g>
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} for ${safeName}">
  <defs>
    <clipPath id="matClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#matClip)">
    <rect x="0" y="0" width="840" height="360" fill="${c.bg1}"/>
    <g transform="translate(0, 48)">
      ${specks.join('')}
      ${tiles.join('')}
    </g>
    <text x="34" y="64" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.6" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="114" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="32" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="144" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.textSecondary}">@${escapeXml(input.username)}</text>
    <text x="34" y="220" font-family="ui-monospace, monospace" font-size="12.5" fill="${c.accent}">&gt; ${latestCommit}</text>
    <text x="34" y="290" font-family="ui-monospace, monospace" font-size="12.5" fill="${spec.palette.textMuted}">${escapeXml(summaryMetric)}</text>
  </g>
</svg>`;
}

function renderBentoDarkHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const bioLines = wrapTextLines(input.bio || 'Engineering public tools and libraries.', 42, 2);
  const topLang = input.languages[0]?.name || 'TypeScript';
  const topLangPct = input.languages[0]?.percentage ?? 100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} showcase for ${safeName}">
  <rect x="0" y="0" width="840" height="360" rx="14" fill="${c.bg1}"/>
  <rect x="20" y="22" width="490" height="316" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="44" y="64" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
  <text x="44" y="114" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="32" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  <text x="44" y="144" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.secondaryAccent}">@${escapeXml(input.username)}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="44" y="${192 + idx * 22}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14.5" fill="${c.textSecondary}">${escapeXml(
          line
        )}</text>`
    )
    .join('')}
  <text x="44" y="302" font-family="ui-monospace, monospace" font-size="12.5" fill="${spec.palette.textMuted}">${escapeXml(
    input.location || 'GitHub Open Source'
  )}</text>

  <rect x="526" y="22" width="294" height="150" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="548" y="58" font-family="ui-monospace, monospace" font-size="11" letter-spacing="1.2" fill="${spec.palette.textMuted}">PRIMARY LANGUAGE</text>
  <text x="548" y="112" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="26" font-weight="800" fill="${c.textPrimary}">${escapeXml(
    truncateText(topLang, 14)
  )}</text>
  <text x="798" y="112" text-anchor="end" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.accent}">${topLangPct}%</text>

  <rect x="526" y="188" width="294" height="150" rx="12" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
  <text x="548" y="224" font-family="ui-monospace, monospace" font-size="11" letter-spacing="1.2" fill="${spec.palette.textMuted}">PUBLIC IMPACT</text>
  <text x="548" y="274" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">★ ${input.stars}</text>
  <text x="650" y="274" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${input.repos}</text>
  <text x="740" y="274" font-family="ui-monospace, monospace" font-size="24" font-weight="700" fill="${c.textPrimary}">${input.followers}</text>
  <text x="548" y="298" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">STARS</text>
  <text x="650" y="298" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">REPOS</text>
  <text x="740" y="298" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">FOLLOWERS</text>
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
  for (let y = 0; y < 360; y += 6) {
    scanlines.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#000000" stroke-opacity="0.24" stroke-width="1"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} terminal for ${safeName}">
  <defs>
    <clipPath id="crtClip"><rect x="0" y="0" width="840" height="360" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#crtClip)">
    <rect x="0" y="0" width="840" height="360" fill="${c.bg1}"/>
    <rect x="16" y="16" width="808" height="328" rx="12" fill="none" stroke="${spec.palette.cardBorder}" stroke-width="2"/>
    <text x="38" y="54" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" fill="${c.secondaryAccent}">${escapeXml(
      input.username.toLowerCase()
    )}@github:~/$ neofetch --${escapeXml(spec.id)}</text>
    <text x="38" y="106" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="32" font-weight="700" fill="${c.accent}">${safeName}</text>
    <text x="38" y="138" font-family="ui-monospace, monospace" font-size="13" fill="${c.textSecondary}">REPOS: ${input.repos}  |  STARS: ${input.stars}  |  ${
      typeof input.totalContributions === 'number'
        ? `CONTRIBS (1Y): ${input.totalContributions}  |  STREAK: ${input.bestStreak ?? 0}d`
        : `EVENTS: ${input.events}  |  FOLLOWERS: ${input.followers}`
    }</text>
    <line x1="38" y1="160" x2="800" y2="160" stroke="${spec.palette.cardBorder}"/>
    ${commits
      .map(
        (cm, idx) =>
          `<text x="38" y="${198 + idx * 28}" font-family="ui-monospace, monospace" font-size="13" fill="${c.textPrimary}">&gt; ${escapeXml(
            truncateText(cm, 68)
          )}</text>`
      )
      .join('')}
    <text x="38" y="308" font-family="ui-monospace, monospace" font-size="13" fill="${c.accent}">$ status: ONLINE</text>
    <rect x="174" y="295" width="9" height="15" fill="${c.accent}">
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
    `M 540 0 V 78 L 580 120 H 840`,
    `M 580 0 V 48 L 620 92 H 840`,
    `M 520 360 V 280 L 560 236 H 840`,
    `M 640 360 V 300 L 680 256 H 840`,
    `M 0 288 H 320 L 352 328 H 520`,
  ];

  const chips = langs
    .map((l, idx) => {
      const cy = 96 + idx * 54;
      return `
        <rect x="612" y="${cy}" width="194" height="36" rx="6" fill="${c.bg1}" stroke="${c.accent}" stroke-opacity="0.5"/>
        ${renderTechIconSvg(l.name, 622, cy + 11, 14)}
        <text x="644" y="${cy + 22}" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="${c.textPrimary}">${escapeXml(truncateText(l.name, 14))}</text>
        <text x="794" y="${cy + 22}" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${c.accent}">${l.percentage}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} schematic for ${safeName}">
  <defs>
    <clipPath id="pcbClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#pcbClip)">
    <rect x="0" y="0" width="840" height="360" fill="${c.bg1}"/>
    <rect x="0" y="0" width="840" height="360" fill="${c.bg2}" opacity="0.35"/>
    ${traces.map((d) => `<path d="${d}" fill="none" stroke="${c.accent}" stroke-opacity="0.28" stroke-width="2"/>`).join('')}
    <circle cx="580" cy="120" r="4" fill="${c.secondaryAccent}"/>
    <circle cx="620" cy="92" r="4" fill="${c.accent}"/>
    <circle cx="560" cy="236" r="4" fill="${c.accent}"/>
    <circle cx="352" cy="328" r="4" fill="${c.secondaryAccent}"/>

    <text x="34" y="54" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.6" fill="${c.accent}">BUS // ${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="106" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="34" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="138" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.secondaryAccent}">@${escapeXml(input.username)}${input.location ? ` · ${escapeXml(input.location)}` : ''}</text>
    <text x="34" y="182" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Hardware-grade code and verified open-source architecture.', 54)
    )}</text>

    <rect x="34" y="232" width="144" height="68" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="50" y="264" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${input.repos}</text>
    <text x="50" y="284" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">REPOSITORIES</text>

    <rect x="190" y="232" width="144" height="68" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="206" y="264" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.accent}">★ ${input.stars}</text>
    <text x="206" y="284" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">STARS</text>

    <rect x="346" y="232" width="180" height="68" rx="8" fill="${spec.palette.cardBg}" stroke="${spec.palette.cardBorder}"/>
    <text x="362" y="264" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.followers
    ).toLocaleString()}</text>
    <text x="362" y="284" font-family="ui-monospace, monospace" font-size="9.5" fill="${spec.palette.textMuted}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'FOLLOWERS'
    }</text>

    <text x="612" y="72" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.4" fill="${spec.palette.textMuted}">ACTIVE STACK CHANNELS</text>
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
    const baseY = 236 + w * 22;
    const amp = 24 + (w % 3) * 11;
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} waveform for ${safeName}">
  <defs>
    <linearGradient id="waveBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <clipPath id="waveClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#waveClip)">
    <rect x="0" y="0" width="840" height="360" fill="url(#waveBg)"/>
    ${waves.join('')}
    <text x="34" y="54" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.8" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="108" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="36" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="140" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.secondaryAccent}">@${escapeXml(input.username)} · ${escapeXml(
      input.languages.slice(0, 3).map((l) => l.name).join(' · ') || 'Open Source'
    )}</text>
    <text x="34" y="174" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Shipping resilient software on GitHub.', 60)
    )}</text>
    <text x="804" y="108" text-anchor="end" font-family="ui-monospace, monospace" font-size="40" font-weight="800" fill="${c.accent}">${input.stars.toLocaleString()} ★</text>
    <text x="804" y="134" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" fill="${c.textSecondary}">${input.repos} REPOS · ${input.followers} FOLLOWERS</text>
  </g>
</svg>`;
}

function renderOrbitalHudHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const langs = input.languages.slice(0, 4);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} HUD for ${safeName}">
  <defs>
    <clipPath id="hudClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#hudClip)">
    <rect x="0" y="0" width="840" height="360" fill="${c.bg1}"/>
    <circle cx="660" cy="180" r="126" fill="${c.bg2}" fill-opacity="0.45" stroke="${c.accent}" stroke-opacity="0.3" stroke-dasharray="4 4"/>
    <circle cx="660" cy="180" r="90" fill="none" stroke="${c.secondaryAccent}" stroke-opacity="0.35"/>
    <circle cx="660" cy="180" r="54" fill="none" stroke="${c.accent}" stroke-opacity="0.45"/>
    <line x1="520" y1="180" x2="800" y2="180" stroke="${c.accent}" stroke-opacity="0.18"/>
    <line x1="660" y1="40" x2="660" y2="320" stroke="${c.accent}" stroke-opacity="0.18"/>
    <text x="660" y="176" text-anchor="middle" font-family="ui-monospace, monospace" font-size="24" font-weight="800" fill="${c.textPrimary}">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.repos
    ).toLocaleString()}</text>
    <text x="660" y="198" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.2" fill="${c.accent}">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS' : 'REPOS'
    }</text>

    ${langs
      .map((l, idx) => {
        const angle = (idx * Math.PI) / 2 + 0.55;
        const ox = 660 + Math.cos(angle) * 90;
        const oy = 180 + Math.sin(angle) * 90;
        const lSpec = getTechStickerSpec(l.name);
        return `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="7" fill="#${lSpec.hex}" stroke="#f8fafc" stroke-width="1.4"/>`;
      })
      .join('')}

    <text x="34" y="54" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.6" fill="${c.accent}">ORBIT // ${escapeXml(spec.name.toUpperCase())}</text>
    <text x="34" y="106" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="34" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
    <text x="34" y="138" font-family="ui-monospace, monospace" font-size="13.5" fill="${c.secondaryAccent}">@${escapeXml(input.username)}</text>
    <text x="34" y="182" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="14" fill="${c.textSecondary}">${escapeXml(
      truncateText(input.bio || 'Telemetry-backed open source profile.', 52)
    )}</text>
    <text x="34" y="274" font-family="ui-monospace, monospace" font-size="13.5" font-weight="700" fill="${c.textPrimary}">★ ${input.stars.toLocaleString()} STARS  ·  ${input.repos} REPOS  ·  ${input.followers} FOLLOWERS</text>
    <text x="34" y="302" font-family="ui-monospace, monospace" font-size="12" fill="${spec.palette.textMuted}">${escapeXml(
      langs.map((l) => `${l.name} ${l.percentage}%`).join(' · ') || 'Multi-language'
    )}</text>
  </g>
</svg>`;
}

function renderEditorialPosterHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const bioLines = wrapTextLines(input.bio || 'Software architecture & open-source engineering.', 52, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} poster for ${safeName}">
  <rect x="0.5" y="0.5" width="839" height="359" rx="14" fill="${c.bg1}" stroke="${spec.palette.cardBorder}"/>
  <rect x="28" y="32" width="784" height="5" fill="${c.accent}"/>
  <text x="28" y="68" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="2" fill="${c.accent}">${escapeXml(spec.name.toUpperCase())} · @${escapeXml(input.username.toUpperCase())}</text>
  <text x="812" y="68" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" fill="${spec.palette.textMuted}">${escapeXml(input.location || 'GITHUB FOLIO')}</text>

  <text x="28" y="144" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="44" font-weight="800" fill="${c.textPrimary}">${safeName}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="28" y="${182 + idx * 22}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="15" fill="${c.textSecondary}">${escapeXml(
          line
        )}</text>`
    )
    .join('')}

  <line x1="28" y1="254" x2="812" y2="254" stroke="${spec.palette.cardBorder}"/>
  <text x="28" y="294" font-family="ui-monospace, monospace" font-size="24" font-weight="800" fill="${c.textPrimary}">${input.repos.toLocaleString()}</text>
  <text x="28" y="316" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">REPOSITORIES</text>

  <text x="220" y="294" font-family="ui-monospace, monospace" font-size="24" font-weight="800" fill="${c.accent}">★ ${input.stars.toLocaleString()}</text>
  <text x="220" y="316" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">STARS</text>

  <text x="410" y="294" font-family="ui-monospace, monospace" font-size="24" font-weight="800" fill="${c.textPrimary}">${input.followers.toLocaleString()}</text>
  <text x="410" y="316" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">FOLLOWERS</text>

  <text x="812" y="294" text-anchor="end" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="${c.secondaryAccent}">${escapeXml(
    input.languages[0]?.name || 'Engineering'
  )}</text>
  <text x="812" y="316" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="${spec.palette.textMuted}">PRIMARY LANGUAGE</text>
</svg>`;
}

function renderAnimeHeroSvg(input: VisualHeroInput, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 22));
  const safeHandle = escapeXml(`@${input.username}`);
  const safeLoc = escapeXml(truncateText(input.location || spec.environment.worldLabel, 28));
  const safeBio = escapeXml(
    truncateText(input.bio || spec.environment.heroSubtitle || 'Shipping verified open-source code with precision.', 50)
  );
  const langs = input.languages.slice(0, 4);
  const hasContribs = typeof input.totalContributions === 'number';
  const fourthVal = hasContribs ? input.totalContributions ?? 0 : input.events;
  const fourthLabel = hasContribs ? 'CONTRIBS' : 'EVENTS';

  const avatarEl = input.avatarDataUri
    ? `<clipPath id="animeAvClip"><rect x="30" y="232" width="54" height="54" rx="10"/></clipPath>
       <rect x="28" y="230" width="58" height="58" rx="12" fill="#0f0c1d" stroke="${c.accent}" stroke-width="2"/>
       <image href="${input.avatarDataUri}" x="30" y="232" width="54" height="54" clip-path="url(#animeAvClip)" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="28" y="230" width="58" height="58" rx="12" fill="${c.bg2}" stroke="${c.accent}" stroke-width="2"/>
       <text x="57" y="267" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.accent}">${escapeXml(
         (input.username[0] || 'A').toUpperCase()
       )}</text>`;

  const langChips = langs
    .map((lang, idx) => {
      const lx = 30 + idx * 108;
      return `
        <rect x="${lx}" y="310" width="100" height="26" rx="6" fill="#0d0b18" fill-opacity="0.88" stroke="${c.accent}" stroke-opacity="0.45"/>
        ${renderTechIconSvg(lang.name, lx + 8, 316, 14)}
        <text x="${lx + 27}" y="327" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600" fill="#f8fafc">${escapeXml(
          truncateText(lang.name, 9)
        )}</text>`;
    })
    .join('');

  // Special bespoke vector anime scenes for manga, retro 90s OVA, Saiyan overdrive, & Grand Line
  const isManga = input.theme === 'anime-shonen-manga';
  const isRetroOva = input.theme === 'anime-retro-cel';
  const isSaiyan = input.theme === 'anime-saiyan-aura';
  const isPirate = input.theme === 'anime-pirate-horizon';

  let backdropMarkup = '';
  if (input.artworkDataUri && !isManga && !isRetroOva && !isSaiyan && !isPirate) {
    backdropMarkup = `<image href="${input.artworkDataUri}" x="0" y="0" width="840" height="360" preserveAspectRatio="xMidYMid slice"/>`;
  } else if (isManga) {
    const rays = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const x1 = 640 + Math.cos(a) * 90;
      const y1 = 150 + Math.sin(a) * 90;
      const x2 = 640 + Math.cos(a) * 420;
      const y2 = 150 + Math.sin(a) * 420;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f8fafc" stroke-opacity="0.16" stroke-width="${i % 2 === 0 ? 2 : 1}"/>`;
    }).join('');
    backdropMarkup = `
      <rect width="840" height="360" fill="#131318"/>
      <pattern id="mangaDots" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.1" fill="#f8fafc" fill-opacity="0.14"/>
      </pattern>
      <rect width="840" height="360" fill="url(#mangaDots)"/>
      ${rays}
      <polygon points="480,0 840,0 840,360 390,360" fill="#1f1f29" stroke="#f8fafc" stroke-width="2.5"/>
      <circle cx="660" cy="148" r="88" fill="#e11d48" fill-opacity="0.9"/>
      <text x="660" y="162" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="900" fill="#131318">開</text>
      <rect x="752" y="24" width="54" height="54" rx="4" fill="none" stroke="#e11d48" stroke-width="3"/>
      <text x="779" y="59" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#e11d48">印</text>
    `;
  } else if (isRetroOva) {
    const cityBars = [
      [34, 150, 48, 210], [88, 120, 62, 240], [156, 168, 44, 192],
      [548, 138, 58, 222], [614, 96, 68, 264], [690, 144, 52, 216], [750, 118, 66, 242],
    ]
      .map(
        ([bx, by, bw, bh]) =>
          `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#140f26"/>` +
          `<rect x="${bx + 12}" y="${by + 20}" width="8" height="8" fill="#fde047" opacity="0.85"/>` +
          `<rect x="${bx + 26}" y="${by + 44}" width="8" height="8" fill="#fb7185" opacity="0.75"/>`
      )
      .join('');
    backdropMarkup = `
      <defs>
        <linearGradient id="ovaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="55%" stop-color="#6d28d9"/>
          <stop offset="100%" stop-color="#f43f5e"/>
        </linearGradient>
      </defs>
      <rect width="840" height="360" fill="url(#ovaSky)"/>
      <circle cx="420" cy="184" r="96" fill="#fda4af" fill-opacity="0.88"/>
      <rect x="315" y="168" width="210" height="6" fill="#4c1d95" fill-opacity="0.45"/>
      <rect x="315" y="186" width="210" height="8" fill="#4c1d95" fill-opacity="0.45"/>
      ${cityBars}
      <text x="808" y="38" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#fde047">● OVA REC 1994 // 24FPS</text>
    `;
  } else if (isSaiyan) {
    backdropMarkup = `
      <defs>
        <linearGradient id="saiyanSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#090717"/>
          <stop offset="55%" stop-color="#1e163d"/>
          <stop offset="100%" stop-color="#4d3211"/>
        </linearGradient>
        <radialGradient id="kiCore" cx="72%" cy="48%" r="48%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.88"/>
          <stop offset="45%" stop-color="#facc15" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#facc15" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="840" height="360" fill="url(#saiyanSky)"/>
      <rect width="840" height="360" fill="url(#kiCore)"/>
      <polygon points="490,360 610,165 735,360" fill="#18112b" opacity="0.85"/>
      <polygon points="620,360 760,120 840,260 840,360" fill="#110c21"/>
      <path d="M585 280 L615 190 L602 186 L635 90 L618 162 L636 168 L595 280 Z" fill="#fef08a" opacity="0.92"/>
      <path d="M685 250 L712 162 L696 158 L728 72 L716 144 L734 150 L692 250 Z" fill="#38bdf8" opacity="0.82"/>
      <path d="M520 340 Q605 110 690 340" fill="none" stroke="#facc15" stroke-width="3" stroke-opacity="0.6"/>
      <path d="M548 340 Q605 148 662 340" fill="none" stroke="#fef08a" stroke-width="2" stroke-opacity="0.7"/>
    `;
  } else if (isPirate) {
    backdropMarkup = `
      <defs>
        <linearGradient id="grandLineSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="52%" stop-color="#7f1d1d"/>
          <stop offset="82%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#fbbf24"/>
        </linearGradient>
      </defs>
      <rect width="840" height="360" fill="url(#grandLineSky)"/>
      <circle cx="635" cy="186" r="78" fill="#fde047" fill-opacity="0.88"/>
      <path d="M0 245 Q140 218 280 245 T560 245 T840 245 L840 360 L0 360 Z" fill="#0b1324" opacity="0.94"/>
      <path d="M0 278 Q120 258 240 278 T480 278 T720 278 T840 278 L840 360 L0 360 Z" fill="#172542" opacity="0.75"/>
      <path d="M590 218 L725 218 L705 246 L608 246 Z" fill="#090d16"/>
      <line x1="658" y1="108" x2="658" y2="218" stroke="#090d16" stroke-width="4"/>
      <path d="M662 118 Q712 162 664 202 Z" fill="#fffbeb" opacity="0.9"/>
      <path d="M622 140 Q654 168 624 202 Z" fill="#fef3c7" opacity="0.85"/>
    `;
  } else {
    backdropMarkup = `
      <defs>
        <linearGradient id="animeFallbackSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c.bg1}"/>
          <stop offset="55%" stop-color="${c.bg2}"/>
          <stop offset="100%" stop-color="${c.bg3}"/>
        </linearGradient>
      </defs>
      <rect width="840" height="360" fill="url(#animeFallbackSky)"/>
      <circle cx="670" cy="118" r="78" fill="${c.accent}" fill-opacity="0.28"/>
    `;
  }

  // Drifting cel particles tuned per anime character/world
  const particles =
    input.theme === 'anime-akiba-night'
      ? Array.from({ length: 14 }, (_, i) => {
          const rx = 40 + i * 56;
          const ry = (i * 41) % 210;
          return `<rect x="${rx}" y="${ry}" width="2" height="16" fill="#bae6fd" opacity="0.45"><animate attributeName="y" values="${ry};${ry + 160};${ry}" dur="${1.1 + (i % 3) * 0.25}s" repeatCount="indefinite"/></rect>`;
        }).join('')
      : input.theme === 'anime-gojo-void' || input.theme === 'anime-shadow-monarch'
      ? Array.from({ length: 10 }, (_, i) => {
          const px = 85 + i * 74;
          const py = 46 + (i % 4) * 34;
          const pColor = input.theme === 'anime-gojo-void' ? '#38bdf8' : '#a78bfa';
          return `<circle cx="${px}" cy="${py}" r="3.2" fill="${pColor}" opacity="0.75"><animate attributeName="cy" values="${py};${py - 32};${py}" dur="${3.2 + (i % 3) * 0.7}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.85;0.2;0.85" dur="${3.2 + (i % 3) * 0.7}s" repeatCount="indefinite"/></circle>`;
        }).join('')
      : Array.from({ length: 10 }, (_, i) => {
          const px = 70 + i * 78;
          const py = 24 + (i % 4) * 32;
          const pColor =
            input.theme === 'anime-crimson-moon' ||
            input.theme === 'anime-obito-moon' ||
            input.theme === 'anime-flame-slayer'
              ? '#fb923c'
              : input.theme === 'anime-naruto-shinobi' ||
                input.theme === 'anime-baki-arena' ||
                input.theme === 'anime-saiyan-aura'
              ? '#fde047'
              : '#fbcfe8';
          return `<ellipse cx="${px}" cy="${py}" rx="4" ry="2.5" fill="${pColor}" opacity="0.82"><animate attributeName="cy" values="${py};${py + 210};${py}" dur="${5 + (i % 4)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${px};${px + 38};${px}" dur="${5 + (i % 4)}s" repeatCount="indefinite"/></ellipse>`;
        }).join('');

  const badgeText = spec.name.toUpperCase();
  const badgeW = Math.max(198, Math.min(392, Math.round(badgeText.length * 7.6 + 34)));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(spec.name)} anime card for ${safeName}">
  <defs>
    <clipPath id="animeFrameClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
    <linearGradient id="animeScrimBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090714" stop-opacity="0.06"/>
      <stop offset="48%" stop-color="#090714" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#090714" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="animeScrimLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#090714" stop-opacity="0.68"/>
      <stop offset="62%" stop-color="#090714" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#090714" stop-opacity="0.0"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#animeFrameClip)">
    ${backdropMarkup}
    <rect width="840" height="360" fill="url(#animeScrimLeft)"/>
    <rect width="840" height="360" fill="url(#animeScrimBottom)"/>
    ${particles}

    <!-- Top-Left Studio Scene Badge (dynamically sized to character title) -->
    <rect x="26" y="20" width="${badgeW}" height="26" rx="6" fill="#090714" fill-opacity="0.82" stroke="${c.accent}" stroke-opacity="0.72" stroke-width="1.2"/>
    <text x="38" y="37" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="${c.accent}">${escapeXml(
      badgeText
    )}</text>

    <!-- Crisp Cel Frame Border -->
    <rect x="10" y="10" width="820" height="340" rx="10" fill="none" stroke="#f8fafc" stroke-opacity="0.22" stroke-width="1.5"/>

    <!-- Bottom-Left Developer Plate -->
    ${avatarEl}
    <text x="100" y="248" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="${c.accent}">${safeHandle}  ·  ${safeLoc}</text>
    <text x="100" y="276" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="25" font-weight="800" fill="#ffffff">${safeName}</text>
    <text x="100" y="297" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="#e2e8f0">${safeBio}</text>

    ${langChips}

    <!-- Bottom-Right Compact KPI Strip -->
    <rect x="520" y="272" width="294" height="64" rx="10" fill="#090714" fill-opacity="0.84" stroke="${c.accent}" stroke-opacity="0.45"/>
    <line x1="618" y1="284" x2="618" y2="324" stroke="#ffffff" stroke-opacity="0.14"/>
    <line x1="716" y1="284" x2="716" y2="324" stroke="#ffffff" stroke-opacity="0.14"/>

    <text x="569" y="302" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="800" fill="#ffffff">${input.repos.toLocaleString()}</text>
    <text x="569" y="319" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" letter-spacing="1" fill="#cbd5e1">REPOS</text>

    <text x="667" y="302" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="800" fill="${c.accent}">★ ${input.stars.toLocaleString()}</text>
    <text x="667" y="319" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" letter-spacing="1" fill="#cbd5e1">STARS</text>

    <text x="765" y="302" text-anchor="middle" font-family="ui-monospace, monospace" font-size="18" font-weight="800" fill="#ffffff">${fourthVal.toLocaleString()}</text>
    <text x="765" y="319" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" letter-spacing="1" fill="#cbd5e1">${fourthLabel}</text>
  </g>
</svg>`;
}

export function renderVisualThemeHeroSvg(
  input: VisualHeroInput<VisualShowcaseTemplateId>
): string {
  const spec = getVisualThemeSpec(input.theme);
  switch (spec.engine) {
    case 'anime-scene':
      return renderAnimeHeroSvg(input, spec);
    case 'anime-battle':
      return renderAnimeBattleHeroSvg(input, spec);
    case 'cartoon-scene':
      return renderCartoonHeroSvg(input, spec);
    case 'marvel-scene':
      return renderMarvelHeroSvg(input, spec);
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
