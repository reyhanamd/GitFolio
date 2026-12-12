import { VisualShowcaseTemplateId } from './schemas';
import { getTechStickerSpec } from './tech.stickers';
import {
  DEFAULT_PIXEL_PALETTE,
  ThemeCardPalette,
  escapeXml,
  hashString,
  renderAvatarPixelGridSvg,
  truncateText,
  wrapTextLines,
} from './pixel-studio.svg';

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
}

export const THEME_CARD_PALETTES: Record<VisualShowcaseTemplateId, ThemeCardPalette> = {
  'pixel-studio': DEFAULT_PIXEL_PALETTE,
  'showcase-gradient': {
    cardBg: '#0b1622',
    cardBorder: '#163442',
    accent: '#2dd4bf',
    textPrimary: '#f0fdfa',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    heatmapLevels: ['#10202e', '#115e59', '#0d9488', '#14b8a6', '#2dd4bf'],
  },
  'wow-ascii': {
    cardBg: '#090e1a',
    cardBorder: '#1e293b',
    accent: '#38bdf8',
    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    heatmapLevels: ['#111827', '#0c4a6e', '#0284c7', '#38bdf8', '#7dd3fc'],
  },
  'contribution-city': {
    cardBg: '#081818',
    cardBorder: '#143836',
    accent: '#34d399',
    textPrimary: '#ecfdf5',
    textSecondary: '#9ca3af',
    textMuted: '#6b7280',
    heatmapLevels: ['#0e2221', '#065f46', '#059669', '#10b981', '#34d399'],
  },
  'repo-galaxy': {
    cardBg: '#090b1a',
    cardBorder: '#24294a',
    accent: '#818cf8',
    textPrimary: '#eef2ff',
    textSecondary: '#a5b4fc',
    textMuted: '#6366f1',
    heatmapLevels: ['#13172e', '#312e81', '#4338ca', '#6366f1', '#a5b4fc'],
  },
  'commit-matrix': {
    cardBg: '#090f12',
    cardBorder: '#1a2e25',
    accent: '#4ade80',
    textPrimary: '#f0fdf4',
    textSecondary: '#86efac',
    textMuted: '#4b6b58',
    heatmapLevels: ['#111c17', '#14532d', '#15803d', '#22c55e', '#4ade80'],
  },
  'bento-dark': {
    cardBg: '#11121d',
    cardBorder: '#27293d',
    accent: '#c084fc',
    textPrimary: '#faf5ff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    heatmapLevels: ['#181928', '#581c87', '#7e22ce', '#a855f7', '#d8b4fe'],
  },
  'retro-crt': {
    cardBg: '#0a110b',
    cardBorder: '#263826',
    accent: '#fbbf24',
    textPrimary: '#fef3c7',
    textSecondary: '#a7f3d0',
    textMuted: '#6b8e6e',
    heatmapLevels: ['#121f14', '#365314', '#65a30d', '#eab308', '#fde047'],
  },
};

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

export const THEME_PASTE_CONFIGS: Record<VisualShowcaseTemplateId, ThemePasteConfig> = {
  'pixel-studio': {
    capsuleColors: '0:0d1117,100:161b26',
    accentHex: '3fb950',
    typingColor: '4ADE80',
    typingBg: '0D1117',
    chartColor: '39d353',
    badgeLabelBg: '0d1117',
    badgeValueBg: '11161f',
    tagline: 'Pixel Studio',
  },
  'showcase-gradient': {
    capsuleColors: '0:07131d,55:0d2c3a,100:115e59',
    accentHex: '2dd4bf',
    typingColor: '2DD4BF',
    typingBg: '07131D',
    chartColor: '14b8a6',
    badgeLabelBg: '07131d',
    badgeValueBg: '0b1d2b',
    tagline: 'Showcase Pro',
  },
  'wow-ascii': {
    capsuleColors: '0:070b14,100:0f172a',
    accentHex: '38bdf8',
    typingColor: '38BDF8',
    typingBg: '070B14',
    chartColor: '38bdf8',
    badgeLabelBg: '070b14',
    badgeValueBg: '0f172a',
    tagline: 'Wow Profile',
  },
  'contribution-city': {
    capsuleColors: '0:061317,100:0c332d',
    accentHex: '34d399',
    typingColor: '34D399',
    typingBg: '061317',
    chartColor: '10b981',
    badgeLabelBg: '061317',
    badgeValueBg: '0b2220',
    tagline: 'Contribution City',
  },
  'repo-galaxy': {
    capsuleColors: '0:050711,60:141838,100:1e1b4b',
    accentHex: '818cf8',
    typingColor: 'A5B4FC',
    typingBg: '050711',
    chartColor: '6366f1',
    badgeLabelBg: '050711',
    badgeValueBg: '0f132e',
    tagline: 'Repo Galaxy',
  },
  'commit-matrix': {
    capsuleColors: '0:060b0e,100:0b2416',
    accentHex: '4ade80',
    typingColor: '4ADE80',
    typingBg: '060B0E',
    chartColor: '22c55e',
    badgeLabelBg: '060b0e',
    badgeValueBg: '0c1912',
    tagline: 'Commit Matrix',
  },
  'bento-dark': {
    capsuleColors: '0:0b0c14,100:24123b',
    accentHex: 'c084fc',
    typingColor: 'C084FC',
    typingBg: '0B0C14',
    chartColor: 'a855f7',
    badgeLabelBg: '0b0c14',
    badgeValueBg: '141626',
    tagline: 'Bento Grid',
  },
  'retro-crt': {
    capsuleColors: '0:070d08,100:162614',
    accentHex: 'fbbf24',
    typingColor: 'FBBF24',
    typingBg: '070D08',
    chartColor: 'eab308',
    badgeLabelBg: '070d08',
    badgeValueBg: '101a11',
    tagline: 'Retro CRT',
  },
};

function renderShowcaseGradientHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const safeHandle = escapeXml(`@${input.username}`);
  const bioLines = wrapTextLines(input.bio || 'Software builder shipping public work on GitHub.', 52, 2);
  const langs = input.languages.slice(0, 4);

  const pills = langs
    .map((lang, idx) => {
      const spec = getTechStickerSpec(lang.name);
      const px = 34 + idx * 124;
      return `
        <rect x="${px}" y="170" width="114" height="28" rx="6" fill="#091d28" stroke="#1e4959"/>
        <circle cx="${px + 14}" cy="184" r="4" fill="#${spec.hex}"/>
        <text x="${px + 25}" y="188" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="#e2e8f0">${escapeXml(
          truncateText(lang.name, 11)
        )}</text>`;
    })
    .join('');

  const avatarEl = input.avatarDataUri
    ? `<clipPath id="avClip"><rect x="34" y="34" width="58" height="58" rx="12"/></clipPath>
       <image href="${input.avatarDataUri}" x="34" y="34" width="58" height="58" clip-path="url(#avClip)" preserveAspectRatio="xMidYMid slice"/>`
    : input.avatarPixelGrid && input.avatarPixelGrid.length > 0
    ? renderAvatarPixelGridSvg(input.avatarPixelGrid, 34, 34, 58, 12)
    : `<rect x="34" y="34" width="58" height="58" rx="12" fill="#133845" stroke="#2dd4bf" stroke-width="1.5"/>
       <text x="63" y="71" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#2dd4bf">${escapeXml(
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="310" viewBox="0 0 840 310" role="img" aria-label="Showcase Pro banner for ${safeName}">
  <defs>
    <linearGradient id="showcaseBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060e17"/>
      <stop offset="55%" stop-color="#0b2230"/>
      <stop offset="100%" stop-color="#0f4c4c"/>
    </linearGradient>
    <radialGradient id="tealOrb" cx="85%" cy="24%" r="50%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="scClip"><rect x="0" y="0" width="840" height="222" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="310" rx="14" fill="#070c14"/>
  <g clip-path="url(#scClip)">
    <rect x="0" y="0" width="840" height="222" fill="url(#showcaseBg)"/>
    <rect x="0" y="0" width="840" height="222" fill="url(#tealOrb)"/>
    <path d="M0 156 H840 M600 0 V222" stroke="#2dd4bf" stroke-opacity="0.09" stroke-width="1"/>
    ${avatarEl}
    <text x="108" y="54" font-family="ui-monospace, monospace" font-size="12.5" font-weight="600" fill="#2dd4bf">${safeHandle}</text>
    <text x="108" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="30" font-weight="800" fill="#f8fafc">${safeName}</text>
    ${bioLines
      .map(
        (line, idx) =>
          `<text x="34" y="${126 + idx * 19}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="#cbd5e1">${escapeXml(
            line
          )}</text>`
      )
      .join('')}
    ${pills}
    <text x="802" y="108" text-anchor="end" font-family="ui-monospace, monospace" font-size="46" font-weight="800" fill="#2dd4bf" opacity="0.28">${input.stars.toLocaleString()} ★</text>
    <text x="802" y="128" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.8" fill="#5eead4" opacity="0.72">TOTAL STARS</text>
    <text x="802" y="192" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" fill="#94a3b8">${escapeXml(
      input.location || 'GitHub Open Source'
    )}</text>
  </g>
  <!-- Bottom 4-column hairline KPI strip matching Showcase card -->
  <rect x="12" y="234" width="816" height="64" rx="10" fill="#0b131f" stroke="#182738"/>
  <line x1="210" y1="246" x2="210" y2="286" stroke="#1e293b"/>
  <line x1="420" y1="246" x2="420" y2="286" stroke="#1e293b"/>
  <line x1="630" y1="246" x2="630" y2="286" stroke="#1e293b"/>
  ${kpis
    .map(
      (k) => `
    <text x="${k.x}" y="264" text-anchor="middle" font-family="ui-monospace, monospace" font-size="19" font-weight="700" fill="#f8fafc">${escapeXml(
        k.val
      )}</text>
    <text x="${k.x}" y="283" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="#64748b">${k.label}</text>`
    )
    .join('')}
</svg>`;
}

function renderWowAsciiHeroSvg(input: VisualHeroInput): string {
  const nameWords = (input.displayName || input.username).toUpperCase().trim().split(/\s+/);
  const line1 = escapeXml(truncateText(nameWords[0] || input.username.toUpperCase(), 14));
  const line2 =
    nameWords.length > 1 ? escapeXml(truncateText(nameWords.slice(1).join(' '), 14)) : '';
  const safeHandle = escapeXml(input.username.toUpperCase());
  const seed = hashString(input.username.toLowerCase());

  // Fine blueprint grid
  const gridLines: string[] = [];
  for (let x = 24; x < 840; x += 24) {
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="310" stroke="#131c2e" stroke-width="1"/>`);
  }
  for (let y = 24; y < 310; y += 24) {
    gridLines.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#131c2e" stroke-width="1"/>`);
  }

  // Dense multi-shade ASCII / dot-matrix silhouette portrait
  const portraitRows: string[] = [];
  const rows = 18;
  const cols = 22;
  for (let r = 0; r < rows; r++) {
    let rowStr = '';
    for (let c = 0; c < cols; c++) {
      const dx = (c - (cols - 1) / 2) / (cols / 2);
      const dy = (r - 6.6) / 6.2;
      const headDist = Math.sqrt(dx * dx * 1.15 + dy * dy);
      const inNeck = r >= 12 && r <= 14 && Math.abs(dx) < 0.28;
      const inShoulders = r >= 14 && Math.abs(dx) < 0.92 - (17 - r) * 0.1;

      if (headDist < 0.68 || inNeck || inShoulders) {
        const isHair = headDist < 0.68 && dy < -0.25;
        const isEyeBand = headDist < 0.56 && Math.abs(dy + 0.05) < 0.14 && Math.abs(dx) > 0.14 && Math.abs(dx) < 0.44;
        const n = ((seed >> ((r * 3 + c) % 16)) + r * 7 + c * 11) % 3;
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
      `<text x="536" y="${64 + r * 12.5}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" letter-spacing="2.2" fill="#94a3b8" opacity="${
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="310" viewBox="0 0 840 310" role="img" aria-label="Wow Profile 3D wordmark and ASCII portrait for ${escapeXml(
    input.displayName || input.username
  )}">
  <defs>
    <clipPath id="wowClip"><rect x="0" y="0" width="840" height="310" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#wowClip)">
    <rect x="0" y="0" width="840" height="310" fill="#070b14"/>
    ${gridLines.join('')}
    <text x="420" y="24" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" letter-spacing="3.2" fill="#64748b">WOW PROFILE · ${safeHandle} · LIVE</text>

    <!-- Radar circle behind ASCII portrait -->
    <circle cx="678" cy="158" r="112" fill="#0b1324" fill-opacity="0.55" stroke="#38bdf8" stroke-opacity="0.24" stroke-dasharray="3 4"/>
    <circle cx="678" cy="158" r="78" fill="none" stroke="#38bdf8" stroke-opacity="0.16"/>
    <line x1="556" y1="158" x2="800" y2="158" stroke="#38bdf8" stroke-opacity="0.12"/>
    <line x1="678" y1="38" x2="678" y2="278" stroke="#38bdf8" stroke-opacity="0.12"/>
    ${portraitRows.join('')}

    <!-- 3D Extruded Stacked Wordmark -->
    <text x="45" y="102" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#0c4a6e">${line1}</text>
    <text x="42" y="99" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#0284c7">${line1}</text>
    <text x="39" y="96" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#f8fafc">${line1}</text>
    ${
      line2
        ? `<text x="45" y="146" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#0c4a6e">${line2}</text>
           <text x="42" y="143" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#0284c7">${line2}</text>
           <text x="39" y="140" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="40" font-weight="800" fill="#f8fafc">${line2}</text>`
        : ''
    }

    <text x="40" y="182" font-family="ui-monospace, monospace" font-size="13" fill="#38bdf8">${langsLine}</text>
    <text x="40" y="202" font-family="ui-monospace, monospace" font-size="11.5" fill="#64748b">${escapeXml(
      input.location || `@${input.username}`
    )}</text>
    <line x1="40" y1="224" x2="500" y2="224" stroke="#1e293b"/>

    <text x="40" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#f8fafc">${input.repos.toLocaleString()}</text>
    <text x="40" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="#64748b">REPOSITORIES</text>

    <text x="166" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#f8fafc">${input.stars.toLocaleString()}</text>
    <text x="166" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="#64748b">STARS</text>

    <text x="276" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#f8fafc">${(
      typeof input.totalContributions === 'number' ? input.totalContributions : input.events
    ).toLocaleString()}</text>
    <text x="276" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="#64748b">${
      typeof input.totalContributions === 'number' ? 'CONTRIBS (1Y)' : 'EVENTS'
    }</text>

    <text x="388" y="254" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#f8fafc">${input.followers.toLocaleString()}</text>
    <text x="388" y="274" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.4" fill="#64748b">FOLLOWERS</text>
  </g>
</svg>`;
}

function renderContributionCityHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(`${input.username}:${input.repos}:${input.stars}:${input.events}`);

  // Top compact identity header + "The city I built this year" + 3D Isometric emerald skyline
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
        // Sum two calendar days per isometric depth band so all 7 weekdays influence the tower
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

      const topColor = baseH > 88 ? '#a7f3d0' : baseH > 58 ? '#5eead4' : '#2dd4bf';
      const leftColor = baseH > 88 ? '#34d399' : baseH > 58 ? '#10b981' : '#0d9488';
      const rightColor = baseH > 88 ? '#065f46' : baseH > 58 ? '#115e59' : '#042f2e';

      towers.push(
        `<g>` +
          `<polygon points="${cx},${topY} ${cx + dx},${topY + dy} ${cx},${topY + dy * 2} ${cx - dx},${topY + dy}" fill="${topColor}" stroke="#062822" stroke-width="0.6"/>` +
          `<polygon points="${cx - dx},${topY + dy} ${cx},${topY + dy * 2} ${cx},${cy + dy * 2} ${cx - dx},${cy + dy}" fill="${leftColor}" stroke="#062822" stroke-width="0.6"/>` +
          `<polygon points="${cx},${topY + dy * 2} ${cx + dx},${topY + dy} ${cx + dx},${cy + dy} ${cx},${cy + dy * 2}" fill="${rightColor}" stroke="#062822" stroke-width="0.6"/>` +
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="320" viewBox="0 0 840 320" role="img" aria-label="Contribution City 3D skyline for ${safeName}">
  <defs>
    <linearGradient id="cityHeader" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#07131d"/>
      <stop offset="100%" stop-color="#0f4746"/>
    </linearGradient>
    <linearGradient id="citySky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#071a1c"/>
      <stop offset="100%" stop-color="#0e3b35"/>
    </linearGradient>
    <clipPath id="cityPanelClip"><rect x="0" y="108" width="840" height="212" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="320" rx="14" fill="#060e14"/>
  <!-- Top compact header strip -->
  <rect x="0" y="0" width="840" height="82" rx="12" fill="url(#cityHeader)"/>
  <text x="28" y="30" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="#2dd4bf">@${escapeXml(input.username)}</text>
  <text x="28" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#f8fafc">${safeName}</text>
  <text x="812" y="48" text-anchor="end" font-family="ui-monospace, monospace" font-size="28" font-weight="800" fill="#34d399" opacity="0.5">${input.stars.toLocaleString()} ★</text>
  <text x="812" y="65" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.4" fill="#99f6e4" opacity="0.7">TOTAL STARS</text>

  <text x="14" y="101" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" font-weight="600" fill="#94a3b8">The city I built this year</text>

  <!-- 3D Isometric City Panel -->
  <g clip-path="url(#cityPanelClip)">
    <rect x="0" y="108" width="840" height="212" fill="url(#citySky)"/>
    ${towers.join('')}
    <rect x="0" y="108" width="265" height="212" fill="url(#citySky)" opacity="0.78"/>
    <text x="28" y="142" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="#6ee7b7">CONTRIBUTION CITY</text>
    <text x="28" y="182" font-family="ui-monospace, monospace" font-size="38" font-weight="800" fill="#ecfdf5">${cityMainMetric.toLocaleString()}</text>
    <text x="28" y="204" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.1" fill="#99f6e4">${citySubLabel}</text>
    <text x="28" y="284" font-family="ui-monospace, monospace" font-size="12" fill="#a7f3d0">${input.repos} public repos · ${input.bestStreak ?? 0}d best streak</text>
  </g>
</svg>`;
}

function renderRepoGalaxyHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(input.username.toLowerCase());

  // Background twinkling stars
  const bgStars: string[] = [];
  for (let i = 0; i < 48; i++) {
    const sx = (hashString(`${seed}:sx:${i}`) % 800) + 20;
    const sy = (hashString(`${seed}:sy:${i}`) % 235) + 74;
    const r = (i % 4 === 0 ? 1.8 : 1.0).toFixed(1);
    bgStars.push(`<circle cx="${sx}" cy="${sy}" r="${r}" fill="#e2e8f0" opacity="${0.22 + (i % 4) * 0.16}"/>`);
  }

  // Plot real featured repositories as glowing constellation nodes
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
      `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#818cf8" stroke-opacity="0.32" stroke-width="1.1" stroke-dasharray="3 3"/>`
    );
  }

  const starsSvg = nodes
    .map((proj, idx) => {
      const c = coords[idx];
      const spec = getTechStickerSpec(proj.language || 'TypeScript');
      const radius = Math.min(16, Math.max(6, 6 + Math.floor(Math.sqrt(proj.stars + 1) * 1.7)));
      return `
        <g>
          <circle cx="${c.x}" cy="${c.y}" r="${radius + 9}" fill="#${spec.hex}" opacity="0.20"/>
          <circle cx="${c.x}" cy="${c.y}" r="${radius}" fill="#${spec.hex}" stroke="#f8fafc" stroke-width="1.2"/>
          <text x="${c.x + radius + 7}" y="${c.y + 4}" font-family="ui-monospace, monospace" font-size="11" font-weight="600" fill="#eef2ff">${escapeXml(
            truncateText(proj.name, 15)
          )} ★${proj.stars}</text>
        </g>`;
    })
    .join('');

  const legend = input.languages
    .slice(0, 4)
    .map((l, idx) => {
      const spec = getTechStickerSpec(l.name);
      const ly = 224 + idx * 21;
      return `
        <circle cx="40" cy="${ly - 4}" r="4" fill="#${spec.hex}"/>
        <text x="52" y="${ly}" font-family="ui-monospace, monospace" font-size="11.5" fill="#cbd5e1">${escapeXml(l.name)}</text>
        <text x="200" y="${ly}" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="#94a3b8">${l.percentage}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="320" viewBox="0 0 840 320" role="img" aria-label="Repo Galaxy constellation for ${safeName}">
  <defs>
    <radialGradient id="nebula1" cx="68%" cy="56%" r="55%">
      <stop offset="0%" stop-color="#4338ca" stop-opacity="0.34"/>
      <stop offset="60%" stop-color="#1e1b4b" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#050711" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="galClip"><rect x="0" y="64" width="840" height="256" rx="14"/></clipPath>
  </defs>
  <rect x="0" y="0" width="840" height="320" rx="14" fill="#080b14"/>
  <!-- Top centered header matching Repo Galaxy card -->
  <text x="420" y="28" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="18" font-weight="700" fill="#f8fafc">${safeName}</text>
  <text x="420" y="48" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11.5" fill="#94a3b8">${escapeXml(
    truncateText(input.bio || 'Building public repositories on GitHub', 64)
  )}</text>

  <g clip-path="url(#galClip)">
    <rect x="0" y="64" width="840" height="256" fill="#050711"/>
    <rect x="0" y="64" width="840" height="256" fill="url(#nebula1)"/>
    ${bgStars.join('')}
    ${links.join('')}
    ${starsSvg}
    <text x="34" y="96" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="#818cf8">REPO GALAXY</text>
    <text x="34" y="130" font-family="ui-monospace, monospace" font-size="25" font-weight="800" fill="#f8fafc">@${escapeXml(input.username)}</text>
    <text x="34" y="152" font-family="ui-monospace, monospace" font-size="12" fill="#a5b4fc">${input.stars.toLocaleString()} stars · ${input.repos} repositories</text>
    <text x="34" y="172" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="11" fill="#64748b">Each star is a repository, sized by its stars.</text>
    <text x="34" y="202" font-family="ui-monospace, monospace" font-size="9.5" letter-spacing="1.2" fill="#6366f1">LANGUAGES</text>
    ${legend}
  </g>
</svg>`;
}

function renderCommitMatrixHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const seed = hashString(`${input.username}:${input.events}:${input.stars}`);
  const greens = ['#0c1914', '#14532d', '#15803d', '#22c55e', '#4ade80'];

  // Scattered cosmic specks + clustered green/gold contribution blocks matching bottom-left card
  const specks: string[] = [];
  for (let i = 0; i < 28; i++) {
    const sx = (hashString(`${seed}:sp:${i}`) % 800) + 20;
    const sy = (hashString(`${seed}:sy:${i}`) % 230) + 15;
    specks.push(`<circle cx="${sx}" cy="${sy}" r="1.2" fill="#94a3b8" opacity="${0.2 + (i % 3) * 0.15}"/>`);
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
        const isGold = level === 4;
        const fill = level === 0 ? '#0c1914' : isGold ? '#facc15' : greens[level];
        const x = 394 + col * 24;
        const y = 48 + row * 24;
        const anim =
          isGold || level === 3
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
        const isGold = inCluster && v >= 13;
        const fill = isGold ? '#facc15' : greens[1 + (v % 4)];
        const x = 358 + col * 20;
        const y = 32 + row * 20;
        const anim =
          isGold || v % 5 === 0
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="256" viewBox="0 0 840 256" role="img" aria-label="Commit Matrix for ${safeName}">
  <defs>
    <clipPath id="matClip"><rect x="0" y="0" width="840" height="256" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#matClip)">
    <rect x="0" y="0" width="840" height="256" fill="#060b0e"/>
    ${specks.join('')}
    ${tiles.join('')}
    <text x="34" y="48" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.6" fill="#4ade80">COMMIT MATRIX</text>
    <text x="34" y="90" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="28" font-weight="800" fill="#f0fdf4">${safeName}</text>
    <text x="34" y="116" font-family="ui-monospace, monospace" font-size="13" fill="#86efac">@${escapeXml(input.username)}</text>
    <text x="34" y="168" font-family="ui-monospace, monospace" font-size="12" fill="#4ade80">&gt; ${latestCommit}</text>
    <text x="34" y="216" font-family="ui-monospace, monospace" font-size="12" fill="#94a3b8">${escapeXml(summaryMetric)}</text>
  </g>
</svg>`;
}

function renderBentoDarkHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const bioLines = wrapTextLines(input.bio || 'Engineering public tools and libraries.', 42, 2);
  const topLang = input.languages[0]?.name || 'TypeScript';
  const topLangPct = input.languages[0]?.percentage ?? 100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="250" viewBox="0 0 840 250" role="img" aria-label="Bento Grid showcase for ${safeName}">
  <rect x="0" y="0" width="840" height="250" rx="14" fill="#090a12"/>
  <rect x="18" y="18" width="490" height="214" rx="12" fill="#121322" stroke="#2a2d45"/>
  <text x="40" y="52" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="#c084fc">BENTO SHOWCASE</text>
  <text x="40" y="92" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="28" font-weight="800" fill="#faf5ff">${safeName}</text>
  <text x="40" y="116" font-family="ui-monospace, monospace" font-size="13" fill="#a78bfa">@${escapeXml(input.username)}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="40" y="${152 + idx * 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" fill="#cbd5e1">${escapeXml(
          line
        )}</text>`
    )
    .join('')}
  <text x="40" y="210" font-family="ui-monospace, monospace" font-size="12" fill="#94a3b8">${escapeXml(
    input.location || 'GitHub Open Source'
  )}</text>

  <rect x="524" y="18" width="298" height="100" rx="12" fill="#121322" stroke="#2a2d45"/>
  <text x="546" y="48" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.2" fill="#a1a1aa">PRIMARY LANGUAGE</text>
  <text x="546" y="82" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#f8fafc">${escapeXml(
    truncateText(topLang, 14)
  )}</text>
  <text x="800" y="82" text-anchor="end" font-family="ui-monospace, monospace" font-size="20" font-weight="700" fill="#c084fc">${topLangPct}%</text>

  <rect x="524" y="132" width="298" height="100" rx="12" fill="#121322" stroke="#2a2d45"/>
  <text x="546" y="162" font-family="ui-monospace, monospace" font-size="10.5" letter-spacing="1.2" fill="#a1a1aa">PUBLIC IMPACT</text>
  <text x="546" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#faf5ff">★ ${input.stars}</text>
  <text x="646" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#faf5ff">${input.repos}</text>
  <text x="736" y="198" font-family="ui-monospace, monospace" font-size="22" font-weight="700" fill="#faf5ff">${input.followers}</text>
  <text x="546" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="#71717a">STARS</text>
  <text x="646" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="#71717a">REPOS</text>
  <text x="736" y="216" font-family="ui-monospace, monospace" font-size="9.5" fill="#71717a">FOLLOWERS</text>
</svg>`;
}

function renderRetroCrtHeroSvg(input: VisualHeroInput): string {
  const safeName = escapeXml(truncateText(input.displayName || input.username, 28));
  const commits =
    input.commits.length > 0
      ? input.commits.slice(0, 3)
      : ['init: public workspace ready', 'feat: shipping verified builds'];

  const scanlines: string[] = [];
  for (let y = 0; y < 270; y += 6) {
    scanlines.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#000000" stroke-opacity="0.24" stroke-width="1"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="270" viewBox="0 0 840 270" role="img" aria-label="Retro CRT terminal for ${safeName}">
  <defs>
    <clipPath id="crtClip"><rect x="0" y="0" width="840" height="270" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#crtClip)">
    <rect x="0" y="0" width="840" height="270" fill="#070d08"/>
    <rect x="14" y="14" width="812" height="242" rx="10" fill="none" stroke="#2f4f32" stroke-width="2"/>
    <text x="34" y="46" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12.5" fill="#4ade80">${escapeXml(
      input.username.toLowerCase()
    )}@github:~/$ neofetch --profile</text>
    <text x="34" y="88" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="28" font-weight="700" fill="#fbbf24">${safeName}</text>
    <text x="34" y="114" font-family="ui-monospace, monospace" font-size="12.5" fill="#a7f3d0">REPOS: ${input.repos}  |  STARS: ${input.stars}  |  ${
      typeof input.totalContributions === 'number'
        ? `CONTRIBS (1Y): ${input.totalContributions}  |  STREAK: ${input.bestStreak ?? 0}d`
        : `EVENTS: ${input.events}  |  FOLLOWERS: ${input.followers}`
    }</text>
    <line x1="34" y1="132" x2="800" y2="132" stroke="#1e3a22"/>
    ${commits
      .map(
        (c, idx) =>
          `<text x="34" y="${160 + idx * 22}" font-family="ui-monospace, monospace" font-size="12.5" fill="#86efac">&gt; ${escapeXml(
            truncateText(c, 68)
          )}</text>`
      )
      .join('')}
    <text x="34" y="232" font-family="ui-monospace, monospace" font-size="12.5" fill="#fbbf24">$ status: ONLINE</text>
    <rect x="166" y="220" width="8" height="13" fill="#fbbf24">
      <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>
    </rect>
    ${scanlines.join('')}
  </g>
</svg>`;
}

export function renderVisualThemeHeroSvg(input: VisualHeroInput): string {
  switch (input.theme) {
    case 'showcase-gradient':
      return renderShowcaseGradientHeroSvg(input);
    case 'wow-ascii':
      return renderWowAsciiHeroSvg(input);
    case 'contribution-city':
      return renderContributionCityHeroSvg(input);
    case 'repo-galaxy':
      return renderRepoGalaxyHeroSvg(input);
    case 'commit-matrix':
      return renderCommitMatrixHeroSvg(input);
    case 'bento-dark':
      return renderBentoDarkHeroSvg(input);
    case 'retro-crt':
      return renderRetroCrtHeroSvg(input);
    default:
      return renderShowcaseGradientHeroSvg(input);
  }
}
