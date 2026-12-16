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

function renderBespokePixelScene(params: {
  sceneId: string;
  nameLabel: string;
  roomLabel: string;
  commits: string[];
  languages: string[];
  weather: WeatherCondition;
  monitorAccent: string;
  monitorText: string;
  wallBg: string;
  stripeBg: string;
  trimBg: string;
}): string | null {
  const {
    sceneId,
    nameLabel,
    roomLabel,
    commits,
    languages,
    monitorAccent,
    monitorText,
    wallBg,
    stripeBg,
    trimBg,
  } = params;

  const commitLines = (x: number, yStart: number, maxChars: number, count = 4) =>
    commits
      .slice(0, count)
      .map((line, i) => {
        const safe = escapeXml(truncateText(line, maxChars));
        return `<text x="${x}" y="${yStart + i * 14}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10.5" fill="${monitorText}">${safe}</text>`;
      })
      .join('');

  const langBooks = (xStart: number, yBase: number, maxCount = 6) =>
    languages
      .slice(0, maxCount)
      .map((lang, i) => {
        const spec = getTechStickerSpec(lang);
        const bx = xStart + i * 16;
        const bh = 22 + ((i * 5) % 8);
        return `<g><title>${escapeXml(spec.name)}</title><rect x="${bx}" y="${yBase - bh}" width="12" height="${bh}" rx="1.5" fill="#${spec.hex}"/><rect x="${bx + 2}" y="${yBase - bh + 4}" width="8" height="2" fill="#ffffff" opacity="0.55"/></g>`;
      })
      .join('');

  const wrapScene = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${roomLabel} for ${nameLabel}">
  <defs><clipPath id="roomClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath></defs>
  <g clip-path="url(#roomClip)">
    ${body}
    <text x="822" y="346" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="#cbd5e1" opacity="0.72">${roomLabel}</text>
  </g>
</svg>`;

  const plaque = (x: number, y: number, w = 248) =>
    `<rect x="${x}" y="${y}" width="${w}" height="40" rx="4" fill="#090d16" fill-opacity="0.92" stroke="#e2e8f0" stroke-width="2.5"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="32" rx="2" fill="none" stroke="${monitorAccent}" stroke-opacity="0.6" stroke-width="1"/>` +
    `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="16.5" font-weight="700" letter-spacing="2" fill="#f8fafc">${nameLabel}</text>`;

  if (sceneId === 'pixel-observatory') {
    const stars = [
      [56, 38], [118, 66], [184, 34], [262, 74], [344, 28], [430, 56],
      [524, 36], [610, 72], [688, 32], [776, 60], [92, 128], [218, 134],
      [648, 120], [744, 146], [568, 108],
    ]
      .map(
        ([sx, sy], i) =>
          `<rect x="${sx}" y="${sy}" width="3" height="3" fill="#fef9c3"><animate attributeName="opacity" values="1;0.25;1" dur="${2 + (i % 4) * 0.5}s" repeatCount="indefinite"/></rect>`
      )
      .join('');
    return wrapScene(`
      <rect width="840" height="236" fill="#0b1028"/>
      <rect y="128" width="840" height="108" fill="#171f45" opacity="0.65"/>
      ${stars}
      <!-- Crescent moon + animated shooting star -->
      <circle cx="96" cy="72" r="22" fill="#fde68a"/><circle cx="106" cy="66" r="19" fill="#0b1028"/>
      <rect x="140" y="42" width="16" height="2.5" fill="#fef08a">
        <animate attributeName="x" values="120;700" dur="4.2s" repeatCount="indefinite"/>
        <animate attributeName="y" values="36;150" dur="4.2s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;0" dur="4.2s" repeatCount="indefinite"/>
      </rect>
      <!-- Observatory dome arch silhouettes -->
      <path d="M0,236 Q420,165 840,236 Z" fill="#1e293b" opacity="0.45"/>
      <!-- Terrace balcony & wooden railing -->
      <rect y="232" width="840" height="10" fill="#475569"/>
      <rect y="276" width="840" height="84" fill="#2c1e16"/>
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${20 + i * 48}" y="242" width="8" height="36" fill="#334155"/>`).join('')}
      <rect y="272" width="840" height="8" fill="#5c3d28"/>
      <!-- Brass Tripod Telescope on right balcony -->
      <line x1="654" y1="196" x2="608" y2="338" stroke="#94a3b8" stroke-width="6"/>
      <line x1="654" y1="196" x2="700" y2="338" stroke="#94a3b8" stroke-width="6"/>
      <line x1="654" y1="196" x2="654" y2="342" stroke="#64748b" stroke-width="5"/>
      <rect x="578" y="160" width="144" height="26" rx="4" transform="rotate(-24 650 173)" fill="#d97706" stroke="#fbbf24" stroke-width="2"/>
      <rect x="700" y="132" width="24" height="34" rx="3" transform="rotate(-24 712 149)" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/>
      <circle cx="654" cy="196" r="10" fill="#fbbf24"/>
      <!-- Left Observatory Desk & Terminal -->
      <rect x="44" y="218" width="380" height="14" fill="#6b4423"/>
      <rect x="64" y="232" width="16" height="110" fill="#452b15"/>
      <rect x="388" y="232" width="16" height="110" fill="#452b15"/>
      <rect x="92" y="114" width="256" height="104" rx="5" fill="#090d1a" stroke="${monitorAccent}" stroke-width="2"/>
      <rect x="100" y="122" width="240" height="88" fill="#0d1526"/>
      ${commitLines(110, 140, 35, 4)}
      <text x="110" y="200" font-family="ui-monospace, monospace" font-size="10.5" fill="${monitorAccent}">$ sky-watch --commits</text>
      <rect x="256" y="191" width="6" height="9" fill="${monitorAccent}"><animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/></rect>
      ${langBooks(308, 218, 5)}
      ${plaque(296, 18)}
    `);
  }

  if (sceneId === 'pixel-tokyo') {
    const rainDrops = Array.from({ length: 18 }, (_, i) => {
      const rx = 28 + i * 44;
      const ry = (i * 37) % 180;
      return `<rect x="${rx}" y="${ry}" width="2" height="14" fill="#7dd3fc" opacity="0.6"><animate attributeName="y" values="${ry};${ry + 180};${ry}" dur="${0.8 + (i % 3) * 0.25}s" repeatCount="indefinite"/></rect>`;
    }).join('');
    return wrapScene(`
      <rect width="840" height="360" fill="#0d0814"/>
      <!-- Alley Perspective Walls -->
      <polygon points="0,0 260,54 260,250 0,340" fill="#1b1129"/>
      <polygon points="840,0 580,54 580,250 840,340" fill="#170f24"/>
      <rect x="260" y="54" width="320" height="196" fill="#090512"/>
      <!-- Wet Reflective Alley Pavement -->
      <polygon points="0,340 260,250 580,250 840,340 840,360 0,360" fill="#11101d"/>
      <rect x="300" y="280" width="90" height="5" fill="#f43f5e" opacity="0.45"/>
      <rect x="440" y="294" width="108" height="6" fill="#22d3ee" opacity="0.4"/>
      <rect x="360" y="318" width="120" height="5" fill="#e879f9" opacity="0.35"/>
      <!-- Hanging Tokyo Neon Signs -->
      <rect x="48" y="34" width="54" height="162" rx="4" fill="#1f0a24" stroke="#f43f5e" stroke-width="3"/>
      <text x="75" y="72" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#fda4af">東</text>
      <text x="75" y="108" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#fda4af">京</text>
      <text x="75" y="144" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#22d3ee">開</text>
      <text x="75" y="180" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#22d3ee">発</text>
      <rect x="134" y="64" width="40" height="118" rx="3" fill="#0a1f2e" stroke="#22d3ee" stroke-width="2.5"/>
      <rect x="148" y="80" width="12" height="22" fill="#22d3ee"/><rect x="148" y="114" width="12" height="22" fill="#f43f5e"/><rect x="148" y="148" width="12" height="18" fill="#22d3ee"/>
      <rect x="728" y="40" width="58" height="170" rx="4" fill="#081c2b" stroke="#22d3ee" stroke-width="3"/>
      <text x="757" y="84" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#67e8f9">電</text>
      <text x="757" y="124" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#f43f5e">脳</text>
      <text x="757" y="164" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#67e8f9">室</text>
      <rect x="646" y="72" width="42" height="106" rx="3" fill="#240b1e" stroke="#f43f5e" stroke-width="2.5"/>
      ${rainDrops}
      <!-- Center Alley Coding Kiosk Terminal -->
      <rect x="282" y="102" width="276" height="128" rx="5" fill="#090712" stroke="#f43f5e" stroke-width="2.5"/>
      <rect x="292" y="112" width="256" height="108" fill="#0b1020"/>
      ${commitLines(304, 134, 36, 4)}
      <text x="304" y="206" font-family="ui-monospace, monospace" font-size="10.5" fill="#22d3ee">$ ssh tokyo-dev.local</text>
      <rect x="448" y="197" width="6" height="9" fill="#f43f5e"><animate attributeName="opacity" values="1;0;1" dur="0.9s" repeatCount="indefinite"/></rect>
      <!-- Neon Stall Counter & Ramen Bowl -->
      <rect x="262" y="232" width="316" height="18" fill="#311b47" stroke="#22d3ee" stroke-width="1.5"/>
      <rect x="530" y="214" width="28" height="18" rx="4" fill="#f43f5e"/>
      <rect x="538" y="202" width="2" height="10" fill="#e2e8f0" opacity="0.7"><animate attributeName="y" values="204;194;204" dur="1.8s" repeatCount="indefinite"/></rect>
      ${langBooks(272, 232, 6)}
      ${plaque(296, 16)}
    `);
  }

  if (sceneId === 'pixel-orbital') {
    const stars = [
      [48, 48], [92, 92], [148, 38], [186, 128], [64, 198], [122, 256],
      [684, 44], [748, 88], [792, 160], [662, 206], [768, 252], [710, 140],
    ]
      .map(
        ([sx, sy], i) =>
          `<rect x="${sx}" y="${sy}" width="3" height="3" fill="#e2e8f0"><animate attributeName="opacity" values="1;0.2;1" dur="${2 + (i % 3) * 0.6}s" repeatCount="indefinite"/></rect>`
      )
      .join('');
    return wrapScene(`
      <rect width="840" height="360" fill="#0b131e"/>
      <!-- Riveted Bulkhead Side Panels -->
      <rect x="0" y="0" width="220" height="360" fill="#182536" stroke="#334155" stroke-width="2"/>
      <rect x="620" y="0" width="220" height="360" fill="#182536" stroke="#334155" stroke-width="2"/>
      <rect x="20" y="22" width="180" height="150" rx="6" fill="#0f1824" stroke="#334155" stroke-width="2"/>
      <rect x="640" y="22" width="180" height="150" rx="6" fill="#0f1824" stroke="#334155" stroke-width="2"/>
      ${stars}
      <!-- Prominent Centered Spacecraft Earth Porthole -->
      <circle cx="420" cy="176" r="118" fill="#334155" stroke="#64748b" stroke-width="5"/>
      <circle cx="420" cy="176" r="108" fill="#1e293b"/>
      <clipPath id="earthPort"><circle cx="420" cy="176" r="102"/></clipPath>
      <g clip-path="url(#earthPort)">
        <rect x="310" y="68" width="220" height="220" fill="#020617"/>
        <circle cx="350" cy="112" r="2" fill="#fff"/><circle cx="486" cy="102" r="2" fill="#fff"/><circle cx="388" cy="90" r="1.5" fill="#fff"/>
        <circle cx="420" cy="236" r="118" fill="#0284c7"/>
        <circle cx="420" cy="236" r="118" fill="none" stroke="#38bdf8" stroke-width="5" opacity="0.7"/>
        <path d="M352,156 h42 v18 h-18 v12 h-24 z" fill="#22c55e" opacity="0.88"/>
        <path d="M438,162 h48 v22 h-26 v14 h-22 z" fill="#16a34a" opacity="0.88"/>
        <rect x="366" y="138" width="38" height="8" rx="4" fill="#f8fafc" opacity="0.8"/>
        <rect x="444" y="148" width="44" height="7" rx="3" fill="#f8fafc" opacity="0.75"/>
        <rect x="328" y="102" width="12" height="5" fill="#facc15"><animate attributeName="x" values="320;505;320" dur="9s" repeatCount="indefinite"/></rect>
      </g>
      <!-- Left HUD Telemetry Monitor (commits) -->
      <rect x="28" y="34" width="164" height="126" rx="4" fill="#070e17" stroke="#22d3ee" stroke-width="1.5"/>
      ${commitLines(36, 56, 22, 5)}
      <text x="36" y="146" font-family="ui-monospace, monospace" font-size="10" fill="#22d3ee">$ orbit --sync</text>
      <!-- Right HUD Console & Stack -->
      <rect x="648" y="34" width="164" height="126" rx="4" fill="#070e17" stroke="#22d3ee" stroke-width="1.5"/>
      <text x="658" y="56" font-family="ui-monospace, monospace" font-size="10.5" fill="#22d3ee">&gt; CARGO STACK</text>
      ${langBooks(662, 144, 6)}
      <!-- Bottom Cockpit Desk Strip -->
      <rect x="0" y="302" width="840" height="58" fill="#132030" stroke="#334155" stroke-width="2"/>
      ${plaque(296, 12)}
    `);
  }

  if (sceneId === 'pixel-matcha') {
    const hangingVines = [48, 124, 212, 628, 706, 780]
      .map(
        (vx, i) =>
          `<rect x="${vx}" y="0" width="6" height="${76 + (i % 3) * 24}" fill="#15803d"/>` +
          `<rect x="${vx - 8}" y="${28 + (i % 2) * 14}" width="12" height="8" fill="#4ade80"/>` +
          `<rect x="${vx + 4}" y="${52 + (i % 2) * 18}" width="12" height="8" fill="#84cc16"/>` +
          `<rect x="${vx - 6}" y="${70 + (i % 3) * 18}" width="10" height="8" fill="#22c55e"/>`
      )
      .join('');
    return wrapScene(`
      <rect width="840" height="270" fill="#dcfce7"/>
      <!-- Sunlit Conservatory Glass Grid -->
      ${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 92}" y="0" width="6" height="270" fill="#166534" opacity="0.25"/>`).join('')}
      <rect y="94" width="840" height="6" fill="#166534" opacity="0.25"/>
      <rect y="192" width="840" height="6" fill="#166534" opacity="0.25"/>
      <!-- Sunbeam diagonal -->
      <polygon points="120,0 320,0 480,270 240,270" fill="#fef9c3" opacity="0.32"/>
      <!-- Timber Greenhouse Floor -->
      <rect y="270" width="840" height="90" fill="#5c4028"/>
      <rect y="270" width="840" height="8" fill="#3f6212"/>
      ${hangingVines}
      <!-- Lush Potted Ferns & Plants left & right -->
      <rect x="40" y="226" width="38" height="44" fill="#b45309"/><rect x="34" y="220" width="50" height="8" fill="#d97706"/>
      <rect x="26" y="180" width="28" height="16" fill="#16a34a"/><rect x="52" y="168" width="32" height="20" fill="#22c55e"/><rect x="38" y="194" width="36" height="26" fill="#15803d"/>
      <rect x="112" y="236" width="34" height="34" fill="#9a3412"/><rect x="108" y="230" width="42" height="7" fill="#c2410c"/>
      <rect x="104" y="200" width="46" height="30" fill="#65a30d"/><rect x="116" y="182" width="26" height="20" fill="#84cc16"/>
      <rect x="742" y="222" width="42" height="48" fill="#b45309"/><rect x="736" y="216" width="54" height="8" fill="#d97706"/>
      <rect x="726" y="164" width="70" height="52" fill="#15803d"/><rect x="744" y="144" width="38" height="24" fill="#4ade80"/>
      <rect x="668" y="236" width="34" height="34" fill="#9a3412"/><rect x="664" y="230" width="42" height="7" fill="#c2410c"/>
      <rect x="660" y="196" width="48" height="34" fill="#22c55e"/>
      <!-- Cedar Greenhouse Desk & Monitor -->
      <rect x="236" y="214" width="368" height="14" fill="#78350f"/>
      <rect x="254" y="228" width="16" height="84" fill="#451a03"/>
      <rect x="570" y="228" width="16" height="84" fill="#451a03"/>
      <rect x="292" y="96" width="256" height="110" rx="5" fill="#0f1f14" stroke="#84cc16" stroke-width="2.5"/>
      <rect x="302" y="106" width="236" height="90" fill="#14291a"/>
      ${commitLines(312, 126, 34, 4)}
      <text x="312" y="186" font-family="ui-monospace, monospace" font-size="10.5" fill="#a3e635">$ brew matcha --commits</text>
      <rect x="480" y="177" width="6" height="9" fill="#a3e635"><animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/></rect>
      <!-- Steaming Ceramic Matcha Bowl -->
      <rect x="558" y="194" width="24" height="20" rx="4" fill="#bef264"/><rect x="562" y="196" width="16" height="4" fill="#3f6212"/>
      <rect x="568" y="178" width="3" height="10" fill="#15803d" opacity="0.6"><animate attributeName="y" values="182;166;182" dur="2.1s" repeatCount="indefinite"/></rect>
      ${langBooks(244, 214, 3)}
      ${plaque(296, 18)}
    `);
  }

  if (sceneId === 'pixel-vaporwave') {
    const gridH = Array.from({ length: 8 }, (_, i) => {
      const y = 210 + i * 20;
      return `<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#22d3ee" stroke-opacity="0.65" stroke-width="1.5"/>`;
    }).join('');
    const gridV = Array.from({ length: 15 }, (_, i) => {
      const xTop = 420 + (i - 7) * 44;
      const xBot = 420 + (i - 7) * 116;
      return `<line x1="${xTop}" y1="210" x2="${xBot}" y2="360" stroke="#e879f9" stroke-opacity="0.55" stroke-width="1.5"/>`;
    }).join('');
    return wrapScene(`
      <defs>
        <linearGradient id="vwSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e0b36"/><stop offset="55%" stop-color="#6b1d6e"/><stop offset="100%" stop-color="#db2777"/>
        </linearGradient>
      </defs>
      <rect width="840" height="210" fill="url(#vwSky)"/>
      <!-- Striped Hot-Pink Retro Sun -->
      <circle cx="420" cy="154" r="92" fill="#f472b6"/>
      <rect x="320" y="138" width="200" height="6" fill="#701a75"/>
      <rect x="320" y="156" width="200" height="8" fill="#701a75"/>
      <rect x="320" y="176" width="200" height="10" fill="#701a75"/>
      <rect x="320" y="196" width="200" height="14" fill="#701a75"/>
      <!-- Retro Neon Horizon Floor -->
      <rect y="210" width="840" height="150" fill="#120624"/>
      ${gridH}${gridV}
      <!-- Palm Tree Silhouettes -->
      <rect x="92" y="114" width="10" height="122" fill="#090314"/>
      <path d="M97,118 L34,98 L62,126 Z M97,118 L158,94 L126,126 Z M97,118 L48,144 L80,136 Z M97,118 L148,142 L114,136 Z" fill="#090314"/>
      <rect x="742" y="128" width="8" height="108" fill="#090314"/>
      <path d="M746,130 L692,112 L718,136 Z M746,130 L798,110 L772,136 Z" fill="#090314"/>
      <!-- Floating Synth Terminal -->
      <rect x="276" y="114" width="288" height="122" rx="6" fill="#0d051a" fill-opacity="0.92" stroke="#22d3ee" stroke-width="2.5"/>
      ${commitLines(292, 138, 38, 4)}
      <text x="292" y="216" font-family="ui-monospace, monospace" font-size="10.5" fill="#e879f9">$ synthwave --deploy</text>
      <rect x="444" y="207" width="6" height="9" fill="#22d3ee"><animate attributeName="opacity" values="1;0;1" dur="0.95s" repeatCount="indefinite"/></rect>
      ${langBooks(600, 236, 5)}
      ${plaque(296, 16)}
    `);
  }

  if (sceneId === 'pixel-dungeon') {
    const bricks = Array.from({ length: 12 }, (_, r) =>
      Array.from({ length: 15 }, (_, c) => {
        const bx = c * 60 + (r % 2 === 0 ? 0 : 30) - 20;
        return `<rect x="${bx}" y="${r * 24}" width="56" height="20" rx="2" fill="#292125" opacity="0.65"/>`;
      }).join('')
    ).join('');
    return wrapScene(`
      <rect width="840" height="284" fill="#171215"/>
      ${bricks}
      <rect y="284" width="840" height="76" fill="#2b2327"/>
      <!-- Gothic Arched Window -->
      <path d="M84,210 L84,116 Q138,52 192,116 L192,210 Z" fill="#090d1f" stroke="#44403c" stroke-width="6"/>
      <circle cx="154" cy="116" r="14" fill="#fef08a"/><rect x="136" y="56" width="4" height="154" fill="#44403c"/><rect x="84" y="148" width="108" height="4" fill="#44403c"/>
      <!-- Two Flickering Torches -->
      <rect x="242" y="114" width="8" height="32" fill="#78350f"/>
      <circle cx="246" cy="106" r="32" fill="#f97316" opacity="0.16"/>
      <rect x="238" y="98" width="16" height="16" fill="#ea580c"><animate attributeName="height" values="14;20;12;16" dur="0.6s" repeatCount="indefinite"/></rect>
      <rect x="241" y="92" width="10" height="10" fill="#fde047"/>
      <rect x="590" y="114" width="8" height="32" fill="#78350f"/>
      <circle cx="594" cy="106" r="32" fill="#f97316" opacity="0.16"/>
      <rect x="586" y="98" width="16" height="16" fill="#ea580c"><animate attributeName="height" values="16;12;20;14" dur="0.65s" repeatCount="indefinite"/></rect>
      <rect x="589" y="92" width="10" height="10" fill="#fde047"/>
      <!-- Oak Rune Desk & Arcane Terminal -->
      <rect x="272" y="216" width="296" height="14" fill="#5c3a21"/>
      <rect x="288" y="230" width="16" height="78" fill="#3e2715"/>
      <rect x="536" y="230" width="16" height="78" fill="#3e2715"/>
      <rect x="304" y="98" width="232" height="110" rx="5" fill="#120c10" stroke="#fb923c" stroke-width="2.5"/>
      <rect x="314" y="108" width="212" height="90" fill="#1a1116"/>
      ${commitLines(324, 128, 30, 4)}
      <text x="324" y="186" font-family="ui-monospace, monospace" font-size="10.5" fill="#fcd34d">$ cast --build-spell</text>
      <!-- Alchemist Potion Shelf -->
      <rect x="650" y="168" width="146" height="8" fill="#5c3a21"/>
      <rect x="666" y="144" width="16" height="24" rx="4" fill="#a855f7"/><rect x="670" y="138" width="8" height="6" fill="#e2e8f0"/>
      <rect x="694" y="148" width="16" height="20" rx="4" fill="#22d3ee"/><rect x="698" y="142" width="8" height="6" fill="#e2e8f0"/>
      ${langBooks(722, 168, 4)}
      ${plaque(296, 18)}
    `);
  }

  if (sceneId === 'pixel-subway') {
    const passingLights = Array.from({ length: 6 }, (_, i) => (
      `<rect x="${40 + i * 140}" y="96" width="28" height="10" fill="#fde68a" opacity="0.85"><animate attributeName="x" values="${40 + i * 140};${40 + i * 140 - 240};${40 + i * 140}" dur="1.4s" repeatCount="indefinite"/></rect>`
    )).join('');
    return wrapScene(`
      <rect width="840" height="360" fill="#161b26"/>
      <!-- Tunnel Windows -->
      ${[56, 306, 556].map((wx) => `<rect x="${wx}" y="58" width="228" height="122" rx="12" fill="#090c14" stroke="#475569" stroke-width="4"/>`).join('')}
      <g opacity="0.9">${passingLights}</g>
      <!-- Metro Handrail & Hanging Grab Straps -->
      <rect x="30" y="34" width="780" height="5" fill="#94a3b8"/>
      ${[120, 240, 600, 720].map((hx) => `<line x1="${hx}" y1="39" x2="${hx}" y2="66" stroke="#cbd5e1" stroke-width="2"/><polygon points="${hx - 8},66 ${hx + 8},66 ${hx + 11},84 ${hx - 11},84" fill="none" stroke="#fbbf24" stroke-width="3"/>`).join('')}
      <!-- Transit Route LED Strip -->
      <rect x="190" y="20" width="460" height="18" rx="9" fill="#090d16" stroke="#fbbf24" stroke-width="1.5"/>
      <line x1="214" y1="29" x2="626" y2="29" stroke="#334155" stroke-width="3"/>
      ${[214, 296, 378, 460, 542, 626].map((sx, idx) => `<circle cx="${sx}" cy="29" r="4" fill="${idx <= 3 ? '#fbbf24' : '#475569'}"/>`).join('')}
      <!-- Train Seats & Commuter Coding Desk -->
      <rect y="264" width="840" height="96" fill="#0f131c"/>
      <rect x="44" y="220" width="160" height="44" rx="6" fill="#1e3a8a"/><rect x="636" y="220" width="160" height="44" rx="6" fill="#1e3a8a"/>
      <rect x="266" y="228" width="308" height="12" fill="#475569"/>
      <rect x="298" y="114" width="244" height="106" rx="5" fill="#0a0e17" stroke="#fbbf24" stroke-width="2"/>
      ${commitLines(310, 134, 33, 4)}
      <text x="310" y="206" font-family="ui-monospace, monospace" font-size="10.5" fill="#fbbf24">$ metro --git-log</text>
      ${langBooks(650, 220, 5)}
      ${plaque(296, 46)}
    `);
  }

  if (sceneId === 'pixel-aquarium') {
    const bubbles = [108, 174, 260, 588, 672, 744]
      .map(
        (bx, i) =>
          `<circle cx="${bx}" cy="${180 - i * 14}" r="${3 + (i % 3)}" fill="none" stroke="#bae6fd" stroke-width="1.5"><animate attributeName="cy" values="230;30;230" dur="${3.2 + i * 0.5}s" repeatCount="indefinite"/></circle>`
      )
      .join('');
    return wrapScene(`
      <defs>
        <linearGradient id="seaWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#042f4b"/><stop offset="100%" stop-color="#021324"/>
        </linearGradient>
      </defs>
      <rect width="840" height="270" fill="url(#seaWall)"/>
      <!-- Glass Aquarium Steel Frame -->
      <rect x="18" y="14" width="804" height="248" rx="8" fill="none" stroke="#1e3a5f" stroke-width="6"/>
      <!-- Swaying Kelp Forest -->
      ${[58, 86, 132, 718, 756, 788].map((kx, i) => `<rect x="${kx}" y="${150 + (i % 2) * 24}" width="10" height="110" rx="4" fill="${i % 2 === 0 ? '#059669' : '#10b981'}" opacity="0.72"/>`).join('')}
      <!-- Animated Swimming Bioluminescent Fish -->
      <g><rect x="120" y="96" width="26" height="12" rx="4" fill="#38bdf8"/><polygon points="120,102 108,94 108,110" fill="#0284c7"/><animateTransform attributeName="transform" type="translate" values="0,0;44,0;0,0" dur="6s" repeatCount="indefinite"/></g>
      <g><rect x="660" y="132" width="30" height="14" rx="5" fill="#f59e0b"/><polygon points="690,139 702,131 702,147" fill="#d97706"/><animateTransform attributeName="transform" type="translate" values="0,0;-52,0;0,0" dur="5.2s" repeatCount="indefinite"/></g>
      <g><rect x="160" y="168" width="20" height="10" rx="3" fill="#a78bfa"/><animateTransform attributeName="transform" type="translate" values="0,0;32,0;0,0" dur="4.6s" repeatCount="indefinite"/></g>
      ${bubbles}
      <!-- Deep Sea Lounge Floor & Desk -->
      <rect y="270" width="840" height="90" fill="#061221"/>
      <rect x="242" y="216" width="356" height="14" fill="#1e293b"/>
      <rect x="262" y="230" width="16" height="92" fill="#0f172a"/>
      <rect x="562" y="230" width="16" height="92" fill="#0f172a"/>
      <rect x="306" y="100" width="228" height="108" rx="6" fill="#04101d" stroke="#38bdf8" stroke-width="2"/>
      ${commitLines(318, 122, 31, 4)}
      <text x="318" y="196" font-family="ui-monospace, monospace" font-size="10.5" fill="#67e8f9">$ dive --commits</text>
      ${langBooks(248, 216, 3)}
      ${plaque(296, 20)}
    `);
  }

  if (sceneId === 'pixel-rooftop') {
    const skyline = [
      [20, 120, 56, 130], [82, 92, 64, 158], [154, 140, 48, 110],
      [616, 108, 62, 142], [684, 82, 58, 168], [750, 128, 70, 122],
    ]
      .map(
        ([bx, by, bw, bh]) =>
          `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#181b34"/>` +
          `<rect x="${bx + 10}" y="${by + 16}" width="8" height="8" fill="#fde047" opacity="0.8"/>` +
          `<rect x="${bx + 26}" y="${by + 36}" width="8" height="8" fill="#fb7185" opacity="0.8"/>` +
          `<rect x="${bx + 14}" y="${by + 58}" width="8" height="8" fill="#38bdf8" opacity="0.7"/>`
      )
      .join('');
    const bulbs = Array.from({ length: 13 }, (_, i) => {
      const bx = 46 + i * 62;
      const by = 42 + Math.round(Math.sin((i / 12) * Math.PI) * 26);
      return `<circle cx="${bx}" cy="${by}" r="4.5" fill="#fde047"><animate attributeName="opacity" values="1;0.45;1" dur="${1.8 + (i % 3) * 0.4}s" repeatCount="indefinite"/></circle>`;
    }).join('');
    return wrapScene(`
      <rect width="840" height="250" fill="#0f1024"/>
      ${skyline}
      <!-- Festoon String Lights -->
      <path d="M0,30 Q420,98 840,30" fill="none" stroke="#475569" stroke-width="2"/>
      ${bulbs}
      <!-- Rooftop Concrete Floor & Guardrail -->
      <rect y="232" width="840" height="6" fill="#475569"/>
      <rect y="250" width="840" height="110" fill="#1f2438"/>
      <!-- Outdoor Crate Desk & Terminal -->
      <rect x="248" y="212" width="344" height="14" fill="#6b4423"/>
      <rect x="268" y="226" width="16" height="90" fill="#4a2e16"/>
      <rect x="556" y="226" width="16" height="90" fill="#4a2e16"/>
      <rect x="304" y="102" width="232" height="104" rx="5" fill="#0b0d1a" stroke="#fb7185" stroke-width="2.5"/>
      ${commitLines(316, 122, 31, 4)}
      <text x="316" y="194" font-family="ui-monospace, monospace" font-size="10.5" fill="#fb7185">$ seoul-night --log</text>
      ${langBooks(650, 250, 5)}
      ${plaque(296, 16)}
    `);
  }

  if (sceneId === 'pixel-arctic') {
    return wrapScene(`
      <rect width="840" height="270" fill="#06131f"/>
      <!-- Animated Aurora Borealis Ribbons -->
      <path d="M0,90 Q180,32 360,84 T720,64 L840,76 L840,148 Q620,118 420,152 T0,136 Z" fill="#10b981" opacity="0.34">
        <animate attributeName="opacity" values="0.25;0.55;0.25" dur="4.2s" repeatCount="indefinite"/>
      </path>
      <path d="M0,118 Q210,72 440,108 T840,94 L840,142 Q560,158 320,132 T0,154 Z" fill="#a855f7" opacity="0.22"/>
      <!-- Snowy Mountain Peaks -->
      <polygon points="0,248 120,146 250,248" fill="#1e3a5f"/><polygon points="94,168 120,146 148,170 124,164" fill="#e2e8f0"/>
      <polygon points="560,248 700,138 840,248" fill="#1e3a5f"/><polygon points="670,162 700,138 730,164 704,158" fill="#e2e8f0"/>
      <!-- Polar Igloo Dome Frame -->
      <path d="M0,0 L840,0 L840,270 L790,270 Q760,40 420,40 Q80,40 50,270 L0,270 Z" fill="#16354d" opacity="0.88"/>
      <rect y="270" width="840" height="90" fill="#0c2233"/>
      <!-- Polar Outpost Desk & Warm Glow -->
      <rect x="252" y="216" width="336" height="14" fill="#334155"/>
      <rect x="268" y="230" width="16" height="84" fill="#1e293b"/>
      <rect x="556" y="230" width="16" height="84" fill="#1e293b"/>
      <rect x="306" y="102" width="228" height="106" rx="5" fill="#07111a" stroke="#34d399" stroke-width="2"/>
      ${commitLines(318, 122, 31, 4)}
      <text x="318" y="196" font-family="ui-monospace, monospace" font-size="10.5" fill="#34d399">$ aurora --telemetry</text>
      ${langBooks(254, 216, 3)}
      ${plaque(296, 16)}
    `);
  }

  if (sceneId === 'pixel-bamboo') {
    const bambooStalks = [54, 96, 148, 692, 744, 788]
      .map(
        (bx, i) =>
          `<rect x="${bx}" y="0" width="12" height="260" fill="${i % 2 === 0 ? '#15803d' : '#166534'}"/>` +
          `<rect x="${bx - 2}" y="68" width="16" height="3" fill="#4ade80"/><rect x="${bx - 2}" y="148" width="16" height="3" fill="#4ade80"/>`
      )
      .join('');
    const fireflies = [
      [182, 118], [224, 174], [620, 126], [658, 184],
    ]
      .map(
        ([fx, fy], i) =>
          `<circle cx="${fx}" cy="${fy}" r="3" fill="#fef08a"><animate attributeName="opacity" values="1;0.15;1" dur="${2.1 + i * 0.4}s" repeatCount="indefinite"/></circle>`
      )
      .join('');
    return wrapScene(`
      <rect width="840" height="264" fill="#0d1b12"/>
      ${bambooStalks}${fireflies}
      <!-- Shoji Veranda Framing & Lantern -->
      <rect x="0" y="0" width="28" height="264" fill="#452714"/>
      <rect x="812" y="0" width="28" height="264" fill="#452714"/>
      <rect x="196" y="34" width="28" height="46" rx="10" fill="#f97316" stroke="#fde047" stroke-width="2"/>
      <circle cx="210" cy="57" r="32" fill="#fb923c" opacity="0.18"/>
      <!-- Wooden Engawa Deck -->
      <rect y="264" width="840" height="96" fill="#4a2e16"/>
      <rect x="242" y="210" width="356" height="14" fill="#704826"/>
      <rect x="306" y="96" width="228" height="106" rx="5" fill="#0d140d" stroke="#a3e635" stroke-width="2"/>
      ${commitLines(318, 116, 31, 4)}
      <text x="318" y="190" font-family="ui-monospace, monospace" font-size="10.5" fill="#a3e635">$ zen --git-status</text>
      ${langBooks(610, 264, 5)}
      ${plaque(296, 16)}
    `);
  }

  if (sceneId === 'pixel-steampunk') {
    return wrapScene(`
      <rect width="840" height="284" fill="#1e130d"/>
      <!-- Arched Brass Skyship Windows with Clouds -->
      ${[76, 622].map((wx) => `
        <rect x="${wx}" y="58" width="142" height="132" rx="71" fill="#2d1d2e" stroke="#d97706" stroke-width="5"/>
        <rect x="${wx + 20}" y="128" width="66" height="18" rx="9" fill="#fed7aa" opacity="0.7"/>
        <rect x="${wx + 56}" y="102" width="54" height="14" rx="7" fill="#fdba74" opacity="0.55"/>
      `).join('')}
      <!-- Rotating Clockwork Brass Gears -->
      <g transform="translate(248 92)">
        <circle r="24" fill="none" stroke="#f59e0b" stroke-width="8" stroke-dasharray="10 6">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>
        </circle>
        <circle r="10" fill="#b45309"/>
      </g>
      <g transform="translate(592 92)">
        <circle r="24" fill="none" stroke="#d97706" stroke-width="8" stroke-dasharray="10 6">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="14s" repeatCount="indefinite"/>
        </circle>
        <circle r="10" fill="#92400e"/>
      </g>
      <!-- Mahogany Bridge Floor & Console -->
      <rect y="284" width="840" height="76" fill="#3b2314"/>
      <rect x="242" y="214" width="356" height="16" fill="#78350f" stroke="#d97706" stroke-width="1.5"/>
      <rect x="304" y="100" width="232" height="106" rx="6" fill="#140c08" stroke="#f59e0b" stroke-width="2.5"/>
      ${commitLines(316, 122, 31, 4)}
      <text x="316" y="194" font-family="ui-monospace, monospace" font-size="10.5" fill="#fbbf24">$ airship --helm-log</text>
      ${langBooks(650, 284, 5)}
      ${plaque(296, 16)}
    `);
  }

  // Suppress unused variable warnings cleanly
  void wallBg;
  void stripeBg;
  void trimBg;
  return null;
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

  const customScene = renderBespokePixelScene({
    sceneId,
    nameLabel,
    roomLabel,
    commits,
    languages,
    weather: params.weather,
    monitorAccent,
    monitorText,
    wallBg,
    stripeBg,
    trimBg,
  });
  if (customScene) return customScene;

  const isDay = params.weather.endsWith('-day');
  const isRain = params.weather.startsWith('rain');
  const isCloudy = params.weather.startsWith('cloudy') || isRain;
  const skyFill = isDay ? '#22456e' : '#0b1222';

  // Vertical wallpaper stripes for classic Pixel Studio rooms
  const wallDecor: string[] = [];
  for (let x = 24; x < 840; x += 28) {
    wallDecor.push(`<rect x="${x}" y="0" width="12" height="284" fill="${stripeBg}" opacity="0.55"/>`);
  }

  const planks: string[] = [];
  for (let y = 286; y < 360; y += 18) {
    planks.push(`<line x1="0" y1="${y}" x2="840" y2="${y}" stroke="#3a2718" stroke-width="1.5"/>`);
  }

  // Window sky elements
  const skyContent: string[] = [];
  if (!isDay) {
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
  } else {
    skyContent.push(
      `<rect x="168" y="66" width="18" height="18" fill="#fde047"/>` +
        `<rect x="172" y="62" width="10" height="26" fill="#fde047"/>` +
        `<rect x="164" y="70" width="26" height="10" fill="#fde047"/>`
    );
  }

  if (sceneId === 'pixel-sakura') {
    [[96, 86], [128, 118], [164, 96], [148, 138]].forEach(([px, py], i) => {
      skyContent.push(
        `<rect x="${px}" y="${py}" width="4" height="4" fill="#f9a8d4"><animate attributeName="y" values="${py};160;${py}" dur="${2.5 + i * 0.4}s" repeatCount="indefinite"/></rect>`
      );
    });
  }

  if (isCloudy) {
    skyContent.push(
      `<g opacity="0.88">` +
        `<rect x="86" y="88" width="38" height="10" fill="#94a3b8"/>` +
        `<rect x="94" y="82" width="22" height="8" fill="#cbd5e1"/>` +
        `<rect x="140" y="106" width="44" height="10" fill="#64748b"/>` +
        `<rect x="150" y="100" width="24" height="8" fill="#94a3b8"/>` +
        `</g>`
    );
  }

  if (isRain) {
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

  const commitLinesSvg = commits
    .map((line, i) => {
      const yPos = 114 + i * 14;
      const safe = escapeXml(truncateText(line, 33));
      return `<text x="328" y="${yPos}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" fill="${monitorText}">${safe}</text>`;
    })
    .join('');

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

  const extraClassicProp =
    sceneId === 'pixel-arcade'
      ? `<rect x="786" y="138" width="44" height="148" rx="4" fill="#1e1b4b" stroke="#facc15" stroke-width="2"/><rect x="794" y="156" width="28" height="32" fill="#0ea5e9"/><rect x="798" y="196" width="20" height="8" fill="#facc15"/>`
      : sceneId === 'pixel-gameboy'
      ? `<rect x="260" y="186" width="24" height="16" rx="2" fill="#9ca3af"/><rect x="264" y="189" width="16" height="8" fill="#4d7c0f"/>`
      : '';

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
    <rect x="0" y="284" width="840" height="76" fill="#4f3622"/>
    ${planks.join('')}

    <!-- Top Framed Name Plaque -->
    <rect x="292" y="18" width="256" height="44" fill="#0d1119" stroke="#d8dee9" stroke-width="3"/>
    <rect x="296" y="22" width="248" height="36" fill="none" stroke="${monitorAccent}" stroke-opacity="0.5" stroke-width="1"/>
    <text x="420" y="46" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="18" font-weight="700" letter-spacing="2.2" fill="#f8fafc">${nameLabel}</text>

    <!-- Left Window -->
    <rect x="70" y="52" width="142" height="116" fill="#3a2819"/>
    <g clip-path="url(#winClip)">
      <rect x="76" y="58" width="130" height="104" fill="${skyFill}"/>
      ${skyContent.join('')}
    </g>
    <rect x="139" y="58" width="4" height="104" fill="#3a2819"/>
    <rect x="76" y="108" width="130" height="4" fill="#3a2819"/>
    <rect x="64" y="166" width="154" height="10" fill="#6b4423"/>

    <!-- Desk Lamp Light Glow -->
    <polygon points="274,142 238,200 310,200" fill="${monitorAccent}" opacity="0.09"/>
    <rect x="266" y="138" width="22" height="12" fill="#94a3b8"/>
    <rect x="275" y="150" width="4" height="50" fill="#64748b"/>
    <rect x="262" y="196" width="30" height="6" fill="#475569"/>

    <!-- Desk & Chair -->
    <rect x="242" y="202" width="356" height="14" fill="#704826"/>
    <rect x="242" y="216" width="356" height="6" fill="#4e3118"/>
    <rect x="260" y="222" width="16" height="74" fill="#4e3118"/>
    <rect x="564" y="222" width="16" height="74" fill="#4e3118"/>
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

    <!-- Coffee Mug -->
    <rect x="518" y="182" width="16" height="20" fill="#f1f5f9"/>
    <rect x="534" y="186" width="5" height="10" fill="none" stroke="#f1f5f9" stroke-width="2"/>
    <rect x="520" y="184" width="12" height="3" fill="#78350f"/>

    <!-- Wall Clock -->
    <circle cx="708" cy="64" r="22" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>
    <rect x="707" y="51" width="2.5" height="13" fill="#0f172a"/>
    <rect x="708" y="62" width="10" height="2.5" fill="#0f172a"/>

    <!-- Bookshelves & Language Books -->
    <rect x="636" y="148" width="144" height="8" fill="#704826"/>
    ${booksTop.join('')}
    <rect x="636" y="208" width="144" height="8" fill="#704826"/>
    ${booksBottom.join('')}

    <!-- Potted Plant -->
    <rect x="150" y="260" width="28" height="28" fill="#b45309"/>
    <rect x="146" y="256" width="36" height="6" fill="#d97706"/>
    <rect x="160" y="230" width="8" height="26" fill="#15803d"/>
    <rect x="142" y="232" width="18" height="8" fill="#22c55e"/>
    <rect x="168" y="226" width="18" height="8" fill="#22c55e"/>
    <rect x="152" y="218" width="22" height="8" fill="#4ade80"/>
    ${extraClassicProp}

    <!-- Sleeping Orange Pixel Cat -->
    <rect x="640" y="274" width="44" height="16" fill="#f59e0b"/>
    <rect x="634" y="268" width="16" height="14" fill="#f59e0b"/>
    <rect x="634" y="264" width="4" height="4" fill="#fbbf24"/>
    <rect x="646" y="264" width="4" height="4" fill="#fbbf24"/>
    <rect x="684" y="282" width="18" height="6" fill="#d97706"/>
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
  sectionTitle?: string;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const headingLabel = escapeXml((params.sectionTitle || 'ABOUT').toUpperCase());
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
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ${headingLabel}</text>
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
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ${headingLabel}</text>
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
  <text x="28" y="34" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ${headingLabel}</text>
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
    38,
    2
  );
  const langName = params.language || 'Code';
  const langDisplay = truncateText(langName, 12);
  const langIconX = Math.max(248, Math.round(388 - langDisplay.length * 6.9 - 22));
  const sprite = renderSymmetricPixelSprite(params.name || 'repo', 18, 34, 64);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="408" height="132" viewBox="0 0 408 132" role="img" aria-label="Project ${safeName}">
  <rect x="0.5" y="0.5" width="407" height="131" rx="12" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  ${sprite}
  <text x="98" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14.5" font-weight="700" fill="${p.textPrimary}">${safeName}</text>
  ${descLines
    .map(
      (line, idx) =>
        `<text x="98" y="${55 + idx * 18}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${p.textSecondary}">${escapeXml(line)}</text>`
    )
    .join('')}
  <text x="98" y="114" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" font-weight="600" fill="${p.accent}">★ ${params.stars.toLocaleString()}</text>
  ${renderTechIconSvg(langName, langIconX, 102, 14)}
  <text x="390" y="113" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="${p.textMuted}">${escapeXml(langDisplay)}</text>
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
  sectionTitle?: string;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const headingLabel = escapeXml((params.sectionTitle || 'ACTIVITY').toUpperCase());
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
  <text x="28" y="29" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ${headingLabel}</text>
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
  sectionTitle?: string;
}): string {
  const p = params.palette || DEFAULT_PIXEL_PALETTE;
  const headingLabel = escapeXml((params.sectionTitle || 'TECH STACK').toUpperCase());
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
  <text x="28" y="30" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.accent}">&gt; ${headingLabel}</text>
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
