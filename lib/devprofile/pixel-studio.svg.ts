import { getTechStickerSpec } from './tech.stickers';
import { renderTechIconSvg } from './tech.icons.svg';

export type WeatherCondition =
  | 'clear-night'
  | 'cloudy-night'
  | 'rain-night'
  | 'clear-day'
  | 'cloudy-day'
  | 'rain-day';

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ThemeCardPalette {
  cardBg: string;
  cardBorder: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  heatmapLevels: [string, string, string, string, string];
}

export const DEFAULT_PIXEL_PALETTE: ThemeCardPalette = {
  cardBg: '#11161f',
  cardBorder: '#252c38',
  accent: '#3fb950',
  textPrimary: '#f0f6fc',
  textSecondary: '#9da7b3',
  textMuted: '#7d8590',
  heatmapLevels: ['#1a212c', '#0e4429', '#006d32', '#26a641', '#39d353'],
};

export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function wrapTextLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          lines[maxLines - 1] = truncateText(lines[maxLines - 1], maxCharsPerLine - 1);
          return lines;
        }
      }
      current = word.length > maxCharsPerLine ? truncateText(word, maxCharsPerLine) : word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

const SPRITE_PALETTES = [
  { bg: '#260d0b', primary: '#ea580c', accent: '#fb923c' },
  { bg: '#1e1033', primary: '#9333ea', accent: '#c084fc' },
  { bg: '#0c1f3d', primary: '#2563eb', accent: '#60a5fa' },
  { bg: '#0b2620', primary: '#10b981', accent: '#34d399' },
  { bg: '#291c08', primary: '#d97706', accent: '#fbbf24' },
  { bg: '#0e2433', primary: '#0891b2', accent: '#22d3ee' },
];

export function renderSymmetricPixelSprite(seedText: string, x: number, y: number, size = 64): string {
  const hash = hashString(seedText.toLowerCase());
  const palette = SPRITE_PALETTES[hash % SPRITE_PALETTES.length];
  const cell = 6;
  const offset = (size - cell * 8) / 2;
  const rects: string[] = [
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="${palette.bg}" stroke="#2a3140" stroke-width="1"/>`,
  ];

  // 8x8 horizontally symmetric pixel creature/emblem
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const bitIndex = row * 4 + col;
      const shift = bitIndex % 28;
      const val = ((hash >>> shift) ^ (row * 7 + col * 13)) & 3;
      const edgeRing = row === 0 || row === 7 || col === 0;
      const fill = edgeRing && val === 0 ? null : val >= 2 ? palette.accent : val === 1 ? palette.primary : null;
      if (!fill) continue;
      const py = y + offset + row * cell;
      const pxLeft = x + offset + col * cell;
      const pxRight = x + offset + (7 - col) * cell;
      rects.push(`<rect x="${pxLeft}" y="${py}" width="${cell}" height="${cell}" fill="${fill}"/>`);
      rects.push(`<rect x="${pxRight}" y="${py}" width="${cell}" height="${cell}" fill="${fill}"/>`);
    }
  }
  return rects.join('');
}

export function renderAvatarPixelGridSvg(
  grid: string[][],
  x: number,
  y: number,
  size = 94,
  rx = 0
): string {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  if (rows === 0 || cols === 0) return '';

  const scaleX = (size / cols).toFixed(4);
  const scaleY = (size / rows).toFixed(4);
  const clipId = rx > 0 ? `avPx_${x}_${y}` : '';
  const rowRects: string[] = [];

  for (let gy = 0; gy < rows; gy++) {
    const row = grid[gy] || [];
    let gx = 0;
    const lineParts: string[] = [];
    while (gx < cols) {
      const hex = row[gx] || '#0b0f17';
      let span = 1;
      while (gx + span < cols && row[gx + span] === hex) {
        span++;
      }
      lineParts.push(
        `<rect x="${gx}" y="${gy}" width="${(span + 0.04).toFixed(2)}" height="1.04" fill="${hex}"/>`
      );
      gx += span;
    }
    rowRects.push(lineParts.join(''));
  }

  const groupMarkup = `<g transform="translate(${x} ${y}) scale(${scaleX} ${scaleY})">\n    ${rowRects.join('\n    ')}\n  </g>`;
  if (!clipId) return groupMarkup;
  return `<defs><clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}"/></clipPath></defs><g clip-path="url(#${clipId})">${groupMarkup}</g>`;
}

export function renderPixelRoomSvg(params: {
  displayName: string;
  commits: string[];
  languages: string[];
  weather: WeatherCondition;
  sceneId?: string;
  colors?: {
    wallBg?: string;
    stripeBg?: string;
    trimBg?: string;
    accent?: string;
    secondaryAccent?: string;
    label?: string;
  };
}): string {
  const sceneId = params.sceneId || 'pixel-studio';
  const wallBg = params.colors?.wallBg || '#171d2a';
  const stripeBg = params.colors?.stripeBg || '#1b2232';
  const trimBg = params.colors?.trimBg || '#252e42';
  const monitorAccent = params.colors?.accent || '#4ade80';
  const monitorText = params.colors?.secondaryAccent || '#86efac';
  const roomLabel = escapeXml((params.colors?.label || 'pixel studio').toLowerCase());

  const nameLabel = escapeXml(truncateText((params.displayName || 'DEVELOPER').toUpperCase(), 20));
  const commits =
    params.commits.length > 0
      ? params.commits.slice(0, 5)
      : ['feat: initialize repository', 'docs: update profile README', 'chore: polish workspace'];
  const languages = params.languages.length > 0 ? params.languages.slice(0, 8) : ['TypeScript', 'Python'];

  const isDay = params.weather.endsWith('-day');
  const isRain = params.weather.startsWith('rain');
  const isCloudy = params.weather.startsWith('cloudy') || isRain;
  const skyFill =
    sceneId === 'pixel-vaporwave'
      ? '#3b0764'
      : sceneId === 'pixel-orbital'
      ? '#020617'
      : isDay
      ? '#22456e'
      : '#0b1222';

  // Wall pattern per scene
  const wallDecor: string[] = [];
  if (sceneId === 'pixel-dungeon') {
    for (let row = 0; row < 10; row++) {
      const y = row * 28;
      const offset = row % 2 === 0 ? 0 : 28;
      for (let x = -28 + offset; x < 840; x += 56) {
        wallDecor.push(
          `<rect x="${x + 2}" y="${y + 2}" width="52" height="24" rx="2" fill="${stripeBg}" opacity="0.52"/>`
        );
      }
    }
  } else if (sceneId === 'pixel-orbital') {
    for (let x = 0; x < 840; x += 84) {
      wallDecor.push(`<rect x="${x}" y="0" width="4" height="284" fill="${trimBg}" opacity="0.75"/>`);
      wallDecor.push(`<circle cx="${x + 12}" cy="24" r="2.5" fill="${trimBg}"/>`);
      wallDecor.push(`<circle cx="${x + 12}" cy="260" r="2.5" fill="${trimBg}"/>`);
    }
    wallDecor.push(`<rect x="0" y="138" width="840" height="3" fill="${stripeBg}" opacity="0.7"/>`);
  } else {
    for (let x = 24; x < 840; x += 28) {
      wallDecor.push(`<rect x="${x}" y="0" width="12" height="284" fill="${stripeBg}" opacity="0.55"/>`);
    }
  }

  // Floor finish per scene
  const floorFill =
    sceneId === 'pixel-orbital'
      ? '#162231'
      : sceneId === 'pixel-dungeon'
      ? '#2b2427'
      : sceneId === 'pixel-vaporwave'
      ? '#211138'
      : '#4f3622';
  const floorStroke =
    sceneId === 'pixel-orbital'
      ? '#0f172a'
      : sceneId === 'pixel-dungeon'
      ? '#1a1417'
      : sceneId === 'pixel-vaporwave'
      ? '#4c1d95'
      : '#3a2718';

  const planks: string[] = [];
  if (sceneId === 'pixel-vaporwave') {
    for (let y = 286; y < 360; y += 18) {
      planks.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#c026d3" stroke-opacity="0.35" stroke-width="1.5"/>`);
    }
    for (let x = 60; x < 840; x += 56) {
      planks.push(`<line x1="${x}" y1="284" x2="${x - 24}" y2="360" stroke="#22d3ee" stroke-opacity="0.28" stroke-width="1.5"/>`);
    }
    // Checkered synthwave floor rug under desk
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 12; c++) {
        const fill = (r + c) % 2 === 0 ? '#a21caf' : '#0891b2';
        planks.push(`<rect x="${268 + c * 26}" y="${296 + r * 14}" width="26" height="14" fill="${fill}" opacity="0.45"/>`);
      }
    }
  } else {
    for (let y = 286; y < 360; y += 18) {
      planks.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="${floorStroke}" stroke-width="1.5"/>`);
    }
  }

  // Window sky / scene elements
  const skyContent: string[] = [];
  if (sceneId === 'pixel-vaporwave') {
    // Retro sunset sun & grid horizon
    skyContent.push(
      `<circle cx="141" cy="112" r="28" fill="#f472b6"/>` +
        `<rect x="108" y="106" width="66" height="4" fill="${skyFill}"/>` +
        `<rect x="108" y="116" width="66" height="5" fill="${skyFill}"/>` +
        `<rect x="108" y="126" width="66" height="6" fill="${skyFill}"/>` +
        `<rect x="76" y="132" width="130" height="30" fill="#1e1b4b"/>` +
        `<line x1="76" y1="142" x2="206" y2="142" stroke="#22d3ee" stroke-opacity="0.55"/>` +
        `<line x1="76" y1="152" x2="206" y2="152" stroke="#22d3ee" stroke-opacity="0.55"/>` +
        `<rect x="92" y="104" width="4" height="28" fill="#0f172a"/>` +
        `<rect x="84" y="102" width="18" height="4" fill="#0f172a"/>`
    );
  } else if (sceneId === 'pixel-orbital') {
    // Deep space stars + curved Earth horizon in circular porthole
    const stars = [
      [88, 72, 1],
      [112, 86, 0.7],
      [172, 74, 0.9],
      [188, 96, 0.8],
      [96, 102, 0.8],
    ];
    stars.forEach(([sx, sy, op], idx) => {
      skyContent.push(
        `<rect x="${sx}" y="${sy}" width="3" height="3" fill="#e2e8f0" opacity="${op}">` +
          `<animate attributeName="opacity" values="${op};0.2;${op}" dur="${2.1 + idx * 0.4}s" repeatCount="indefinite"/>` +
          `</rect>`
      );
    });
    skyContent.push(
      `<circle cx="152" cy="168" r="54" fill="#0284c7"/>` +
        `<circle cx="152" cy="168" r="54" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.65"/>` +
        `<rect x="122" y="130" width="24" height="12" rx="3" fill="#22c55e" opacity="0.8"/>` +
        `<rect x="158" y="138" width="18" height="10" rx="3" fill="#4ade80" opacity="0.75"/>` +
        `<rect x="84" y="84" width="6" height="4" fill="#facc15">` +
        `<animate attributeName="x" values="84;196;84" dur="8s" repeatCount="indefinite"/>` +
        `</rect>`
    );
  } else {
    if (!isDay || sceneId === 'pixel-observatory' || sceneId === 'pixel-tokyo') {
      const stars = [
        [88, 72, 1],
        [112, 86, 0.7],
        [158, 70, 0.9],
        [188, 92, 0.8],
        [96, 128, 0.7],
        [176, 134, 1],
        [130, 146, 0.6],
      ];
      stars.forEach(([sx, sy, op], idx) => {
        skyContent.push(
          `<rect x="${sx}" y="${sy}" width="3" height="3" fill="#e2e8f0" opacity="${op}">` +
            `<animate attributeName="opacity" values="${op};0.25;${op}" dur="${2.2 + (idx % 3) * 0.7}s" repeatCount="indefinite"/>` +
            `</rect>`
        );
      });
      skyContent.push(
        `<rect x="172" y="66" width="12" height="16" fill="#fef08a"/>` +
          `<rect x="168" y="70" width="6" height="8" fill="#fef08a"/>` +
          `<rect x="176" y="68" width="8" height="10" fill="${skyFill}"/>`
      );
      if (sceneId === 'pixel-observatory') {
        skyContent.push(
          `<rect x="82" y="68" width="10" height="2" fill="#fde68a">` +
            `<animate attributeName="x" values="80;196" dur="3.4s" repeatCount="indefinite"/>` +
            `<animate attributeName="y" values="64;118" dur="3.4s" repeatCount="indefinite"/>` +
            `<animate attributeName="opacity" values="0;1;0" dur="3.4s" repeatCount="indefinite"/>` +
            `</rect>`
        );
      }
    } else {
      skyContent.push(
        `<rect x="168" y="66" width="18" height="18" fill="#fde047"/>` +
          `<rect x="172" y="62" width="10" height="26" fill="#fde047"/>` +
          `<rect x="164" y="70" width="26" height="10" fill="#fde047"/>`
      );
    }

    if (sceneId === 'pixel-tokyo') {
      // Distant Tokyo skyline + neon pink glow in alley window
      skyContent.push(
        `<rect x="78" y="114" width="22" height="48" fill="#1e1b4b"/>` +
          `<rect x="104" y="102" width="28" height="60" fill="#312e81"/>` +
          `<rect x="136" y="120" width="26" height="42" fill="#1e1b4b"/>` +
          `<rect x="166" y="96" width="34" height="66" fill="#2e1065"/>` +
          `<rect x="112" y="110" width="4" height="22" fill="#f43f5e"/>` +
          `<rect x="174" y="106" width="5" height="28" fill="#22d3ee"/>`
      );
    }

    if (isCloudy && sceneId !== 'pixel-observatory') {
      skyContent.push(
        `<g opacity="0.88">` +
          `<rect x="86" y="88" width="38" height="10" fill="#94a3b8"/>` +
          `<rect x="94" y="82" width="22" height="8" fill="#cbd5e1"/>` +
          `<rect x="140" y="106" width="44" height="10" fill="#64748b"/>` +
          `<rect x="150" y="100" width="24" height="8" fill="#94a3b8"/>` +
          `</g>`
      );
    }

    if (isRain || sceneId === 'pixel-tokyo') {
      const drops = [92, 108, 124, 144, 162, 182];
      drops.forEach((dx, idx) => {
        const startY = 98 + (idx % 2) * 10;
        skyContent.push(
          `<rect x="${dx}" y="${startY}" width="2" height="8" fill="#7dd3fc" opacity="0.8">` +
            `<animate attributeName="y" values="${startY};154;${startY}" dur="${0.9 + (idx % 3) * 0.2}s" repeatCount="indefinite"/>` +
            `</rect>`
        );
      });
    }
  }

  // Monitor lines (latest commits)
  const commitLinesSvg = commits
    .map((line, i) => {
      const yPos = 114 + i * 14;
      const safe = escapeXml(truncateText(line, 33));
      return `<text x="328" y="${yPos}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" fill="${monitorText}">${safe}</text>`;
    })
    .join('');

  // Bookshelf colored language books
  const booksTop = languages.slice(0, 5).map((lang, i) => {
    const spec = getTechStickerSpec(lang);
    const bx = 648 + i * 19;
    const bh = 28 + ((i * 5) % 8);
    const by = 148 - bh;
    return (
      `<g>` +
      `<title>${escapeXml(spec.name)}</title>` +
      `<rect x="${bx}" y="${by}" width="14" height="${bh}" rx="1.5" fill="#${spec.hex}"/>` +
      `<rect x="${bx + 3}" y="${by + 4}" width="8" height="2" fill="#ffffff" opacity="0.55"/>` +
      `</g>`
    );
  });

  const booksBottom = languages.slice(5, 8).map((lang, i) => {
    const spec = getTechStickerSpec(lang);
    const bx = 656 + i * 20;
    const bh = 26 + ((i * 7) % 6);
    const by = 208 - bh;
    return (
      `<g>` +
      `<title>${escapeXml(spec.name)}</title>` +
      `<rect x="${bx}" y="${by}" width="15" height="${bh}" rx="1.5" fill="#${spec.hex}"/>` +
      `<rect x="${bx + 3}" y="${by + 4}" width="9" height="2" fill="#ffffff" opacity="0.55"/>` +
      `</g>`
    );
  });

  // Scene-specific foreground/wall props
  const sceneProps: string[] = [];
  if (sceneId === 'pixel-observatory') {
    // Brass Telescope next to left window
    sceneProps.push(
      `<rect x="110" y="216" width="52" height="10" transform="rotate(-24 136 221)" fill="#d97706"/>` +
        `<rect x="104" y="220" width="12" height="12" transform="rotate(-24 110 226)" fill="#fbbf24"/>` +
        `<line x1="136" y1="226" x2="118" y2="286" stroke="#94a3b8" stroke-width="4"/>` +
        `<line x1="136" y1="226" x2="154" y2="286" stroke="#94a3b8" stroke-width="4"/>` +
        `<line x1="136" y1="226" x2="136" y2="288" stroke="#64748b" stroke-width="3"/>`
    );
  } else if (sceneId === 'pixel-tokyo') {
    // Vertical glowing Tokyo neon sign on right wall
    sceneProps.push(
      `<rect x="794" y="54" width="28" height="132" rx="4" fill="#1e1b4b" stroke="#f43f5e" stroke-width="2"/>` +
        `<rect x="804" y="68" width="8" height="18" fill="#f43f5e"/>` +
        `<rect x="802" y="96" width="12" height="18" fill="#22d3ee"/>` +
        `<rect x="804" y="124" width="8" height="18" fill="#f43f5e"/>` +
        `<rect x="802" y="152" width="12" height="18" fill="#22d3ee"/>`
    );
  } else if (sceneId === 'pixel-matcha') {
    // Hanging greenhouse ivy vines + animated steam above matcha cup
    sceneProps.push(
      `<rect x="26" y="0" width="8" height="72" fill="#15803d"/>` +
        `<rect x="18" y="34" width="12" height="8" fill="#4ade80"/>` +
        `<rect x="30" y="56" width="12" height="8" fill="#84cc16"/>` +
        `<rect x="598" y="0" width="8" height="84" fill="#15803d"/>` +
        `<rect x="590" y="42" width="12" height="8" fill="#4ade80"/>` +
        `<rect x="602" y="64" width="12" height="8" fill="#84cc16"/>` +
        `<rect x="524" y="166" width="3" height="10" fill="#d9f99d" opacity="0.7">` +
        `<animate attributeName="y" values="170;156;170" dur="2.2s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0.8;0.1;0.8" dur="2.2s" repeatCount="indefinite"/>` +
        `</rect>`
    );
  } else if (sceneId === 'pixel-dungeon') {
    // Animated torch on left-center wall + glowing arcane flask on shelf
    sceneProps.push(
      `<rect x="234" y="106" width="8" height="28" fill="#78350f"/>` +
        `<rect x="230" y="96" width="16" height="12" fill="#ea580c">` +
        `<animate attributeName="height" values="12;16;10;12" dur="0.7s" repeatCount="indefinite"/>` +
        `</rect>` +
        `<rect x="233" y="92" width="10" height="8" fill="#fde047"/>` +
        `<circle cx="238" cy="100" r="24" fill="#fb923c" opacity="0.14"/>` +
        `<rect x="752" y="128" width="14" height="20" rx="4" fill="#a855f7"/>` +
        `<rect x="756" y="122" width="6" height="6" fill="#e2e8f0"/>`
    );
  } else if (sceneId === 'pixel-orbital') {
    // Glowing holographic cryo pod instead of plant
    sceneProps.push(
      `<rect x="144" y="214" width="40" height="72" rx="6" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/>` +
        `<rect x="150" y="222" width="28" height="52" rx="3" fill="#0891b2" opacity="0.55">` +
        `<animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.4s" repeatCount="indefinite"/>` +
        `</rect>`
    );
  }

  const windowMarkup =
    sceneId === 'pixel-orbital'
      ? `<!-- Circular Spacecraft Porthole -->
    <circle cx="141" cy="110" r="64" fill="#334155" stroke="#64748b" stroke-width="4"/>
    <clipPath id="portholeClip"><circle cx="141" cy="110" r="56"/></clipPath>
    <g clip-path="url(#portholeClip)">
      <rect x="76" y="50" width="134" height="124" fill="${skyFill}"/>
      ${skyContent.join('')}
    </g>`
      : `<!-- Left Window -->
    <rect x="70" y="52" width="142" height="116" fill="${sceneId === 'pixel-dungeon' ? '#292524' : '#3a2819'}"/>
    <g clip-path="url(#winClip)">
      <rect x="76" y="58" width="130" height="104" fill="${skyFill}"/>
      ${skyContent.join('')}
    </g>
    <!-- Window Panes & Sill -->
    <rect x="139" y="58" width="4" height="104" fill="${sceneId === 'pixel-dungeon' ? '#292524' : '#3a2819'}"/>
    <rect x="76" y="108" width="130" height="4" fill="${sceneId === 'pixel-dungeon' ? '#292524' : '#3a2819'}"/>
    <rect x="64" y="166" width="154" height="10" fill="${sceneId === 'pixel-dungeon' ? '#44403c' : '#6b4423'}"/>`;

  const plantMarkup =
    sceneId === 'pixel-orbital' || sceneId === 'pixel-observatory'
      ? ''
      : `<!-- Potted Plant -->
    <rect x="150" y="260" width="28" height="28" fill="#b45309"/>
    <rect x="146" y="256" width="36" height="6" fill="#d97706"/>
    <rect x="160" y="230" width="8" height="26" fill="#15803d"/>
    <rect x="142" y="232" width="18" height="8" fill="${sceneId === 'pixel-matcha' ? '#84cc16' : '#22c55e'}"/>
    <rect x="168" y="226" width="18" height="8" fill="${sceneId === 'pixel-matcha' ? '#84cc16' : '#22c55e'}"/>
    <rect x="152" y="218" width="22" height="8" fill="#4ade80"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="Pixel Studio developer room for ${nameLabel}">
  <defs>
    <clipPath id="roomClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
    <clipPath id="winClip"><rect x="76" y="58" width="130" height="104"/></clipPath>
  </defs>
  <g clip-path="url(#roomClip)">
    <!-- Wall -->
    <rect x="0" y="0" width="840" height="284" fill="${wallBg}"/>
    ${wallDecor.join('')}
    <rect x="0" y="276" width="840" height="8" fill="${trimBg}"/>

    <!-- Floor -->
    <rect x="0" y="284" width="840" height="76" fill="${floorFill}"/>
    ${planks.join('')}

    <!-- Top Framed Name Plaque -->
    <rect x="292" y="18" width="256" height="44" fill="#0d1119" stroke="#d8dee9" stroke-width="3"/>
    <rect x="296" y="22" width="248" height="36" fill="none" stroke="${monitorAccent}" stroke-opacity="0.5" stroke-width="1"/>
    <text x="420" y="46" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="18" font-weight="700" letter-spacing="2.2" fill="#f8fafc">${nameLabel}</text>

    ${windowMarkup}

    <!-- Desk Lamp Light Glow -->
    <polygon points="274,142 238,200 310,200" fill="${monitorAccent}" opacity="0.09"/>
    <rect x="266" y="138" width="22" height="12" fill="#94a3b8"/>
    <rect x="275" y="150" width="4" height="50" fill="#64748b"/>
    <rect x="262" y="196" width="30" height="6" fill="#475569"/>

    <!-- Desk & Chair -->
    <rect x="242" y="202" width="356" height="14" fill="${sceneId === 'pixel-orbital' ? '#334155' : '#704826'}"/>
    <rect x="242" y="216" width="356" height="6" fill="${sceneId === 'pixel-orbital' ? '#1e293b' : '#4e3118'}"/>
    <rect x="260" y="222" width="16" height="74" fill="${sceneId === 'pixel-orbital' ? '#1e293b' : '#4e3118'}"/>
    <rect x="564" y="222" width="16" height="74" fill="${sceneId === 'pixel-orbital' ? '#1e293b' : '#4e3118'}"/>
    <!-- Chair -->
    <rect x="386" y="216" width="68" height="14" fill="#2c3545"/>
    <rect x="415" y="230" width="10" height="58" fill="#1e2430"/>
    <rect x="394" y="286" width="52" height="6" fill="#1e2430"/>

    <!-- Monitor & Screen -->
    <rect x="312" y="88" width="228" height="106" rx="4" fill="#0b0f17" stroke="${monitorAccent}" stroke-opacity="0.55" stroke-width="2"/>
    <rect x="320" y="95" width="212" height="92" fill="#0b1518"/>
    <rect x="412" y="194" width="28" height="8" fill="#1e293b"/>
    ${commitLinesSvg}
    <text x="328" y="182" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" fill="${monitorAccent}">$ git log --oneline</text>
    <rect x="454" y="173" width="6" height="10" fill="${monitorAccent}">
      <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/>
    </rect>

    <!-- Cup / Ramen Bowl -->
    <rect x="518" y="182" width="16" height="20" fill="${sceneId === 'pixel-matcha' ? '#a3e635' : '#f1f5f9'}"/>
    <rect x="534" y="186" width="5" height="10" fill="none" stroke="${sceneId === 'pixel-matcha' ? '#a3e635' : '#f1f5f9'}" stroke-width="2"/>
    <rect x="520" y="184" width="12" height="3" fill="${sceneId === 'pixel-matcha' ? '#365314' : '#78350f'}"/>

    <!-- Wall Clock -->
    <circle cx="708" cy="64" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>
    <rect x="707" y="51" width="2.5" height="13" fill="#0f172a"/>
    <rect x="708" y="62" width="10" height="2.5" fill="#0f172a"/>

    <!-- Bookshelves & Language Books -->
    <rect x="636" y="148" width="144" height="8" fill="${sceneId === 'pixel-orbital' ? '#334155' : '#704826'}"/>
    ${booksTop.join('')}
    <rect x="636" y="208" width="144" height="8" fill="${sceneId === 'pixel-orbital' ? '#334155' : '#704826'}"/>
    ${booksBottom.join('')}

    ${plantMarkup}
    ${sceneProps.join('')}

    <!-- Sleeping Orange Pixel Cat -->
    <rect x="640" y="274" width="44" height="16" fill="${sceneId === 'pixel-vaporwave' ? '#e879f9' : '#f59e0b'}"/>
    <rect x="634" y="268" width="16" height="14" fill="${sceneId === 'pixel-vaporwave' ? '#e879f9' : '#f59e0b'}"/>
    <rect x="634" y="264" width="4" height="4" fill="${sceneId === 'pixel-vaporwave' ? '#f0abfc' : '#fbbf24'}"/>
    <rect x="646" y="264" width="4" height="4" fill="${sceneId === 'pixel-vaporwave' ? '#f0abfc' : '#fbbf24'}"/>
    <rect x="684" y="282" width="18" height="6" fill="${sceneId === 'pixel-vaporwave' ? '#c026d3' : '#d97706'}"/>
    <text x="692" y="256" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="#94a3b8">z
      <animate attributeName="y" values="258;244;258" dur="2.6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.6s" repeatCount="indefinite"/>
    </text>

    <text x="822" y="346" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="#94a3b8" opacity="0.6">${roomLabel}</text>
  </g>
</svg>`;
}

export function renderAboutCardSvg(params: {
  name: string;
  bio: string;
  location: string;
  followers: number;
  repos: number;
  stars: number;
  avatarDataUri: string | null;
  avatarPixelGrid?: string[][] | null;
  palette?: ThemeCardPalette;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const safeName = escapeXml(truncateText(params.name || 'Developer', 42));
  const normalizedBio = (params.bio || 'Software developer building public repositories on GitHub.')
    .trim()
    .replace(/\s*\r?\n+\s*/g, ' · ')
    .replace(/\s+/g, ' ')
    .trim();
  const hasAvatar = Boolean(
    params.avatarDataUri || (params.avatarPixelGrid && params.avatarPixelGrid.length > 0)
  );
  const bioLines = wrapTextLines(normalizedBio, hasAvatar ? 74 : 72, 2);
  const metaParts: string[] = [];
  if (params.location) metaParts.push(params.location);
  metaParts.push(`${params.followers.toLocaleString()} followers`);
  metaParts.push(`${params.repos.toLocaleString()} repositories`);
  metaParts.push(`★ ${params.stars.toLocaleString()} stars`);
  const safeMeta = escapeXml(metaParts.join(' · '));

  if (!hasAvatar) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="154" viewBox="0 0 680 154" role="img" aria-label="About ${safeName}">
  <rect x="0.5" y="0.5" width="679" height="153" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ABOUT</text>
  <text x="28" y="64" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="21" font-weight="700" fill="${p.textPrimary}">${safeName}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="28" y="${88 + idx * 18}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="${p.textSecondary}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  <text x="28" y="134" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="${p.textMuted}">${safeMeta}</text>
</svg>`;
  }

  if (params.avatarDataUri) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="154" viewBox="0 0 840 154" role="img" aria-label="About ${safeName}">
  <defs>
    <clipPath id="aboutAvatarClip"><rect x="716" y="28" width="94" height="94" rx="8"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="839" height="153" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ABOUT</text>
  <text x="28" y="64" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="21" font-weight="700" fill="${p.textPrimary}">${safeName}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="28" y="${88 + idx * 18}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="${p.textSecondary}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  <text x="28" y="134" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="${p.textMuted}">${safeMeta}</text>
  <rect x="713" y="25" width="100" height="100" rx="10" fill="#0b0f17" stroke="${p.cardBorder}" stroke-width="1.5"/>
  <image href="${params.avatarDataUri}" x="716" y="28" width="94" height="94" clip-path="url(#aboutAvatarClip)" preserveAspectRatio="xMidYMid slice"/>
</svg>`;
  }

  const avatarMarkup =
    params.avatarPixelGrid && params.avatarPixelGrid.length > 0
      ? renderAvatarPixelGridSvg(params.avatarPixelGrid, 716, 28, 94, 8)
      : renderSymmetricPixelSprite(params.name || 'avatar', 716, 28, 94);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="154" viewBox="0 0 840 154" role="img" aria-label="About ${safeName}">
  <rect x="0.5" y="0.5" width="839" height="153" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ABOUT</text>
  <text x="28" y="64" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="21" font-weight="700" fill="${p.textPrimary}">${safeName}</text>
  ${bioLines
    .map(
      (line, idx) =>
        `<text x="28" y="${88 + idx * 18}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="${p.textSecondary}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  <text x="28" y="134" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="${p.textMuted}">${safeMeta}</text>
  <rect x="713" y="25" width="100" height="100" rx="10" fill="#0b0f17" stroke="${p.cardBorder}" stroke-width="1.5"/>
  ${avatarMarkup}
</svg>`;
}

export function renderStatsBarSvg(params: {
  repos: number;
  events: number;
  stars: number;
  followers: number;
  contributions?: number;
  bestStreak?: number;
  palette?: ThemeCardPalette;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const hasRealContrib = typeof params.contributions === 'number';
  const cols = hasRealContrib
    ? [
        { value: (params.contributions ?? 0).toLocaleString(), label: 'CONTRIBUTIONS (1Y)', x: 34 },
        { value: params.repos.toLocaleString(), label: 'ORIGINAL REPOS', x: 238 },
        { value: params.stars.toLocaleString(), label: 'TOTAL STARS', x: 442 },
        { value: `${params.bestStreak ?? 0}D`, label: 'BEST STREAK', x: 646 },
      ]
    : [
        { value: params.repos.toLocaleString(), label: 'REPOSITORIES', x: 34 },
        { value: params.events.toLocaleString(), label: 'PUBLIC EVENTS', x: 238 },
        { value: params.stars.toLocaleString(), label: 'STARS', x: 442 },
        { value: params.followers.toLocaleString(), label: 'FOLLOWERS', x: 646 },
      ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="88" viewBox="0 0 840 88" role="img" aria-label="GitHub profile statistics">
  <rect x="0.5" y="0.5" width="839" height="87" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  ${cols
    .map(
      (c) => `
    <text x="${c.x}" y="42" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="24" font-weight="700" fill="${p.textPrimary}">${escapeXml(c.value)}</text>
    <text x="${c.x}" y="64" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" letter-spacing="1.1" fill="${p.textMuted}">${c.label}</text>`
    )
    .join('')}
</svg>`;
}

export function renderProjectCardSvg(params: {
  name: string;
  description: string;
  stars: number;
  language: string;
  palette?: ThemeCardPalette;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const safeName = escapeXml(truncateText(params.name || 'repository', 26));
  const descLines = wrapTextLines(
    params.description || 'Public GitHub repository.',
    40,
    2
  );
  const langName = params.language || 'Code';
  const langDisplay = truncateText(langName, 12);
  const langIconX = Math.max(242, Math.round(390 - langDisplay.length * 6.8 - 20));
  const sprite = renderSymmetricPixelSprite(params.name || 'repo', 18, 28, 64);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="408" height="124" viewBox="0 0 408 124" role="img" aria-label="Project ${safeName}">
  <rect x="0.5" y="0.5" width="407" height="123" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  ${sprite}
  <text x="98" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14.5" font-weight="700" fill="${p.textPrimary}">${safeName}</text>
  ${descLines
    .map(
      (line, idx) =>
        `<text x="98" y="${54 + idx * 17}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${p.textSecondary}">${escapeXml(line)}</text>`
    )
    .join('')}
  <text x="98" y="106" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" font-weight="600" fill="${p.accent}">★ ${params.stars.toLocaleString()}</text>
  ${renderTechIconSvg(langName, langIconX, 94, 14)}
  <text x="390" y="105" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="${p.textMuted}">${escapeXml(langDisplay)}</text>
</svg>`;
}

export function renderActivityCardSvg(params: {
  username: string;
  events: number;
  repos: number;
  stars: number;
  primaryLanguage: string;
  seedDates: string;
  totalContributions?: number;
  currentStreak?: number;
  bestStreak?: number;
  pullRequests?: number;
  contributionWeeks?: number[][];
  palette?: ThemeCardPalette;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const greens = p.heatmapLevels;
  const weeks =
    params.contributionWeeks && params.contributionWeeks.length > 0
      ? params.contributionWeeks.slice(-17)
      : null;

  const cells: string[] = [];
  if (weeks) {
    const colCount = weeks.length;
    for (let col = 0; col < colCount; col++) {
      const week = weeks[col] || [];
      for (let row = 0; row < 7; row++) {
        const level = Math.min(4, Math.max(0, week[row] ?? 0));
        const cx = 28 + col * 19;
        const cy = 44 + row * 15;
        cells.push(`<rect x="${cx}" y="${cy}" width="12" height="12" rx="2.5" fill="${greens[level]}"/>`);
      }
    }
  } else {
    const baseHash = hashString(`${params.username}:${params.seedDates}:${params.events}`);
    for (let col = 0; col < 17; col++) {
      for (let row = 0; row < 7; row++) {
        const idx = col * 7 + row;
        const mix = hashString(`${baseHash}:${idx}`) % 10;
        const level =
          params.events === 0 && params.repos === 0
            ? 0
            : mix <= 4
            ? 0
            : mix <= 6
            ? 1
            : mix <= 8
            ? 2
            : 3;
        const cx = 28 + col * 19;
        const cy = 44 + row * 15;
        cells.push(`<rect x="${cx}" y="${cy}" width="12" height="12" rx="2.5" fill="${greens[level]}"/>`);
      }
    }
  }

  const hasCalendar = typeof params.totalContributions === 'number';
  const col1Label = hasCalendar ? 'CURRENT STREAK' : 'RECENT EVENTS';
  const col1Val = hasCalendar
    ? `${params.currentStreak ?? 0} ${(params.currentStreak ?? 0) === 1 ? 'day' : 'days'}`
    : params.events.toLocaleString();
  const col2Label = hasCalendar ? 'BEST STREAK' : 'ORIGINAL REPOS';
  const col2Val = hasCalendar
    ? `${params.bestStreak ?? 0} ${(params.bestStreak ?? 0) === 1 ? 'day' : 'days'}`
    : params.repos.toLocaleString();
  const col3Label = hasCalendar ? 'THIS YEAR' : 'TOTAL STARS';
  const col3Val = hasCalendar
    ? `${(params.totalContributions ?? 0).toLocaleString()} contribs`
    : params.stars.toLocaleString();
  const col4Label = 'RECENT FEED';
  const col4Val = `${params.events.toLocaleString()} events · ${params.pullRequests ?? 0} PRs`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="168" viewBox="0 0 840 168" role="img" aria-label="GitHub activity summary for ${escapeXml(params.username)}">
  <rect x="0.5" y="0.5" width="839" height="167" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="28" y="29" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ACTIVITY</text>
  <text x="348" y="29" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10" fill="${p.textMuted}">${hasCalendar ? 'LAST 17 WEEKS · LIVE' : 'RECENT SNAPSHOT'}</text>
  ${cells.join('')}
  <line x1="376" y1="24" x2="376" y2="144" stroke="${p.cardBorder}"/>
  <text x="404" y="48" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1" fill="${p.textMuted}">${col1Label}</text>
  <text x="404" y="70" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="18" font-weight="700" fill="${p.textPrimary}">${escapeXml(col1Val)}</text>
  <text x="404" y="106" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1" fill="${p.textMuted}">${col3Label}</text>
  <text x="404" y="128" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="18" font-weight="700" fill="${p.textPrimary}">${escapeXml(col3Val)}</text>
  <text x="614" y="48" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1" fill="${p.textMuted}">${col2Label}</text>
  <text x="614" y="70" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="18" font-weight="700" fill="${p.textPrimary}">${escapeXml(col2Val)}</text>
  <text x="614" y="106" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1" fill="${p.textMuted}">${col4Label}</text>
  <text x="614" y="128" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="${p.textPrimary}">${escapeXml(col4Val)}</text>
</svg>`;
}

export function renderTechStackCardSvg(params: {
  username: string;
  languages: Array<{ name: string; percentage: number }>;
  stackItems: string[];
  focusAreas: string[];
  palette?: ThemeCardPalette;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const langs = params.languages.slice(0, 12);
  const barWidth = 784;
  const barX = 28;
  const barY = 46;

  // Stacked proportional bar of language percentages
  let cursorX = barX;
  const totalPct = langs.reduce((s, l) => s + Math.max(0.5, l.percentage), 0) || 100;
  const barSegments = langs
    .map((l, idx) => {
      const spec = getTechStickerSpec(l.name);
      const w =
        idx === langs.length - 1
          ? Math.max(4, barX + barWidth - cursorX)
          : Math.max(6, Math.round((Math.max(0.5, l.percentage) / totalPct) * barWidth));
      const seg = `<rect x="${cursorX}" y="${barY}" width="${w}" height="8" fill="#${spec.hex}"/>`;
      cursorX += w;
      return seg;
    })
    .join('');

  // Language legend items with crisp vector icons (3-column grid so long names never clip)
  const langLegend = langs
    .map((l, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const lx = 28 + col * 262;
      const ly = 62 + row * 24;
      return `
        ${renderTechIconSvg(l.name, lx, ly, 14)}
        <text x="${lx + 20}" y="${ly + 11}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="11.5" fill="${p.textSecondary}">${escapeXml(
        truncateText(l.name, 16)
      )} ${l.percentage}%</text>`;
    })
    .join('');

  const legendRows = Math.ceil(langs.length / 3);
  const legendBottomY = legendRows > 0 ? 56 + legendRows * 24 : 58;

  // Flow layout for verified frameworks, tools & stack chips with crisp vector icons
  const uniqueChips = Array.from(
    new Set([...langs.map((l) => l.name), ...params.stackItems])
  )
    .filter(Boolean)
    .slice(0, 24);

  const chipEls: string[] = [];
  let chipX = 28;
  let chipY = legendBottomY + 12;
  let rowCount = 1;
  for (const rawName of uniqueChips) {
    const spec = getTechStickerSpec(rawName);
    const label = truncateText(spec.name, 16);
    const chipW = Math.max(70, Math.round(label.length * 6.9 + 37));
    if (chipX + chipW > 812) {
      if (rowCount >= 4) break;
      chipX = 28;
      chipY += 32;
      rowCount += 1;
    }
    chipEls.push(`
      <rect x="${chipX}" y="${chipY}" width="${chipW}" height="26" rx="6" fill="#0b0f17" stroke="${p.cardBorder}"/>
      ${renderTechIconSvg(spec.name, chipX + 8, chipY + 6, 14)}
      <text x="${chipX + 27}" y="${chipY + 17}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="11" font-weight="600" fill="${p.textPrimary}">${escapeXml(
      label
    )}</text>`);
    chipX += chipW + 8;
  }

  const chipBottomY = chipEls.length > 0 ? chipY + 26 : legendBottomY + 8;
  const focusLine =
    params.focusAreas.length > 0
      ? params.focusAreas.slice(0, 3).map((f) => truncateText(f, 28)).join(' · ')
      : '';
  const totalHeight = focusLine ? chipBottomY + 42 : chipBottomY + 22;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${totalHeight}" viewBox="0 0 840 ${totalHeight}" role="img" aria-label="Tech stack and languages for ${escapeXml(
    params.username
  )}">
  <defs>
    <clipPath id="langBarClip"><rect x="${barX}" y="${barY}" width="${barWidth}" height="8" rx="4"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="839" height="${totalHeight - 1}" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="28" y="30" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; TECH STACK</text>
  <text x="812" y="30" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" fill="${p.textMuted}">${langs.length} LANGUAGES · ${uniqueChips.length} VERIFIED</text>
  <rect x="${barX}" y="${barY}" width="${barWidth}" height="8" rx="4" fill="#1a212c"/>
  <g clip-path="url(#langBarClip)">${barSegments}</g>
  ${langLegend}
  ${chipEls.join('')}
  ${
    focusLine
      ? `<text x="28" y="${chipBottomY + 24}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="11" fill="${p.textMuted}">FOCUS: <tspan fill="${p.textSecondary}">${escapeXml(
          focusLine
        )}</tspan></text>`
      : ''
  }
</svg>`;
}
