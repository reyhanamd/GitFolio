import { getTechStickerSpec } from './tech.stickers';

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Pure 16x16 inline vector SVG icon geometry (zero external URLs, GitHub Camo CSP safe).
 * Keys are normalized lowercase canonical tech/language names.
 */
export const TECH_ICON_SHAPES: Record<string, string> = {
  typescript:
    '<rect width="16" height="16" rx="3" fill="#3178C6"/><path d="M2.8 7.1h4.6v1.3H5.8v4.9H4.3V8.4H2.8V7.1zm5.7 4.4c.6.4 1.3.7 2.1.7.7 0 1.1-.3 1.1-.7 0-.5-.4-.7-1.4-1-1.3-.4-2-.9-2-2.1 0-1.3 1-2.2 2.6-2.2.9 0 1.7.2 2.2.5l-.4 1.3c-.5-.3-1.1-.5-1.7-.5-.6 0-1 .3-1 .7 0 .4.4.6 1.4 1 1.4.4 2 1 2 2.1 0 1.3-1 2.2-2.7 2.2-1 0-1.9-.3-2.5-.7l.3-1.6z" fill="#fff"/>',
  javascript:
    '<rect width="16" height="16" rx="3" fill="#F7DF1E"/><path d="M7 7.1v4.9c0 1.4-.8 2.2-2.1 2.2-.8 0-1.4-.3-1.8-.8l1-.9c.3.4.5.6.9.6.5 0 .7-.2.7-.9V7.1H7zm1.9 4.5c.5.4 1.2.7 1.9.7.7 0 1.1-.3 1.1-.7 0-.4-.3-.6-1.2-1-1.2-.4-2-.9-2-2.1 0-1.2 1-2.1 2.5-2.1.8 0 1.5.2 2 .5l-.4 1.2c-.4-.3-1-.5-1.6-.5s-.9.3-.9.6c0 .4.3.6 1.3 1 1.3.4 2 .9 2 2.1 0 1.3-1 2.2-2.6 2.2-.9 0-1.8-.3-2.4-.7l.3-1.2z" fill="#0f172a"/>',
  python:
    '<path d="M7.9 1.2C4.7 1.2 5 2.6 5 2.6v1.5h3v.5H3.8S1.6 4.4 1.6 7.7s1.9 3.2 1.9 3.2h1.1V9.3s-.1-1.9 1.9-1.9h3.3s1.8 0 1.8-1.8V2.9s.3-1.7-3.7-1.7zM6.2 2.4a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2z" fill="#3776AB"/><path d="M8.1 14.8c3.2 0 2.9-1.4 2.9-1.4v-1.5H8v-.5h4.2s2.2.2 2.2-3.1-1.9-3.2-1.9-3.2h-1.1v1.6s.1 1.9-1.9 1.9H6.2s-1.8 0-1.8 1.8v2.7s-.3 1.7 3.7 1.7zm1.7-1.2a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2z" fill="#FFD43B"/>',
  html:
    '<path d="M2 1.5l1.1 11.7L8 14.7l4.9-1.5L14 1.5H2z" fill="#E34F26"/><path d="M8 2.6v11l3.9-1.2.9-9.8H8z" fill="#EF652A"/><path d="M4.5 4.2h7l-.2 1.6H6.1l.2 1.7h4.8l-.4 4.2L8 12.6l-2.7-.9-.2-2h1.6l.1.9 1.2.4 1.2-.4.2-1.6H4.9l-.4-4.8z" fill="#fff"/>',
  css:
    '<path d="M2 1.5l1.1 11.7L8 14.7l4.9-1.5L14 1.5H2z" fill="#1572B6"/><path d="M8 2.6v11l3.9-1.2.9-9.8H8z" fill="#33A9DC"/><path d="M4.5 4.2h7l-.2 1.6H6.2l.1 1.6h4.8l-.4 4.3L8 12.6l-2.7-.9-.2-2h1.6l.1.9 1.2.4 1.2-.4.2-1.7H4.8l-.1-1.5h4.6l.1-1.6H4.6L4.5 4.2z" fill="#fff"/>',
  scss:
    '<rect width="16" height="16" rx="4" fill="#CC6699"/><path d="M4.6 11.4c1.6-.9 2.3-2.4 1.8-3.7-.5-1.2-2.2-1.7-2.6-2.9-.4-1.2.7-2.4 2.4-2.4 1.8 0 3.3 1.2 3.3 2.5 0 1.5-1.4 2.5-3.2 2.8m3.4 3.4c1.3-.6 2.8-2 2.4-3.3-.3-1.1-1.6-1.4-2.4-.7" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round"/>',
  less:
    '<rect width="16" height="16" rx="4" fill="#1D365D"/><path d="M5.2 3.8c-1.1 0-1.1 1.2-1.1 2.2v1c0 .7-.4 1-.9 1 .5 0 .9.3.9 1v1c0 1 0 2.2 1.1 2.2m5.6-8.4c1.1 0 1.1 1.2 1.1 2.2v1c0 .7.4 1 .9 1-.5 0-.9.3-.9 1v1c0 1 0 2.2-1.1 2.2" fill="none" stroke="#93C5FD" stroke-width="1.25" stroke-linecap="round"/><path d="M7.1 5.2v5.6h2.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
  kotlin:
    '<path d="M2 2h12L8 8l6 6H2V2z" fill="#7F52FF"/><path d="M2 2h6.2L2 8.2V2z" fill="#C711E1"/><path d="M2 8.2L8.2 2H14L2 14V8.2z" fill="#E44857" opacity="0.65"/>',
  java:
    '<path d="M6.2 1.6c1 1.1-.8 2 .3 3M9.2 1.3c1 1.2-.9 2.1.3 3.2" fill="none" stroke="#fb923c" stroke-width="1.2" stroke-linecap="round"/><path d="M4 6.2h7v3.6a3.5 3.5 0 0 1-7 0V6.2zm7 .8h1.5a1.5 1.5 0 0 1 0 3H11" fill="none" stroke="#f8fafc" stroke-width="1.35" stroke-linecap="round"/><path d="M3.2 13.8h9.6" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round"/>',
  go:
    '<rect y="3.5" width="16" height="9" rx="4.5" fill="#00ADD8"/><circle cx="5.2" cy="8" r="2.2" fill="none" stroke="#fff" stroke-width="1.35"/><path d="M5.4 8h1.9" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><circle cx="11.2" cy="8" r="2.2" fill="none" stroke="#fff" stroke-width="1.35"/>',
  rust:
    '<circle cx="8" cy="8" r="5.5" fill="none" stroke="#dea584" stroke-width="1.8" stroke-dasharray="2.1 1.5"/><circle cx="8" cy="8" r="3.6" fill="#18181b" stroke="#f97316" stroke-width="1"/><path d="M6.3 10.3V5.7h2.3c1 0 1.5.5 1.5 1.3 0 .6-.4 1.1-1.1 1.2l1.2 2.1H8.8L7.7 8.4h-.2v1.9H6.3z" fill="#fff"/>',
  swift:
    '<rect width="16" height="16" rx="4" fill="#F05138"/><path d="M3.2 11.4c2.4 1.4 5.3 1.4 7.5-.1 1 .8 1.9 1.1 2.2 1-.3-.8-.7-1.6-1-2.1 1-1.9.7-4.5-.9-6.6.6 1.6.4 3.4-.5 4.8-1.4-1.4-3-2.8-4.5-3.9 1 1.4 2.1 2.9 3.1 4.1-1.5-.8-3.1-1.8-4.5-2.9.9 1.5 2.1 2.8 3.4 3.9-1.5.2-3.2-.2-4.8-1.1z" fill="#fff"/>',
  dart:
    '<path d="M3.5 4.5L8.2 1.8l5 5v4.8L10 13.8H5.2L2 10.6V6l1.5-1.5z" fill="#0175C2"/><path d="M3.5 4.5l4.7-2.7 5 5H8.5L3.5 4.5z" fill="#29B6F6"/><path d="M3.5 4.5v6.1l1.7 1.7h4.8l-6.5-7.8z" fill="#00D2B8"/>',
  c:
    '<polygon points="8,1 14.2,4.5 14.2,11.5 8,15 1.8,11.5 1.8,4.5" fill="#659AD2"/><path d="M10.4 6.2a2.7 2.7 0 1 0 0 3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  'c++':
    '<polygon points="8,1 14.2,4.5 14.2,11.5 8,15 1.8,11.5 1.8,4.5" fill="#00599C"/><path d="M7.6 6a2.3 2.3 0 1 0 0 4M9.4 8h2M10.4 7v2M12.2 8h1.8M13.1 7v2" fill="none" stroke="#fff" stroke-width="1.25" stroke-linecap="round"/>',
  'c#':
    '<polygon points="8,1 14.2,4.5 14.2,11.5 8,15 1.8,11.5 1.8,4.5" fill="#239120"/><path d="M7.8 5.9a2.4 2.4 0 1 0 0 4.2M9.8 6.5l-.6 3M11.6 6.5l-.6 3M9 7.5h3.2M8.8 8.8H12" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round"/>',
  php:
    '<ellipse cx="8" cy="8" rx="7.2" ry="4.5" fill="#777BB4"/><path d="M3.5 9.8l.7-3.4h1.3c.8 0 1.2.4 1.1 1.1-.1.9-.7 1.3-1.5 1.3h-.7l-.2 1h-.7zm3.5-1l.9-4.2h.9l-.3 1.8h.7c.7 0 1 .4.9 1l-.3 1.4H9l.3-1.2c.1-.3 0-.5-.4-.5h-.5l-.3 1.7H7zm3.1 1l.7-3.4h1.3c.8 0 1.2.4 1.1 1.1-.1.9-.7 1.3-1.5 1.3h-.7l-.2 1h-.7z" fill="#fff"/>',
  ruby:
    '<polygon points="4.2,2.2 11.8,2.2 14.5,5.5 8,14 1.5,5.5" fill="#CC342D"/><polygon points="4.2,2.2 11.8,2.2 10.4,5.5 5.6,5.5" fill="#F87171"/><polygon points="5.6,5.5 10.4,5.5 8,14" fill="#EF4444"/>',
  shell:
    '<rect x="1" y="2" width="14" height="12" rx="2.5" fill="#1e2920" stroke="#4EAA25" stroke-width="1.2"/><path d="M4.2 5.8l2.5 2.2-2.5 2.2M7.8 10.2h3.8" fill="none" stroke="#86efac" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  bash:
    '<rect x="1" y="2" width="14" height="12" rx="2.5" fill="#1e2920" stroke="#4EAA25" stroke-width="1.2"/><path d="M4.2 5.8l2.5 2.2-2.5 2.2M7.8 10.2h3.8" fill="none" stroke="#86efac" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  powershell:
    '<rect x="1" y="2" width="14" height="12" rx="2.5" fill="#16294a" stroke="#5391FE" stroke-width="1.2"/><path d="M4.5 5.8l2.5 2.2-2.5 2.2M8 10.2h3.6" fill="none" stroke="#93C5FD" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  jupyter:
    '<ellipse cx="8" cy="8" rx="6" ry="2.8" fill="none" stroke="#F37626" stroke-width="1.4" transform="rotate(-18 8 8)"/><circle cx="11.8" cy="3.6" r="1.3" fill="#94a3b8"/><circle cx="4.2" cy="12.4" r="1.2" fill="#F37626"/>',
  lua:
    '<circle cx="7.4" cy="8.6" r="5.2" fill="#2C2D72" stroke="#60A5FA" stroke-width="1"/><circle cx="9.2" cy="6.8" r="1.3" fill="#fff"/><circle cx="12.8" cy="3.2" r="1.4" fill="#60A5FA"/>',
  r:
    '<ellipse cx="7.5" cy="7.8" rx="5.5" ry="4.2" fill="none" stroke="#94a3b8" stroke-width="1.6"/><path d="M6.8 12.6V6.2h2.6c1.2 0 1.8.6 1.8 1.6 0 .8-.5 1.3-1.4 1.5l1.6 3.3H9.7L8.3 9.6h-.3v3H6.8z" fill="#276DC3"/>',
  scala:
    '<path d="M3.5 3.5l9-1.5v2.6l-9 1.5V3.5zm0 3.7l9-1.5v2.6l-9 1.5V7.2zm0 3.7l9-1.5V12l-9 1.5v-2.6z" fill="#DC322F"/>',
  elixir:
    '<path d="M8.3 1.5C5.2 4.6 4 7.8 4 10.2A4 4 0 0 0 8 14.3a4 4 0 0 0 4-4.1c0-2-1.5-5.1-3.7-8.7z" fill="#7E22CE"/><path d="M7.5 3.5C6.2 5.6 5.6 8 6 10.4c.3 1.5 1.3 2.5 2.5 2.7" fill="none" stroke="#E9D5FF" stroke-width="1.1" stroke-linecap="round"/>',
  haskell:
    '<path d="M1.8 3.5L5 8l-3.2 4.5h1.8L6.8 8 3.6 3.5H1.8zm3 0L8 8l-3.2 4.5h1.8L8.9 9.3l2.2 3.2h1.8L6.6 3.5H4.8zm4.8 3.4l.9 1.3h3.7V6.9H9.6zm1.5 2.2l.9 1.3h2.2V9.1h-3.1z" fill="#A78BFA"/>',

  // Frameworks & Libraries
  react:
    '<circle cx="8" cy="8" r="1.4" fill="#61DAFB"/><ellipse cx="8" cy="8" rx="6.6" ry="2.4" fill="none" stroke="#61DAFB" stroke-width="1.1"/><ellipse cx="8" cy="8" rx="6.6" ry="2.4" fill="none" stroke="#61DAFB" stroke-width="1.1" transform="rotate(60 8 8)"/><ellipse cx="8" cy="8" rx="6.6" ry="2.4" fill="none" stroke="#61DAFB" stroke-width="1.1" transform="rotate(120 8 8)"/>',
  'next.js':
    '<circle cx="8" cy="8" r="6.8" fill="#111827" stroke="#e2e8f0" stroke-width="1.1"/><path d="M5.4 11.2V4.8l5.8 7.6M10.6 4.8v3.6" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round"/>',
  'vue.js':
    '<polygon points="1.5,2.5 5.2,2.5 8,7.4 10.8,2.5 14.5,2.5 8,13.8" fill="#42B883"/><polygon points="4.4,2.5 6.8,2.5 8,4.6 9.2,2.5 11.6,2.5 8,8.8" fill="#35495E"/>',
  svelte:
    '<path d="M12.5 3.6c-1.1-1.6-3.4-2-5-1L4.2 4.7c-1.1.7-1.7 2-1.4 3.3.2.8.7 1.4 1.3 1.8-.4.8-.3 1.8.2 2.6 1.1 1.6 3.4 2 5 1l3.3-2.1c1.1-.7 1.7-2 1.4-3.3-.2-.8-.7-1.4-1.3-1.8.4-.8.3-1.8-.2-2.6z" fill="#FF3E00"/><path d="M6.4 7.3l3.1-2c.6-.4 1.3-.2 1.7.3.4.5.2 1.3-.3 1.6L7.8 9.2c-.6.4-1.3.2-1.7-.3-.4-.5-.2-1.2.3-1.6z" fill="#fff"/>',
  angular:
    '<path d="M8 1.3L2 3.4l.9 8L8 14.7l5.1-3.3.9-8L8 1.3z" fill="#DD0031"/><path d="M8 3.6L4.6 11.4h1.3l.7-1.7h2.8l.7 1.7h1.3L8 3.6zm0 2.6l1 2.4H7l1-2.4z" fill="#fff"/>',
  'tailwind css':
    '<path d="M8 3.6c-2 0-3.3 1-3.8 3 .8-1 1.7-1.4 2.7-1.1.6.2 1 .6 1.5 1.1.8.8 1.7 1.7 3.6 1.7 2 0 3.3-1 3.8-3-.8 1-1.7 1.4-2.7 1.1-.6-.2-1-.6-1.5-1.1C10.8 4.5 9.9 3.6 8 3.6zm-4 4.8c-2 0-3.3 1-3.8 3 .8-1 1.7-1.4 2.7-1.1.6.2 1 .6 1.5 1.1.8.8 1.7 1.7 3.6 1.7 2 0 3.3-1 3.8-3-.8 1-1.7 1.4-2.7 1.1-.6-.2-1-.6-1.5-1.1-.8-.8-1.7-1.7-3.6-1.7z" fill="#38BDF8"/>',
  flutter:
    '<polygon points="8.8,1.5 2.4,7.9 4.4,9.9 12.8,1.5" fill="#54C5F8"/><polygon points="8.8,7.4 5.4,10.8 8.8,14.2 12.8,14.2 9.4,10.8 12.8,7.4" fill="#01579B"/><polygon points="5.4,10.8 7.4,12.8 9.4,10.8 7.4,8.8" fill="#29B6F6"/>',
  'node.js':
    '<polygon points="8,1.3 13.8,4.7 13.8,11.3 8,14.7 2.2,11.3 2.2,4.7" fill="#3C873A"/><path d="M6 10.4V5.6l4 4.8V5.6" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
  'express.js':
    '<rect width="16" height="16" rx="4" fill="#27272a" stroke="#52525b" stroke-width="1"/><path d="M3.5 9.8c0-1.6 1-2.6 2.3-2.6s2.1.9 2.1 2.4H4.6c.1.9.7 1.3 1.5 1.3.6 0 1.1-.2 1.5-.6M9.4 7.3l3.1 4.2M12.5 7.3l-3.1 4.2" fill="none" stroke="#f8fafc" stroke-width="1.25" stroke-linecap="round"/>',
  fastapi:
    '<circle cx="8" cy="8" r="6.8" fill="#009688"/><path d="M8.9 3.2L4.8 8.8h3.1l-.8 4 4.1-5.6H8.1l.8-4z" fill="#fff"/>',
  django:
    '<rect width="16" height="16" rx="3.5" fill="#092E20" stroke="#22c55e" stroke-width="1"/><path d="M7 3.8v7.6c-.7.2-1.2.3-1.8.3-1.6 0-2.4-.8-2.4-2.3s.9-2.4 2.4-2.4c.5 0 .9.1 1.2.2V3.8H7zm2.8 2.8v4.6c0 1.3-.4 2.1-1.3 2.5" fill="none" stroke="#4ade80" stroke-width="1.35" stroke-linecap="round"/>',
  flask:
    '<path d="M6 2.5h4M6.8 2.5v3.2L3.5 12a1.4 1.4 0 0 0 1.2 2h6.6a1.4 1.4 0 0 0 1.2-2L9.2 5.7V2.5" fill="none" stroke="#e2e8f0" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 10.6h6.8l.9 1.6a1 1 0 0 1-.9 1.5H4.6a1 1 0 0 1-.9-1.5l.9-1.6z" fill="#38bdf8" opacity="0.75"/>',
  graphql:
    '<polygon points="8,1.8 13.4,4.9 13.4,11.1 8,14.2 2.6,11.1 2.6,4.9" fill="none" stroke="#E10098" stroke-width="1.2"/><polygon points="8,2.2 13,11 3,11" fill="none" stroke="#E10098" stroke-width="1.1"/><circle cx="8" cy="1.8" r="1.2" fill="#E10098"/><circle cx="13.4" cy="11.1" r="1.2" fill="#E10098"/><circle cx="2.6" cy="11.1" r="1.2" fill="#E10098"/>',
  'three.js':
    '<polygon points="2.5,3 13.5,6.2 5.6,13.8" fill="none" stroke="#f8fafc" stroke-width="1.25" stroke-linejoin="round"/><polygon points="5.5,6.4 10.8,8 6.9,11.5" fill="none" stroke="#38bdf8" stroke-width="1.1"/>',
  zod:
    '<polygon points="8,1.5 14,4.5 12,12 8,14.5 4,12 2,4.5" fill="#3068B7"/><path d="M5.4 5.8h5.2L5.4 10.4h5.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',

  // Databases & Tools
  docker:
    '<path d="M2.2 8.2h2.2V6.3H2.2v1.9zm2.6 0H7V6.3H4.8v1.9zm2.6 0h2.2V6.3H7.4v1.9zm-2.6-2.3H7V4H4.8v1.9zm2.6 0h2.2V4H7.4v1.9zM1.4 9.1c.2 2.9 2.3 4.4 5.6 4.4 3.4 0 5.9-1.7 6.8-4.7.8.1 1.5-.1 1.8-.6-.5-.4-1.2-.5-1.8-.3-.1-.8-.6-1.4-1.3-1.8-.4.7-.5 1.5-.1 2.2-.5.4-1.2.6-2 .6H1.4z" fill="#2496ED"/>',
  firebase:
    '<path d="M3.3 12.2L5 2.4c.1-.4.6-.5.8-.1l1.8 3.4 2.1-2c.3-.3.8-.1.9.3l2.1 8.2L8 14.8l-4.7-2.6z" fill="#FFA000"/><path d="M3.3 12.2l6.4-6.1 1 6.1L8 14.8l-4.7-2.6z" fill="#FFCA28"/>',
  supabase:
    '<path d="M9.1 14.5c-.4.5-1.2.2-1.2-.4V9.3h5.4c.7 0 1 .8.6 1.3l-4.8 3.9z" fill="#3ECF8E"/><path d="M6.9 1.5c.4-.5 1.2-.2 1.2.4v4.8H2.7c-.7 0-1-.8-.6-1.3L6.9 1.5z" fill="#3ECF8E" opacity="0.75"/>',
  postgresql:
    '<ellipse cx="8" cy="4.2" rx="5.2" ry="2.2" fill="none" stroke="#60A5FA" stroke-width="1.3"/><path d="M2.8 4.2v7.6c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2V4.2M2.8 8c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2" fill="none" stroke="#60A5FA" stroke-width="1.3"/>',
  mysql:
    '<ellipse cx="8" cy="4.2" rx="5.2" ry="2.2" fill="none" stroke="#F59E0B" stroke-width="1.3"/><path d="M2.8 4.2v7.6c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2V4.2" fill="none" stroke="#38BDF8" stroke-width="1.3"/>',
  mongodb:
    '<path d="M8 1.5C5.6 4.2 4.8 7 5 9.8c.2 2 1.4 3.4 3 4.7 1.6-1.3 2.8-2.7 3-4.7.2-2.8-.6-5.6-3-8.3z" fill="#47A248"/><path d="M8 3.5v11" stroke="#bbf7d0" stroke-width="1.1" stroke-linecap="round"/>',
  redis:
    '<polygon points="8,2.2 14,5 8,7.8 2,5" fill="#EF4444"/><path d="M2 8l6 2.8L14 8M2 11l6 2.8L14 11" fill="none" stroke="#DC382D" stroke-width="1.4" stroke-linejoin="round"/>',
  prisma:
    '<path d="M3.2 11.4L7.4 2a.6.6 0 0 1 1.1 0l4.3 9.7a.6.6 0 0 1-.4.8l-6.1 1.9a.7.7 0 0 1-.8-.3l-2.3-2.7z" fill="none" stroke="#2DD4BF" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 2.4l-1.8 11.6" stroke="#2DD4BF" stroke-width="1.1"/>',
  'drizzle orm':
    '<rect width="16" height="16" rx="3.5" fill="#182210"/><path d="M4.2 11.4l2.4-6.8m1.6 6.8l2.4-6.8m1.6 6.8l1.6-4.5" stroke="#C5F74F" stroke-width="1.6" stroke-linecap="round"/>',
  vite:
    '<polygon points="14.2,3.2 8.2,14 1.8,3.2 8,5.2" fill="#646CFF"/><polygon points="11.2,1.8 6.5,2.8 6,7.8 8.3,7.1 7.6,11.6 12,5.8 9.2,6.4" fill="#FFD62E"/>',
  vitest:
    '<polygon points="2.5,4.2 7.8,13.6 13.5,2.6 9.3,7 6.8,4.2" fill="#6E9F18"/><polygon points="9.4,1.8 7.5,7.2 10.6,7.2 8.2,13.2 13.6,5.5 10.4,5.5" fill="#FCC72B"/>',
  jest:
    '<path d="M5 13c2.5 0 4.5-1.8 5.2-4.4L12.5 3 8 5.4 3.5 3l2.1 5.4" fill="none" stroke="#F43F5E" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3.5" cy="3" r="1.2" fill="#FB7185"/><circle cx="12.5" cy="3" r="1.2" fill="#FB7185"/>',
  pytest:
    '<rect x="3" y="3" width="4" height="10" rx="1" fill="#0A9EDC"/><rect x="9" y="3" width="4" height="7" rx="1" fill="#4ADE80"/><path d="M2 5.5h12" stroke="#FACC15" stroke-width="1.3"/>',
  playwright:
    '<path d="M2.5 3.8l4.5-.8v5.5a2.3 2.3 0 0 1-4.5 0V3.8z" fill="#2EAD33"/><path d="M9 5l4.5-.8v5.5a2.3 2.3 0 0 1-4.5 0V5z" fill="#E11D48"/>',
  'google gemini':
    '<path d="M8 1.2c.6 3.7 3.1 6.2 6.8 6.8-3.7.6-6.2 3.1-6.8 6.8-.6-3.7-3.1-6.2-6.8-6.8 3.7-.6 6.2-3.1 6.8-6.8z" fill="#818CF8"/>',
  openai:
    '<circle cx="8" cy="8" r="5.6" fill="none" stroke="#a78bfa" stroke-width="1.4"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5M8 3.6v8.8" stroke="#a78bfa" stroke-width="1.15" stroke-linecap="round"/>',
  batchfile:
    '<rect x="1" y="2" width="14" height="12" rx="2.5" fill="#1b2a10" stroke="#84CC16" stroke-width="1.2"/><text x="8" y="9.8" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5.6" font-weight="800" fill="#D9F99D">BAT</text><path d="M3.5 12h9" stroke="#84CC16" stroke-width="1" stroke-linecap="round"/>',
  makefile:
    '<rect x="1.2" y="2" width="13.6" height="12" rx="2.5" fill="#233a12" stroke="#65A30D" stroke-width="1.2"/><path d="M4 11.2V4.8l4 4.2 4-4.2v6.4" fill="none" stroke="#D9F99D" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
  cmake:
    '<polygon points="8,1.5 14.2,13.5 1.8,13.5" fill="#1D4ED8"/><polygon points="8,1.5 8,9.5 1.8,13.5" fill="#3B82F6"/><polygon points="8,9.5 14.2,13.5 6.4,13.5" fill="#EF4444"/>',
  sql:
    '<ellipse cx="8" cy="4.2" rx="5.2" ry="2.2" fill="none" stroke="#F59E0B" stroke-width="1.3"/><path d="M2.8 4.2v7.6c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2V4.2M2.8 8c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2" fill="none" stroke="#FBBF24" stroke-width="1.3"/>',
  sqlite:
    '<rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="#003B57" stroke="#38BDF8" stroke-width="1.1"/><path d="M4.2 5.2h7.6M4.2 8h7.6M4.2 10.8h5.2" stroke="#7DD3FC" stroke-width="1.4" stroke-linecap="round"/>',
  yaml:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#B91C1C"/><path d="M4.3 4.5L8 8.4l3.7-3.9M8 8.4v4.1" fill="none" stroke="#fff" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>',
  json:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#1E293B" stroke="#94A3B8" stroke-width="1"/><path d="M5.7 4c-1 0-1.2.8-1.2 1.8v1c0 .7-.4 1.1-.9 1.2.5.1.9.5.9 1.2v1c0 1 .2 1.8 1.2 1.8m4.6-8c1 0 1.2.8 1.2 1.8v1c0 .7.4 1.1.9 1.2-.5.1-.9.5-.9 1.2v1c0 1-.2 1.8-1.2 1.8" fill="none" stroke="#FACC15" stroke-width="1.3" stroke-linecap="round"/>',
  markdown:
    '<rect x="1" y="2.5" width="14" height="11" rx="2.2" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.2"/><path d="M3.4 10.5V5.5l2 2.4 2-2.4v5m2.7-4.7v4.4m0 0l-1.5-1.6m1.5 1.6l1.5-1.6" fill="none" stroke="#fff" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>',
  xml:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#0369A1"/><path d="M5.4 5.4L2.8 8l2.6 2.6M10.6 5.4L13.2 8l-2.6 2.6M8.8 4.4l-1.6 7.2" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
  toml:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#7C2D12"/><path d="M4.6 4.2H3.4v7.6h1.2m6.8-7.6h1.2v7.6h-1.2M5.6 5.4h4.8M8 5.4v5.6" fill="none" stroke="#FDBA74" stroke-width="1.3" stroke-linecap="round"/>',
  solidity:
    '<polygon points="8,1.5 12,7.4 8,9.8 4,7.4" fill="#94A3B8"/><polygon points="8,14.5 12,8.6 8,6.2 4,8.6" fill="#CBD5E1"/>',
  zig:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#F7A41D"/><path d="M4.2 5h7.6l-7.6 6h7.6" fill="none" stroke="#18181B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  perl:
    '<circle cx="8" cy="8" r="6.5" fill="#39457E"/><path d="M5.5 11.8V4.6h3.2a2.2 2.2 0 0 1 0 4.4H5.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  'objective-c':
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#2563EB"/><text x="8" y="10.6" text-anchor="middle" font-family="ui-sans-serif,sans-serif" font-size="6.4" font-weight="800" fill="#fff">OC</text>',
  groovy:
    '<polygon points="8,1.4 9.8,5.6 14.4,6 10.9,9 12,13.5 8,11.1 4,13.5 5.1,9 1.6,6 6.2,5.6" fill="#4298B8"/>',
  terraform:
    '<polygon points="2.2,2.2 6.8,4.8 6.8,10 2.2,7.4" fill="#844FBA"/><polygon points="7.5,5.1 12.1,7.7 12.1,12.9 7.5,10.3" fill="#844FBA"/><polygon points="7.5,0 12.1,2.6 12.1,7.4 7.5,4.8" fill="#A855F7" opacity="0.8"/>',
  nix:
    '<polygon points="8,2 13.2,5 13.2,11 8,14 2.8,11 2.8,5" fill="none" stroke="#60A5FA" stroke-width="1.6"/><path d="M8 2v12M2.8 5l10.4 6M13.2 5L2.8 11" stroke="#93C5FD" stroke-width="1.15" stroke-linecap="round"/>',
  assembly:
    '<rect x="2" y="2" width="12" height="12" rx="2" fill="#451A03" stroke="#D97706" stroke-width="1.2"/><text x="8" y="9.8" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5.2" font-weight="700" fill="#FDE68A">ASM</text>',
  webassembly:
    '<path d="M2 2h4.2a1.8 1.8 0 0 0 3.6 0H14v12H2V2z" fill="#654FF0"/><text x="8" y="11.4" text-anchor="middle" font-family="ui-monospace,monospace" font-size="5.8" font-weight="800" fill="#fff">WA</text>',
  clojure:
    '<circle cx="8" cy="8" r="6.5" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1.2"/><path d="M9.8 5.4a3 3 0 1 0 0 5.2" fill="none" stroke="#91DC47" stroke-width="1.6" stroke-linecap="round"/>',
  erlang:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#A90533"/><path d="M10.8 5.2A3.3 3.3 0 1 0 11 10.6M4.8 8h5.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
  'f#':
    '<polygon points="7.5,2 2,8 7.5,14 7.5,10.5 5,8 7.5,5.5" fill="#378BBA"/><polygon points="8.5,2 14,8 8.5,14 8.5,10.5 11,8 8.5,5.5" fill="#30B9DB"/>',
  ocaml:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#EC6813"/><circle cx="8" cy="8" r="3.4" fill="none" stroke="#fff" stroke-width="1.6"/>',
  matlab:
    '<path d="M2 10.5L5.8 8l3-5.2L14 11.2 9.8 13 6.6 10.2z" fill="#E16737" stroke="#FDBA74" stroke-width="0.9" stroke-linejoin="round"/>',
  julia:
    '<circle cx="8" cy="4.3" r="2.3" fill="#CB3C33"/><circle cx="4.7" cy="10.7" r="2.3" fill="#389826"/><circle cx="11.3" cy="10.7" r="2.3" fill="#9558B2"/>',
  coffeescript:
    '<path d="M3.5 6h7v4.5a3.5 3.5 0 0 1-7 0V6zm7 1h1.7a1.5 1.5 0 0 1 0 3H10.5M4.5 2.5c.7 1-.4 1.6.3 2.5m3-2.5c.7 1-.4 1.6.3 2.5" fill="none" stroke="#93C5FD" stroke-width="1.35" stroke-linecap="round"/>',
  ejs:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#365314"/><text x="8" y="10.2" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6" font-weight="800" fill="#D9F99D">&lt;%&gt;</text>',
  handlebars:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#9A3412"/><text x="8" y="10.2" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6.4" font-weight="800" fill="#FFEDD5">{{}}</text>',
  pug:
    '<circle cx="8" cy="8.4" r="5.5" fill="#D6B28E"/><circle cx="5.8" cy="7.3" r="1" fill="#18181B"/><circle cx="10.2" cy="7.3" r="1" fill="#18181B"/><ellipse cx="8" cy="10" rx="2.1" ry="1.5" fill="#451A03"/>',
  jinja:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#991B1B"/><path d="M4.2 5.2h7.6M5.8 5.2v6.2M10.2 5.2v6.2" stroke="#FEE2E2" stroke-width="1.4" stroke-linecap="round"/>',
  cuda:
    '<rect x="1" y="1.5" width="14" height="13" rx="3" fill="#365314" stroke="#84CC16" stroke-width="1.1"/><path d="M4.2 8a3.8 3.8 0 0 1 6.8-2.3M11.8 8a3.8 3.8 0 0 1-6.8 2.3" fill="none" stroke="#A3E635" stroke-width="1.45" stroke-linecap="round"/>',
  glsl:
    '<polygon points="8,1.8 13.8,5.2 13.8,10.8 8,14.2 2.2,10.8 2.2,5.2" fill="#0F172A" stroke="#38BDF8" stroke-width="1.3"/><circle cx="8" cy="8" r="2.5" fill="#38BDF8"/>',
  astro:
    '<path d="M8 1.5l3.6 9.5c-1.1-.7-2.2-1-3.6-1s-2.5.3-3.6 1L8 1.5z" fill="#F8FAFC"/><path d="M5.6 12c.7 1.4 2.1 2.2 2.4 2.5.3-.3 1.7-1.1 2.4-2.5-.8-.3-1.6-.4-2.4-.4s-1.6.1-2.4.4z" fill="#FF5D01"/>',
  nginx:
    '<polygon points="8,1.5 13.8,4.8 13.8,11.2 8,14.5 2.2,11.2 2.2,4.8" fill="#009639"/><path d="M5.6 10.6V5.4l4.8 5.2V5.4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  git:
    '<rect x="3" y="3" width="10" height="10" rx="2" transform="rotate(45 8 8)" fill="#F05032"/><circle cx="8" cy="5.5" r="1.1" fill="#fff"/><circle cx="8" cy="10.5" r="1.1" fill="#fff"/><circle cx="10.4" cy="8" r="1.1" fill="#fff"/><path d="M8 5.5v5M8 6.5l2.4 1.5" stroke="#fff" stroke-width="1.1"/>',
  'github actions':
    '<circle cx="8" cy="8" r="6.3" fill="#1D4ED8"/><polygon points="6.6,5.2 11.4,8 6.6,10.8" fill="#fff"/>',
  android:
    '<path d="M4.2 8.2a3.8 3.8 0 0 1 7.6 0H4.2z" fill="#3DDC84"/><path d="M5.5 4.2l1 1.6M10.5 4.2l-1 1.6" stroke="#3DDC84" stroke-width="1.2" stroke-linecap="round"/><rect x="4.2" y="9" width="7.6" height="4.4" rx="1.2" fill="#3DDC84"/>',
  linux:
    '<ellipse cx="8" cy="9.2" rx="4.4" ry="4.8" fill="#1E293B" stroke="#FACC15" stroke-width="1.1"/><ellipse cx="8" cy="9.8" rx="2.6" ry="3.2" fill="#F8FAFC"/><circle cx="6.7" cy="6.2" r="0.7" fill="#fff"/><circle cx="9.3" cy="6.2" r="0.7" fill="#fff"/><polygon points="6.8,7.4 9.2,7.4 8,8.8" fill="#F97316"/>',
  vercel:
    '<polygon points="8,2.2 14.2,13.2 1.8,13.2" fill="#F8FAFC"/>',
  deno:
    '<circle cx="8" cy="8" r="6.4" fill="#111827" stroke="#E2E8F0" stroke-width="1.2"/><circle cx="9.4" cy="6.8" r="1" fill="#fff"/><path d="M4.5 11.5c1.5-2.2 4.2-2.8 7.2-1.8" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>',
  bun:
    '<ellipse cx="8" cy="8.5" rx="6.2" ry="5" fill="#FBF0DF"/><circle cx="6.2" cy="7.5" r="0.8" fill="#18181B"/><circle cx="9.8" cy="7.5" r="0.8" fill="#18181B"/><path d="M7.2 9.4c.5.5 1.1.5 1.6 0" fill="none" stroke="#EA580C" stroke-width="1.1" stroke-linecap="round"/>',
};

const ICON_ALIAS_MAP: Record<string, string> = {
  ts: 'typescript',
  js: 'javascript',
  py: 'python',
  html5: 'html',
  css3: 'css',
  sass: 'scss',
  kt: 'kotlin',
  golang: 'go',
  cplusplus: 'c++',
  cpp: 'c++',
  csharp: 'c#',
  fsharp: 'f#',
  gnubash: 'bash',
  zsh: 'shell',
  sh: 'shell',
  shellscript: 'shell',
  bat: 'batchfile',
  cmd: 'batchfile',
  'dos batch': 'batchfile',
  dos: 'batchfile',
  make: 'makefile',
  gnumake: 'makefile',
  'gnu make': 'makefile',
  plpgsql: 'sql',
  tsql: 'sql',
  plsql: 'sql',
  yml: 'yaml',
  md: 'markdown',
  mdx: 'markdown',
  svg: 'xml',
  'jupyter notebook': 'jupyter',
  jupyter_notebook: 'jupyter',
  nextjs: 'next.js',
  next: 'next.js',
  reactjs: 'react',
  vue: 'vue.js',
  vuejs: 'vue.js',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  nodejs: 'node.js',
  node: 'node.js',
  express: 'express.js',
  threejs: 'three.js',
  postgres: 'postgresql',
  drizzle: 'drizzle orm',
  dockerfile: 'docker',
  hcl: 'terraform',
  tf: 'terraform',
  wasm: 'webassembly',
  objc: 'objective-c',
  asm: 'assembly',
  'objective-c++': 'objective-c',
  twig: 'jinja',
  blade: 'php',
  'google genai sdk': 'google gemini',
  gemini: 'google gemini',
  googlegemini: 'google gemini',
  'openai sdk': 'openai',
  gha: 'github actions',
};

export function resolveTechIconKey(rawName: string): string {
  const clean = rawName.trim().toLowerCase();
  if (TECH_ICON_SHAPES[clean]) return clean;
  const alias = ICON_ALIAS_MAP[clean];
  if (alias && TECH_ICON_SHAPES[alias]) return alias;
  return clean;
}

function buildMonogramLetters(rawName: string): string {
  const cleaned = rawName.replace(/[^a-zA-Z0-9#+]/g, ' ').trim();
  if (!cleaned) return '??';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const single = words[0];
  return single.slice(0, 2).toUpperCase();
}

export function renderTechIconSvg(
  rawName: string,
  x: number,
  y: number,
  size = 14
): string {
  const key = resolveTechIconKey(rawName);
  const shape = TECH_ICON_SHAPES[key];
  const scale = (size / 16).toFixed(3);
  if (shape) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
  }

  const spec = getTechStickerSpec(rawName);
  const hex = escapeXmlAttr(spec.hex || '334155');
  const monogram = escapeXmlAttr(buildMonogramLetters(rawName));
  return `<g transform="translate(${x} ${y}) scale(${scale})"><rect width="16" height="16" rx="3.5" fill="#${hex}"/><text x="8" y="10.6" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="6.4" font-weight="800" fill="#ffffff">${monogram}</text></g>`;
}

export function renderStandaloneTechIconSvg(rawName: string, size = 18): string {
  const safeSize = Math.min(64, Math.max(12, Math.round(size || 18)));
  const key = resolveTechIconKey(rawName);
  const shape = TECH_ICON_SHAPES[key];
  const spec = getTechStickerSpec(rawName);
  const hex = escapeXmlAttr(spec.hex || '334155');
  const monogram = escapeXmlAttr(buildMonogramLetters(rawName));
  const inner =
    shape ||
    `<rect width="16" height="16" rx="3.5" fill="#${hex}"/><text x="8" y="10.6" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="6.4" font-weight="800" fill="#ffffff">${monogram}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${safeSize}" height="${safeSize}" viewBox="-2 -2 20 20" role="img" aria-label="${escapeXmlAttr(
    spec.name || rawName
  )} icon"><rect x="-2" y="-2" width="20" height="20" rx="5" fill="#0f172a"/>${inner}</svg>`;
}
