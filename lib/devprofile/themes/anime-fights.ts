import { buildThemeItem, VisualHeroInput, VisualThemeCatalogItem } from './types';
import { wrapSceneHeroSvg } from './hero-frame';

export const ANIME_FIGHT_THEME_IDS = [
  'fight-gojo-sukuna',
  'fight-naruto-sasuke',
  'fight-luffy-gear5',
  'fight-goku-jiren',
  'fight-tanjiro-hinokami',
  'fight-ichigo-getsuga',
  'fight-levi-beast',
  'fight-saitama-serious',
  'fight-madara-meteor',
  'fight-jinwoo-beru',
  'fight-yujiro-baki',
  'fight-deku-overhaul',
  'fight-sukuna-mahoraga',
  'fight-rocklee-gaara',
] as const;

export type AnimeFightThemeId = (typeof ANIME_FIGHT_THEME_IDS)[number];

export const ANIME_FIGHT_THEMES: Array<VisualThemeCatalogItem<AnimeFightThemeId>> = [
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-gojo-sukuna',
    name: 'Gojo vs Sukuna — Shinjuku',
    family: 'anime-fights',
    tag: 'Domain Clash',
    description: 'Hollow Purple sphere tearing through Malevolent Shrine crimson dismantles over Shinjuku.',
    engine: 'anime-battle',
    accent: '#c084fc',
    secondary: '#ef4444',
    bg1: '#0b0614',
    bg2: '#1a0a24',
    bg3: '#3b0764',
    cardBg: '#12081c',
    cardBorder: '#581c87',
    env: {
      worldLabel: 'Shinjuku Showdown · Limitless vs Shrine',
      heroSubtitle: 'Hollow Purple · Malevolent Shrine Domain Clash',
      aboutLabel: 'SORCERER DOSSIER',
      stackLabel: 'CURSED TECHNIQUES',
      projectsLabel: 'DOMAIN EXPANSIONS',
      activityLabel: 'BATTLE TIMELINE',
      focusLabel: 'CT MASTERY',
      footerSignoff: 'Strongest in History vs Strongest of Today',
      uiMode: 'dark',
      uiBg: '#090510',
      uiSurface: '#130b20',
      uiSurfaceAlt: '#1d1030',
      uiInk: '#faf5ff',
      uiMuted: '#c4b5fd',
      uiBorder: '#3b1c6e',
      uiAccent: '#c084fc',
      uiAccentHover: '#a855f7',
      uiAccentFg: '#090510',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#f472b6',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-naruto-sasuke',
    name: 'Naruto vs Sasuke — Final Valley',
    family: 'anime-fights',
    tag: 'Final Clash',
    description: 'Spiral cyan Rasengan colliding with screeching violet Chidori over dusk valley waterfalls.',
    engine: 'anime-battle',
    accent: '#38bdf8',
    secondary: '#a855f7',
    bg1: '#090d1c',
    bg2: '#181838',
    bg3: '#312e81',
    cardBg: '#0e1326',
    cardBorder: '#4338ca',
    env: {
      worldLabel: 'Valley of the End · Twin Bonds',
      heroSubtitle: 'Rasengan Azure Spiral vs Chidori Violet Bolt',
      aboutLabel: 'SHINOBI RECORD',
      stackLabel: 'CHAKRA NATURES',
      projectsLabel: 'FINAL JUTSU',
      activityLabel: 'VALLEY LOGS',
      focusLabel: 'NINDO PATH',
      footerSignoff: 'Dattebayo · Valley of the End',
      uiMode: 'dark',
      uiBg: '#070a16',
      uiSurface: '#0f162b',
      uiSurfaceAlt: '#17203d',
      uiInk: '#f0f9ff',
      uiMuted: '#93c5fd',
      uiBorder: '#262f5c',
      uiAccent: '#38bdf8',
      uiAccentHover: '#0ea5e9',
      uiAccentFg: '#07111e',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#7dd3fc',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-luffy-gear5',
    name: 'Luffy Gear 5 — Drums of Liberation',
    family: 'anime-fights',
    tag: 'Gear Five',
    description: 'Sun God Nika dawn crescent, swirling comic cloud rings, and Bajrang sky thunderbolt.',
    engine: 'anime-battle',
    accent: '#facc15',
    secondary: '#f8fafc',
    bg1: '#140c24',
    bg2: '#2e1065',
    bg3: '#6d28d9',
    cardBg: '#1b0f30',
    cardBorder: '#a855f7',
    env: {
      worldLabel: 'Onigashima Roof · Sun God Nika',
      heroSubtitle: 'Drums of Liberation · Joyboy Peak Awakening',
      aboutLabel: 'PIRATE BOUNTY',
      stackLabel: 'HAKI & DEVIL FRUIT',
      projectsLabel: 'LIBERATION LOGS',
      activityLabel: 'GRAND LINE PULSE',
      focusLabel: 'DAWN VOYAGE',
      footerSignoff: 'The Drums of Liberation Echo',
      uiMode: 'dark',
      uiBg: '#100a1f',
      uiSurface: '#1c1233',
      uiSurfaceAlt: '#261845',
      uiInk: '#fefce8',
      uiMuted: '#ddd6fe',
      uiBorder: '#3c216e',
      uiAccent: '#facc15',
      uiAccentHover: '#eab308',
      uiAccentFg: '#140c24',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fde047',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-goku-jiren',
    name: 'Goku Ultra Instinct — Void Arena',
    family: 'anime-fights',
    tag: 'Ultra Instinct',
    description: 'Autonomous silver-blue divine heat rising against crimson pride trooper shockwaves.',
    engine: 'anime-battle',
    accent: '#7dd3fc',
    secondary: '#e2e8f0',
    bg1: '#050814',
    bg2: '#0f172a',
    bg3: '#1e3a8a',
    cardBg: '#090e1d',
    cardBorder: '#3b82f6',
    env: {
      worldLabel: 'World of Void · Tournament Peak',
      heroSubtitle: 'Mastered Ultra Instinct · Silver Aura Awakening',
      aboutLabel: 'SAIYAN FIGHTER',
      stackLabel: 'KI TECHNIQUES',
      projectsLabel: 'LIMIT BREAKS',
      activityLabel: 'VOID TELEMETRY',
      focusLabel: 'DIVINE FORM',
      footerSignoff: 'Limit Surpassed · Null Realm',
      uiMode: 'dark',
      uiBg: '#050812',
      uiSurface: '#0b1224',
      uiSurfaceAlt: '#121d38',
      uiInk: '#f0f9ff',
      uiMuted: '#94a3b8',
      uiBorder: '#1e3a6e',
      uiAccent: '#7dd3fc',
      uiAccentHover: '#38bdf8',
      uiAccentFg: '#050812',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#93c5fd',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-tanjiro-hinokami',
    name: 'Tanjiro Hinokami Kagura — Blaze',
    family: 'anime-fights',
    tag: 'Sun Dance',
    description: 'Blazing solar dragon flame arc cutting through crimson-lit Entertainment District mist.',
    engine: 'anime-battle',
    accent: '#fb923c',
    secondary: '#ef4444',
    bg1: '#160708',
    bg2: '#3b0a0c',
    bg3: '#7c2d12',
    cardBg: '#1e0b0c',
    cardBorder: '#dc2626',
    env: {
      worldLabel: 'Yoshiwara Night · Sun Breathing',
      heroSubtitle: 'Clear Blue Sky · Blazing Hinokami Dragon Arc',
      aboutLabel: 'SLAYER CORPS',
      stackLabel: 'BREATHING STYLES',
      projectsLabel: 'FORGED BLADES',
      activityLabel: 'NIGHT PATROLS',
      focusLabel: 'NICHIRIN CRAFT',
      footerSignoff: 'Set Your Heart Ablaze',
      uiMode: 'dark',
      uiBg: '#120506',
      uiSurface: '#1f090a',
      uiSurfaceAlt: '#2e0e10',
      uiInk: '#fff7ed',
      uiMuted: '#fdba74',
      uiBorder: '#4d1919',
      uiAccent: '#fb923c',
      uiAccentHover: '#f97316',
      uiAccentFg: '#160708',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fca5a5',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-ichigo-getsuga',
    name: 'Ichigo Final Getsuga — Mugetsu',
    family: 'anime-fights',
    tag: 'Soul Reaper',
    description: 'Zero-light black-crimson crescent wave splitting Karakura obsidian void.',
    engine: 'anime-battle',
    accent: '#ef4444',
    secondary: '#f8fafc',
    bg1: '#070709',
    bg2: '#1a080d',
    bg3: '#4c0519',
    cardBg: '#0c0b10',
    cardBorder: '#991b1b',
    env: {
      worldLabel: 'Hueco & Karakura · Final Bankai',
      heroSubtitle: 'Final Getsuga Tensho · Crimson Blade Eclipse',
      aboutLabel: 'SHINIGAMI ARCHIVE',
      stackLabel: 'ZANPAKUTO ARSENAL',
      projectsLabel: 'BANKAI RELEASES',
      activityLabel: 'REIATSU PULSE',
      focusLabel: 'HOLLOW MASK',
      footerSignoff: 'Tensa Zangetsu · Final Edge',
      uiMode: 'dark',
      uiBg: '#060608',
      uiSurface: '#100d14',
      uiSurfaceAlt: '#1b1118',
      uiInk: '#f8fafc',
      uiMuted: '#cbd5e1',
      uiBorder: '#42161f',
      uiAccent: '#ef4444',
      uiAccentHover: '#dc2626',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fca5a5',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-levi-beast',
    name: 'Levi vs Beast Titan — Shiganshina',
    family: 'anime-fights',
    tag: 'Scout Blades',
    description: 'Relentless ODM spinning steel arcs tearing past emerald signal flares at Wall Maria.',
    engine: 'anime-battle',
    accent: '#34d399',
    secondary: '#e2e8f0',
    bg1: '#0a1210',
    bg2: '#13241f',
    bg3: '#1e3a32',
    cardBg: '#0f1b17',
    cardBorder: '#059669',
    env: {
      worldLabel: 'Shiganshina District · Survey Corps',
      heroSubtitle: 'Captain Levi Steel Vortex · Zero Hesitation',
      aboutLabel: 'REGIMENT FILE',
      stackLabel: 'ODM HARDWARE',
      projectsLabel: 'EXPEDITIONS',
      activityLabel: 'SIGNAL LOGS',
      focusLabel: 'BEYOND WALLS',
      footerSignoff: 'Dedicate Your Heart · Wings of Freedom',
      uiMode: 'dark',
      uiBg: '#08100d',
      uiSurface: '#101d18',
      uiSurfaceAlt: '#172b23',
      uiInk: '#ecfdf5',
      uiMuted: '#a7f3d0',
      uiBorder: '#163d30',
      uiAccent: '#34d399',
      uiAccentHover: '#10b981',
      uiAccentFg: '#05140e',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#6ee7b7',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-saitama-serious',
    name: 'Saitama Serious Punch — Void Impact',
    family: 'anime-fights',
    tag: 'Serious Series',
    description: 'High-contrast manga halftone shockwave cone blowing away cosmic starfields in one strike.',
    engine: 'anime-battle',
    accent: '#fde047',
    secondary: '#ef4444',
    bg1: '#0c0c10',
    bg2: '#1f1f29',
    bg3: '#3f3f4e',
    cardBg: '#121218',
    cardBorder: '#eab308',
    env: {
      worldLabel: 'Z-City Orbit · Serious Series',
      heroSubtitle: 'Monochrome Impact Shockwave · Zero Latency Strike',
      aboutLabel: 'HERO REGISTRY',
      stackLabel: 'PUNCH ARSENAL',
      projectsLabel: 'SERIOUS MISSIONS',
      activityLabel: 'THREAT LOG',
      focusLabel: 'ONE STRIKE',
      footerSignoff: '100 Commits, 100 PRs, 10km Sprint',
      uiMode: 'dark',
      uiBg: '#0a0a0e',
      uiSurface: '#14141c',
      uiSurfaceAlt: '#1e1e2a',
      uiInk: '#fafafa',
      uiMuted: '#d4d4d8',
      uiBorder: '#3a3420',
      uiAccent: '#fde047',
      uiAccentHover: '#eab308',
      uiAccentFg: '#09090b',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fef08a',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-madara-meteor',
    name: 'Madara Uchiha — Twin Meteors',
    family: 'anime-fights',
    tag: 'Tengai Shinsei',
    description: 'Glowing Susanoo azure ribs summoning twin orbital boulders over desert ridge.',
    engine: 'anime-battle',
    accent: '#60a5fa',
    secondary: '#f97316',
    bg1: '#0e0b1a',
    bg2: '#231738',
    bg3: '#4c1d95',
    cardBg: '#151026',
    cardBorder: '#3b82f6',
    env: {
      worldLabel: 'Fourth War Ridge · Ghost of Uchiha',
      heroSubtitle: 'Tengai Shinsei · What Will You Do About the Second One?',
      aboutLabel: 'UCHIHA ARCHIVE',
      stackLabel: 'RINNEGAN STACK',
      projectsLabel: 'METEOR STRIKES',
      activityLabel: 'BATTLE LEDGER',
      focusLabel: 'ETERNAL EYE',
      footerSignoff: 'Wake Up to Reality',
      uiMode: 'dark',
      uiBg: '#0b0916',
      uiSurface: '#151028',
      uiSurfaceAlt: '#20183d',
      uiInk: '#f8fafc',
      uiMuted: '#cbd5e1',
      uiBorder: '#263866',
      uiAccent: '#60a5fa',
      uiAccentHover: '#3b82f6',
      uiAccentFg: '#09090b',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#93c5fd',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-jinwoo-beru',
    name: 'Sung Jinwoo vs Beru — Jeju Arise',
    family: 'anime-fights',
    tag: 'Jeju S-Rank',
    description: 'Violet shadow monarch legion rising around glowing cyan Kasaka twin dagger trails.',
    engine: 'anime-battle',
    accent: '#a78bfa',
    secondary: '#22d3ee',
    bg1: '#070412',
    bg2: '#150c30',
    bg3: '#311b6b',
    cardBg: '#0c071e',
    cardBorder: '#7c3aed',
    env: {
      worldLabel: 'Jeju Island Hive · Shadow Extraction',
      heroSubtitle: 'ARISE · Shadow Monarch vs Ant King Duel',
      aboutLabel: 'SYSTEM STATUS',
      stackLabel: 'SHADOW SOLDIERS',
      projectsLabel: 'S-RANK DUNGEONS',
      activityLabel: 'MANA WAVEFORM',
      focusLabel: 'DAILY QUEST',
      footerSignoff: 'System Alert: Player Level Up',
      uiMode: 'dark',
      uiBg: '#060310',
      uiSurface: '#0d0720',
      uiSurfaceAlt: '#160d36',
      uiInk: '#f5f3ff',
      uiMuted: '#c4b5fd',
      uiBorder: '#36236b',
      uiAccent: '#a78bfa',
      uiAccentHover: '#8b5cf6',
      uiAccentFg: '#070412',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#67e8f9',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-yujiro-baki',
    name: 'Baki vs Yujiro — Demon Back',
    family: 'anime-fights',
    tag: 'Father vs Son',
    description: 'Cracked stadium concrete, crimson Demon Back lightning, and raw martial shockwaves.',
    engine: 'anime-battle',
    accent: '#f43f5e',
    secondary: '#fbbf24',
    bg1: '#120709',
    bg2: '#2d0d13',
    bg3: '#5e1420',
    cardBg: '#19090d',
    cardBorder: '#e11d48',
    env: {
      worldLabel: 'Tokyo Dome · Strongest Creature Duel',
      heroSubtitle: 'Demon Back Crimson Aura · Invisible Food & Iron Fists',
      aboutLabel: 'FIGHTER CARD',
      stackLabel: 'COMBAT TECHNIQUES',
      projectsLabel: 'KNOCKOUT BUILDS',
      activityLabel: 'ROUND HISTORY',
      focusLabel: 'PURE STRENGTH',
      footerSignoff: 'Ogre vs Hanma Bloodline',
      uiMode: 'dark',
      uiBg: '#0f0507',
      uiSurface: '#1c0a0e',
      uiSurfaceAlt: '#2a0f15',
      uiInk: '#fff1f2',
      uiMuted: '#fda4af',
      uiBorder: '#4f1625',
      uiAccent: '#f43f5e',
      uiAccentHover: '#e11d48',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fbbf24',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-deku-overhaul',
    name: 'Deku 100% — Infinite Smash',
    family: 'anime-fights',
    tag: 'Plus Ultra',
    description: 'Blinding emerald One For All Full Cowl lightning arcs shattering city storm clouds.',
    engine: 'anime-battle',
    accent: '#22c55e',
    secondary: '#38bdf8',
    bg1: '#05140d',
    bg2: '#0b2b1d',
    bg3: '#145338',
    cardBg: '#081d13',
    cardBorder: '#16a34a',
    env: {
      worldLabel: 'Shie Hassaikai Sky · Full Cowl 100%',
      heroSubtitle: 'One For All Emerald Lightning · Beyond Limits',
      aboutLabel: 'HERO LICENSE',
      stackLabel: 'QUIRK TOOLKIT',
      projectsLabel: 'PLUS ULTRA BUILDS',
      activityLabel: 'PATROL STREAK',
      focusLabel: 'FULL COWL',
      footerSignoff: 'Go Beyond — Plus Ultra',
      uiMode: 'dark',
      uiBg: '#04100a',
      uiSurface: '#091f15',
      uiSurfaceAlt: '#0e3020',
      uiInk: '#f0fdf4',
      uiMuted: '#86efac',
      uiBorder: '#164526',
      uiAccent: '#22c55e',
      uiAccentHover: '#16a34a',
      uiAccentFg: '#05140d',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#4ade80',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-sukuna-mahoraga',
    name: 'Sukuna vs Mahoraga — Shibuya',
    family: 'anime-fights',
    tag: 'Dharmachakra',
    description: 'Golden Eight-Handled Sword adaptation wheel turning above crimson Shibuya furnace flames.',
    engine: 'anime-battle',
    accent: '#f59e0b',
    secondary: '#ef4444',
    bg1: '#140806',
    bg2: '#33110c',
    bg3: '#611912',
    cardBg: '#1b0b08',
    cardBorder: '#d97706',
    env: {
      worldLabel: 'Shibuya Crater · Adaptation Wheel',
      heroSubtitle: 'Divine General Mahoraga vs Open Furnace Flame',
      aboutLabel: 'SHIBUYA INCIDENT',
      stackLabel: 'ADAPTED STACK',
      projectsLabel: 'TECHNIQUE LOGS',
      activityLabel: 'CLASH TIMELINE',
      focusLabel: 'WHEEL TURNS',
      footerSignoff: 'You Can See My Cursed Technique',
      uiMode: 'dark',
      uiBg: '#100604',
      uiSurface: '#1c0b07',
      uiSurfaceAlt: '#2a100a',
      uiInk: '#fffbeb',
      uiMuted: '#fcd34d',
      uiBorder: '#4d2e12',
      uiAccent: '#f59e0b',
      uiAccentHover: '#d97706',
      uiAccentFg: '#140806',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fbbf24',
    },
  }),
  buildThemeItem<AnimeFightThemeId>({
    id: 'fight-rocklee-gaara',
    name: 'Rock Lee vs Gaara — Weights Dropped',
    family: 'anime-fights',
    tag: 'Fifth Gate',
    description: 'Chunin Exams emerald Gate of Limit aura kicking sand waves apart with fluttering bandages.',
    engine: 'anime-battle',
    accent: '#4ade80',
    secondary: '#f59e0b',
    bg1: '#0a140d',
    bg2: '#172e1e',
    bg3: '#264f33',
    cardBg: '#0f1f14',
    cardBorder: '#22c55e',
    env: {
      worldLabel: 'Chunin Arena · Eight Inner Gates',
      heroSubtitle: 'Drop the Weights · Pure Speed Over Absolute Sand',
      aboutLabel: 'GENIN PROFILE',
      stackLabel: 'TAIJUTSU STACK',
      projectsLabel: 'HIDDEN LOTUS',
      activityLabel: 'TRAINING REPS',
      focusLabel: 'HARD WORK',
      footerSignoff: 'Youth Burns Brightest · Leaf Village',
      uiMode: 'dark',
      uiBg: '#08100a',
      uiSurface: '#102015',
      uiSurfaceAlt: '#17301e',
      uiInk: '#f0fdf4',
      uiMuted: '#bbf7d0',
      uiBorder: '#1b4728',
      uiAccent: '#4ade80',
      uiAccentHover: '#22c55e',
      uiAccentFg: '#051409',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#86efac',
    },
  }),
];

function renderBattleSceneArtwork(id: AnimeFightThemeId, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  switch (id) {
    case 'fight-gojo-sukuna': {
      const slashes = Array.from({ length: 14 }, (_, i) => {
        const y = 18 + i * 24;
        const tilt = (i % 2 === 0 ? 1 : -1) * 55;
        return `<line x1="410" y1="${y}" x2="840" y2="${y + tilt}" stroke="#ef4444" stroke-width="${
          i % 3 === 0 ? 3 : 1.4
        }" stroke-opacity="0.72"/>`;
      }).join('');
      return `
        <defs>
          <linearGradient id="gojoSukunaBg" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#0d061c"/>
            <stop offset="50%" stop-color="#1e0a36"/>
            <stop offset="100%" stop-color="#3b0712"/>
          </linearGradient>
          <radialGradient id="hollowPurple" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="28%" stop-color="#e879f9"/>
            <stop offset="68%" stop-color="#7c3aed" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="url(#gojoSukunaBg)"/>
        <polygon points="0,360 120,170 210,170 280,360" fill="#130a24" opacity="0.85"/>
        <polygon points="590,360 660,115 745,115 840,360" fill="#1f0710" opacity="0.85"/>
        ${slashes}
        <!-- Malevolent Shrine Torii Gate Silhouette -->
        <path d="M620 230 H790 M645 258 H765 M672 230 V350 M738 230 V350" stroke="#991b1b" stroke-width="6" opacity="0.68"/>
        <!-- Hollow Purple Core -->
        <circle cx="445" cy="142" r="118" fill="url(#hollowPurple)"/>
        <circle cx="445" cy="142" r="46" fill="#fae8ff" stroke="#c084fc" stroke-width="3">
          <animate attributeName="r" values="44;49;44" dur="1.8s" repeatCount="indefinite"/>
        </circle>
        <!-- Red + Blue Convergence Rings -->
        <circle cx="385" cy="142" r="24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4"/>
        <circle cx="505" cy="142" r="24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 4"/>
        <text x="810" y="42" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" font-weight="800" fill="#fca5a5">虚式・茈 // 伏魔御廚子</text>
      `;
    }
    case 'fight-naruto-sasuke':
      return `
        <defs>
          <linearGradient id="fvSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#091326"/>
            <stop offset="52%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#2e1065"/>
          </linearGradient>
          <radialGradient id="rasenganGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="45%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="chidoriGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f5d0fe"/>
            <stop offset="45%" stop-color="#a855f7"/>
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="url(#fvSky)"/>
        <!-- Final Valley Cliffs & Waterfall -->
        <polygon points="0,360 0,95 165,165 245,360" fill="#0b1120"/>
        <polygon points="840,360 840,80 655,155 595,360" fill="#120b24"/>
        <rect x="295" y="160" width="250" height="200" fill="#1e293b" opacity="0.45"/>
        <path d="M330 165 V360 M395 170 V360 M450 165 V360 M505 170 V360" stroke="#7dd3fc" stroke-opacity="0.18" stroke-width="10"/>
        <!-- Rasengan Left & Chidori Right Colliding Center -->
        <circle cx="430" cy="145" r="88" fill="url(#rasenganGlow)"/>
        <circle cx="540" cy="145" r="88" fill="url(#chidoriGlow)"/>
        <circle cx="445" cy="145" r="34" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
        <path d="M422 145 Q445 120 468 145 Q445 170 422 145 Z" fill="none" stroke="#0284c7" stroke-width="2.5"/>
        <path d="M510 145 L552 95 L536 142 L594 118 L544 166 L588 188 L518 158 Z" fill="#e9d5ff" opacity="0.92"/>
        <!-- Shockwave Core Clash -->
        <line x1="485" y1="60" x2="485" y2="230" stroke="#ffffff" stroke-width="2.5" stroke-opacity="0.85"/>
        <polygon points="485,120 500,145 485,170 470,145" fill="#ffffff" opacity="0.95"/>
      `;
    case 'fight-luffy-gear5':
      return `
        <defs>
          <linearGradient id="g5Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#170b2e"/>
            <stop offset="58%" stop-color="#4c1d95"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#g5Sky)"/>
        <circle cx="620" cy="140" r="84" fill="#fef08a" opacity="0.92"/>
        <!-- Liberated Toon Cloud Hagoromo Scarf Arcs -->
        <path d="M470 215 Q515 110 610 120 Q690 75 760 155 Q720 225 615 215 Q540 245 470 215 Z" fill="#f8fafc" fill-opacity="0.9" stroke="#1e1b4b" stroke-width="3"/>
        <!-- Giant Golden Lightning Bolt -->
        <path d="M545 15 L505 135 L560 135 L485 265 L595 110 L535 110 L595 15 Z" fill="#facc15" stroke="#ffffff" stroke-width="2"/>
        <text x="808" y="42" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" font-weight="800" fill="#fef08a">DOOM! // DRUMS OF LIBERATION</text>
      `;
    case 'fight-goku-jiren':
      return `
        <defs>
          <linearGradient id="uiVoid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#050814"/>
            <stop offset="55%" stop-color="#111b3b"/>
            <stop offset="100%" stop-color="#3b0718"/>
          </linearGradient>
          <radialGradient id="uiSilver" cx="56%" cy="46%" r="42%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
            <stop offset="35%" stop-color="#7dd3fc" stop-opacity="0.52"/>
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="url(#uiVoid)"/>
        <rect width="840" height="360" fill="url(#uiSilver)"/>
        <!-- Floating Arena Stones -->
        <polygon points="560,265 650,235 745,270 660,315" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
        <polygon points="360,210 415,190 450,220 390,235" fill="#1e293b" opacity="0.8"/>
        <!-- Divine Ki Updrafts -->
        <path d="M470 320 Q505 120 492 24 M525 320 Q552 105 568 18 M585 320 Q602 140 626 42" fill="none" stroke="#bae6fd" stroke-width="3" opacity="0.72"/>
        <circle cx="695" cy="135" r="56" fill="#ef4444" fill-opacity="0.45" stroke="#f87171" stroke-width="2"/>
        <circle cx="520" cy="148" r="52" fill="none" stroke="#e0f2fe" stroke-width="2.5" stroke-dasharray="10 6"/>
      `;
    case 'fight-tanjiro-hinokami':
      return `
        <defs>
          <linearGradient id="sunNight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#160708"/>
            <stop offset="55%" stop-color="#450a0a"/>
            <stop offset="100%" stop-color="#9a3412"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#sunNight)"/>
        <!-- Blazing Sun Dragon Spiral -->
        <path d="M290 250 C390 120, 560 40, 725 135 C775 165, 765 245, 650 230 C560 218, 520 140, 615 105" fill="none" stroke="#ef4444" stroke-width="22" stroke-linecap="round" opacity="0.75"/>
        <path d="M290 250 C390 120, 560 40, 725 135 C775 165, 765 245, 650 230 C560 218, 520 140, 615 105" fill="none" stroke="#fb923c" stroke-width="11" stroke-linecap="round"/>
        <path d="M290 250 C390 120, 560 40, 725 135 C775 165, 765 245, 650 230" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
        <circle cx="645" cy="135" r="42" fill="#fde047" fill-opacity="0.22" stroke="#fb923c" stroke-width="2"/>
        ${Array.from({ length: 12 }, (_, i) => `<circle cx="${350 + i * 38}" cy="${60 + ((i * 47) % 180)}" r="${2 + (i % 3)}" fill="#fde047" opacity="0.8"/>`).join('')}
      `;
    case 'fight-ichigo-getsuga':
      return `
        <defs>
          <radialGradient id="mugetsuGlow" cx="75%" cy="35%" r="48%">
            <stop offset="0%" stop-color="#ef4444" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#07070b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#07070b"/>
        <rect width="840" height="360" fill="url(#mugetsuGlow)"/>
        <polygon points="0,0 840,0 590,195 0,340" fill="#18070d" opacity="0.72"/>
        <path d="M180 340 Q480 145 785 20 Q560 190 315 360 Z" fill="#ef4444"/>
        <path d="M210 340 Q495 165 770 35 Q560 190 305 360 Z" fill="#050507" stroke="#fca5a5" stroke-width="2"/>
        <circle cx="675" cy="112" r="56" fill="#dc2626" fill-opacity="0.24" stroke="#ef4444" stroke-width="2"/>
      `;
    case 'fight-levi-beast':
      return `
        <defs>
          <linearGradient id="shiganSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b1613"/>
            <stop offset="100%" stop-color="#1e3a32"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#shiganSky)"/>
        <rect x="0" y="210" width="840" height="150" fill="#111d19"/>
        <circle cx="600" cy="135" r="95" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="18 8"/>
        <circle cx="600" cy="135" r="68" fill="none" stroke="#e2e8f0" stroke-width="3.5" stroke-dasharray="28 12"/>
        <line x1="250" y1="260" x2="600" y2="135" stroke="#94a3b8" stroke-width="1.8"/>
        <line x1="820" y1="220" x2="600" y2="135" stroke="#94a3b8" stroke-width="1.8"/>
        <circle cx="445" cy="92" r="18" fill="#34d399" opacity="0.88"/>
        <path d="M445 110 L432 230" stroke="#6ee7b7" stroke-width="2.5" opacity="0.6"/>
      `;
    case 'fight-saitama-serious':
      return `
        <rect width="840" height="360" fill="#0c0c10"/>
        <pattern id="opmHalftone" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill="#ffffff" fill-opacity="0.12"/>
        </pattern>
        <rect width="840" height="360" fill="url(#opmHalftone)"/>
        <!-- Serious Punch Shockwave Cone -->
        <polygon points="340,175 840,10 840,340" fill="#ffffff" fill-opacity="0.16"/>
        <polygon points="365,175 840,55 840,295" fill="#fde047" fill-opacity="0.22"/>
        <circle cx="370" cy="175" r="46" fill="#ef4444" stroke="#fde047" stroke-width="4"/>
        <circle cx="370" cy="175" r="78" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="10 6"/>
        <text x="808" y="42" text-anchor="end" font-family="ui-monospace, monospace" font-size="11.5" font-weight="800" fill="#fde047">KILLER MOVE // SERIOUS PUNCH</text>
      `;
    case 'fight-madara-meteor':
      return `
        <defs>
          <linearGradient id="madaraSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f0b1d"/>
            <stop offset="65%" stop-color="#2e184b"/>
            <stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#madaraSky)"/>
        <!-- Twin Falling Meteors -->
        <circle cx="655" cy="112" r="76" fill="#292524" stroke="#f97316" stroke-width="4"/>
        <circle cx="555" cy="48" r="54" fill="#1c1917" stroke="#fb923c" stroke-width="3"/>
        <path d="M590 155 Q655 188 730 140 M605 90 Q665 120 715 80" fill="none" stroke="#ea580c" stroke-width="2.5"/>
        <!-- Susanoo Azure Ribcage Silhouette -->
        <path d="M405 260 Q450 155 495 260 M390 230 H510 M398 195 H502" fill="none" stroke="#60a5fa" stroke-width="5" opacity="0.8"/>
      `;
    case 'fight-jinwoo-beru':
      return `
        <rect width="840" height="360" fill="#070412"/>
        <radialGradient id="ariseGlow" cx="65%" cy="48%" r="46%">
          <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#070412" stop-opacity="0"/>
        </radialGradient>
        <rect width="840" height="360" fill="url(#ariseGlow)"/>
        <!-- Shadow Monarch Vertical Flares + Twin Daggers -->
        <path d="M480 280 L550 85 L575 180 L640 50 L620 215" fill="none" stroke="#8b5cf6" stroke-width="4" opacity="0.8"/>
        <path d="M620 95 L725 190 L690 200 L765 270" fill="none" stroke="#22d3ee" stroke-width="4"/>
        <path d="M745 85 L645 180 L675 195 L595 265" fill="none" stroke="#38bdf8" stroke-width="3"/>
        <text x="808" y="44" text-anchor="end" font-family="ui-monospace, monospace" font-size="13" font-weight="900" letter-spacing="2.5" fill="#c4b5fd">[ ARISE ]</text>
      `;
    case 'fight-yujiro-baki':
      return `
        <defs>
          <radialGradient id="demonBackGlow" cx="73%" cy="42%" r="44%">
            <stop offset="0%" stop-color="#e11d48" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#120709" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#120709"/>
        <rect width="840" height="360" fill="url(#demonBackGlow)"/>
        <path d="M420 245 L520 190 L645 215 L770 155 M520 190 L575 110 M645 215 L710 295" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.65"/>
        <circle cx="620" cy="145" r="88" fill="#e11d48" fill-opacity="0.24" stroke="#f43f5e" stroke-width="2.5"/>
        <path d="M580 120 L620 148 L660 120 L645 180 L620 165 L595 180 Z" fill="#f43f5e" opacity="0.88"/>
      `;
    case 'fight-deku-overhaul':
      return `
        <defs>
          <radialGradient id="ofaGlow" cx="68%" cy="42%" r="46%">
            <stop offset="0%" stop-color="#22c55e" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#05140d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#05140d"/>
        <rect width="840" height="360" fill="url(#ofaGlow)"/>
        <path d="M340 240 L435 155 L410 145 L515 70 L495 145 L625 90 L570 175 L735 120 L645 225" fill="none" stroke="#4ade80" stroke-width="3.5"/>
        <path d="M410 260 L540 185 L595 215 L765 85" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.82"/>
        <circle cx="570" cy="145" r="68" fill="#22c55e" fill-opacity="0.18" stroke="#4ade80" stroke-width="2" stroke-dasharray="8 5"/>
      `;
    case 'fight-sukuna-mahoraga':
      return `
        <defs>
          <radialGradient id="shibuyaFurnace" cx="74%" cy="42%" r="48%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#140806" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#140806"/>
        <rect width="840" height="360" fill="url(#shibuyaFurnace)"/>
        <circle cx="635" cy="142" r="76" fill="none" stroke="#f59e0b" stroke-width="5.5"/>
        <circle cx="635" cy="142" r="15" fill="#f59e0b"/>
        ${Array.from({ length: 8 }, (_, i) => {
          const ang = (i / 8) * Math.PI * 2;
          const x2 = 635 + Math.cos(ang) * 92;
          const y2 = 142 + Math.sin(ang) * 92;
          return `<line x1="635" y1="142" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fbbf24" stroke-width="3.5"/>
                  <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="6.5" fill="#fde047"/>`;
        }).join('')}
        <path d="M360 270 Q510 190 660 270" fill="none" stroke="#ef4444" stroke-width="5" opacity="0.65"/>
      `;
    case 'fight-rocklee-gaara':
      return `
        <defs>
          <radialGradient id="gateGlow" cx="70%" cy="42%" r="46%">
            <stop offset="0%" stop-color="#4ade80" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#0a140d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#0a140d"/>
        <rect width="840" height="360" fill="url(#gateGlow)"/>
        <path d="M380 265 Q555 210 790 250 L840 360 L360 360 Z" fill="#b45309" fill-opacity="0.52"/>
        <circle cx="595" cy="142" r="82" fill="#4ade80" fill-opacity="0.2" stroke="#4ade80" stroke-width="2.5"/>
        <path d="M545 215 Q595 55 645 215" fill="none" stroke="#4ade80" stroke-width="3.5"/>
        <path d="M510 195 Q595 25 680 195" fill="none" stroke="#bbf7d0" stroke-width="2" stroke-dasharray="10 6"/>
      `;
  }
  return `<rect width="840" height="360" fill="${c.bg1}"/>`;
}

export function renderAnimeBattleHeroSvg(
  input: VisualHeroInput,
  spec: VisualThemeCatalogItem
): string {
  return wrapSceneHeroSvg({
    input,
    spec,
    sceneArtwork: renderBattleSceneArtwork(spec.id as AnimeFightThemeId, spec),
    badgeText: `${spec.name} · ${spec.tag}`,
    frameStyle: 'cinematic',
  });
}
