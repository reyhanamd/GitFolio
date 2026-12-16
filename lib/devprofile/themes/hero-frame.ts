import { renderTechIconSvg } from '../tech.icons.svg';
import {
  escapeXml,
  renderAvatarPixelGridSvg,
  truncateText,
} from '../pixel-studio.svg';
import type { VisualHeroInput, VisualThemeCatalogItem } from './types';

export function wrapSceneHeroSvg(params: {
  input: VisualHeroInput;
  spec: VisualThemeCatalogItem;
  sceneArtwork: string;
  badgeText: string;
  frameStyle?: 'cinematic' | 'comic' | 'tactical';
}): string {
  const { input, spec, sceneArtwork, badgeText, frameStyle = 'cinematic' } = params;
  const c = spec.heroColors;
  const safeName = escapeXml(truncateText(input.displayName || input.username, 24));
  const safeHandle = escapeXml(`@${input.username}`);
  const safeLoc = escapeXml(truncateText(input.location || 'GitHub Open Source', 22));
  const safeBio = escapeXml(
    truncateText(
      (input.bio || 'Building public open-source software & creative developer tools.')
        .replace(/\r?\n/g, ' ')
        .trim(),
      56
    )
  );

  const hasContribs = typeof input.totalContributions === 'number';
  const fourthVal = hasContribs ? input.totalContributions ?? 0 : input.events;
  const fourthLabel = hasContribs ? 'CONTRIBS' : 'EVENTS';

  const avatarEl = input.avatarDataUri
    ? `<clipPath id="sceneAvClip"><rect x="28" y="232" width="58" height="58" rx="12"/></clipPath>
       <rect x="26" y="230" width="62" height="62" rx="14" fill="#070812" stroke="${c.accent}" stroke-width="2"/>
       <image href="${input.avatarDataUri}" x="28" y="232" width="58" height="58" clip-path="url(#sceneAvClip)" preserveAspectRatio="xMidYMid slice"/>`
    : input.avatarPixelGrid && input.avatarPixelGrid.length > 0
    ? renderAvatarPixelGridSvg(input.avatarPixelGrid, 28, 232, 58, 12)
    : `<rect x="28" y="232" width="58" height="58" rx="12" fill="${c.bg2}" stroke="${c.accent}" stroke-width="2"/>
       <text x="57" y="269" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" font-weight="800" fill="${c.accent}">${escapeXml(
         (input.username[0] || 'D').toUpperCase()
       )}</text>`;

  const langs = input.languages.slice(0, 3);
  const langChips = langs
    .map((lang, idx) => {
      const px = 28 + idx * 124;
      return `
        <rect x="${px}" y="308" width="116" height="24" rx="6" fill="#070812" fill-opacity="0.88" stroke="${c.accent}" stroke-opacity="0.58"/>
        ${renderTechIconSvg(lang.name, px + 7, 313, 14)}
        <text x="${px + 25}" y="324" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#f8fafc">${escapeXml(
          truncateText(lang.name, 11)
        )}</text>`;
    })
    .join('');

  const upperBadge = badgeText.toUpperCase();
  const badgeW = Math.max(196, Math.min(430, Math.round(upperBadge.length * 7.1 + 32)));

  const borderMarkup =
    frameStyle === 'comic'
      ? `<rect x="10" y="10" width="820" height="340" rx="10" fill="none" stroke="#ffffff" stroke-opacity="0.26" stroke-width="1.4"/>
         <rect x="13" y="13" width="814" height="334" rx="8" fill="none" stroke="${c.accent}" stroke-opacity="0.4" stroke-width="1"/>`
      : frameStyle === 'tactical'
      ? `<rect x="10" y="10" width="820" height="340" rx="10" fill="none" stroke="${c.accent}" stroke-opacity="0.34" stroke-width="1.2"/>
         <path d="M16 30 V16 H30 M810 16 H824 V30 M16 330 V344 H30 M810 344 H824 V330" fill="none" stroke="${c.accent}" stroke-opacity="0.82" stroke-width="2"/>`
      : `<rect x="10" y="10" width="820" height="340" rx="10" fill="none" stroke="#f8fafc" stroke-opacity="0.22" stroke-width="1.2"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(
    spec.name
  )} banner for ${safeName}">
  <defs>
    <clipPath id="sceneHeroClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
    <linearGradient id="sceneScrimBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#05070e" stop-opacity="0.06"/>
      <stop offset="42%" stop-color="#05070e" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#05070e" stop-opacity="0.93"/>
    </linearGradient>
    <linearGradient id="sceneScrimLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#05070e" stop-opacity="0.72"/>
      <stop offset="52%" stop-color="#05070e" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#05070e" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sceneSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#sceneHeroClip)">
    ${sceneArtwork}
    <rect width="840" height="360" fill="url(#sceneSheen)"/>
    <rect width="840" height="360" fill="url(#sceneScrimLeft)"/>
    <rect width="840" height="360" fill="url(#sceneScrimBottom)"/>

    <rect x="24" y="18" width="${badgeW}" height="24" rx="6" fill="#070812" fill-opacity="0.82" stroke="${c.accent}" stroke-opacity="0.68" stroke-width="1"/>
    <text x="36" y="34" font-family="ui-monospace, monospace" font-size="10" font-weight="800" letter-spacing="0.8" fill="${c.accent}">${escapeXml(
      upperBadge
    )}</text>

    ${borderMarkup}

    ${avatarEl}
    <text x="100" y="246" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" fill="${c.accent}">${safeHandle}  ·  ${safeLoc}</text>
    <text x="100" y="274" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#ffffff">${safeName}</text>
    <text x="100" y="294" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" fill="#e2e8f0">${safeBio}</text>

    ${langChips}

    <rect x="522" y="272" width="292" height="62" rx="10" fill="#070812" fill-opacity="0.88" stroke="${c.accent}" stroke-opacity="0.52"/>
    <line x1="619" y1="284" x2="619" y2="322" stroke="#ffffff" stroke-opacity="0.16"/>
    <line x1="717" y1="284" x2="717" y2="322" stroke="#ffffff" stroke-opacity="0.16"/>

    <text x="570" y="301" text-anchor="middle" font-family="ui-monospace, monospace" font-size="17" font-weight="800" fill="#ffffff">${input.repos.toLocaleString()}</text>
    <text x="570" y="317" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8.5" letter-spacing="1" fill="#cbd5e1">REPOS</text>

    <text x="668" y="301" text-anchor="middle" font-family="ui-monospace, monospace" font-size="17" font-weight="800" fill="${c.accent}">★ ${input.stars.toLocaleString()}</text>
    <text x="668" y="317" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8.5" letter-spacing="1" fill="#cbd5e1">STARS</text>

    <text x="766" y="301" text-anchor="middle" font-family="ui-monospace, monospace" font-size="17" font-weight="800" fill="#ffffff">${fourthVal.toLocaleString()}</text>
    <text x="766" y="317" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8.5" letter-spacing="1" fill="#cbd5e1">${fourthLabel}</text>
  </g>
</svg>`;
}
