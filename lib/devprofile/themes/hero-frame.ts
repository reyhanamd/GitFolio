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
  const badgeW = Math.max(204, Math.min(430, Math.round(upperBadge.length * 7.2 + 34)));

  const borderMarkup =
    frameStyle === 'comic'
      ? `<rect x="8" y="8" width="824" height="344" rx="12" fill="none" stroke="#09090b" stroke-width="4"/>
         <rect x="11" y="11" width="818" height="338" rx="10" fill="none" stroke="${c.accent}" stroke-opacity="0.65" stroke-width="1.5"/>`
      : frameStyle === 'tactical'
      ? `<rect x="9" y="9" width="822" height="342" rx="10" fill="none" stroke="${c.accent}" stroke-opacity="0.48" stroke-width="1.5"/>
         <path d="M16 32 V16 H32 M808 16 H824 V32 M16 328 V344 H32 M808 344 H824 V328" fill="none" stroke="${c.accent}" stroke-width="2.5"/>`
      : `<rect x="10" y="10" width="820" height="340" rx="10" fill="none" stroke="#f8fafc" stroke-opacity="0.24" stroke-width="1.5"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="360" viewBox="0 0 840 360" role="img" aria-label="${escapeXml(
    spec.name
  )} banner for ${safeName}">
  <defs>
    <clipPath id="sceneHeroClip"><rect x="0" y="0" width="840" height="360" rx="14"/></clipPath>
    <linearGradient id="sceneScrimBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#06070f" stop-opacity="0.04"/>
      <stop offset="46%" stop-color="#06070f" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#06070f" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="sceneScrimLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#06070f" stop-opacity="0.56"/>
      <stop offset="56%" stop-color="#06070f" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#06070f" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#sceneHeroClip)">
    ${sceneArtwork}
    <rect width="840" height="360" fill="url(#sceneScrimLeft)"/>
    <rect width="840" height="360" fill="url(#sceneScrimBottom)"/>

    <rect x="24" y="18" width="${badgeW}" height="26" rx="6" fill="#070812" fill-opacity="0.86" stroke="${c.accent}" stroke-width="1.3"/>
    <text x="36" y="35" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800" letter-spacing="0.8" fill="${c.accent}">${escapeXml(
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
