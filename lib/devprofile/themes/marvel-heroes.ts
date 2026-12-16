import { buildThemeItem, VisualHeroInput, VisualThemeCatalogItem } from './types';
import { wrapSceneHeroSvg } from './hero-frame';

export const MARVEL_THEME_IDS = [
  'marvel-ironman-mark85',
  'marvel-spiderman-swing',
  'marvel-ironman-thanos',
  'marvel-cap-mjolnir',
  'marvel-thor-wakanda',
  'marvel-strange-mirror',
  'marvel-hulk-hulkbuster',
  'marvel-blackpanther-wakanda',
  'marvel-scarlet-witch',
  'marvel-venom-carnage',
  'marvel-deadpool-wolverine',
  'marvel-thanos-snap',
  'marvel-avengers-portals',
  'marvel-miles-leap',
  'marvel-loki-multiverse',
  'marvel-wolverine-xmen',
] as const;

export type MarvelThemeId = (typeof MARVEL_THEME_IDS)[number];

export const MARVEL_THEMES: Array<VisualThemeCatalogItem<MarvelThemeId>> = [
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-ironman-mark85',
    name: 'Iron Man — Mark 85 HUD',
    family: 'marvel-studio',
    tag: 'Stark Tech',
    description: 'Hot-rod crimson & titanium-gold armor plates powered by glowing Jarvis Arc Reactor core.',
    engine: 'marvel-scene',
    accent: '#38bdf8',
    secondary: '#facc15',
    bg1: '#1a0608',
    bg2: '#4a0b12',
    bg3: '#881322',
    cardBg: '#1c080b',
    cardBorder: '#dc2626',
    env: {
      worldLabel: 'Stark Tower · Mark 85 Nanotech',
      heroSubtitle: 'JARVIS Telemetry · Arc Reactor & Gold-Titanium Armor',
      aboutLabel: 'STARK SYSTEMS',
      stackLabel: 'SUIT MODULES',
      projectsLabel: 'ARMOR PROTOCOLS',
      activityLabel: 'HUD TELEMETRY',
      focusLabel: 'CLEAN ENERGY',
      footerSignoff: 'Proof That Tony Stark Built This',
      uiMode: 'dark',
      uiBg: '#140507',
      uiSurface: '#21090c',
      uiSurfaceAlt: '#330e14',
      uiInk: '#fff7ed',
      uiMuted: '#fed7aa',
      uiBorder: '#47151b',
      uiAccent: '#38bdf8',
      uiAccentHover: '#0ea5e9',
      uiAccentFg: '#050b14',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fde047',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-spiderman-swing',
    name: 'Spider-Man — Manhattan Swing',
    family: 'marvel-studio',
    tag: 'Web Slinger',
    description: 'Crimson-and-cobalt Manhattan skyline wrapped in crisp white tensile web geometry.',
    engine: 'marvel-scene',
    accent: '#ef4444',
    secondary: '#60a5fa',
    bg1: '#0b1024',
    bg2: '#172554',
    bg3: '#991b1b',
    cardBg: '#0f172e',
    cardBorder: '#ef4444',
    env: {
      worldLabel: 'Queens & Manhattan · Friendly Neighborhood',
      heroSubtitle: 'Tensile Web Swing & Daily Bugle Skyline',
      aboutLabel: 'PARKER NOTES',
      stackLabel: 'WEB SHOOTERS',
      projectsLabel: 'QUEENS PATROLS',
      activityLabel: 'SPIDER SENSE',
      focusLabel: 'RESPONSIBILITY',
      footerSignoff: 'Great Power · Great Responsibility',
      uiMode: 'dark',
      uiBg: '#090e1f',
      uiSurface: '#111a36',
      uiSurfaceAlt: '#1a274f',
      uiInk: '#f8fafc',
      uiMuted: '#cbd5e1',
      uiBorder: '#28386b',
      uiAccent: '#ef4444',
      uiAccentHover: '#dc2626',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#93c5fd',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-ironman-thanos',
    name: 'Iron Man vs Thanos — Titan',
    family: 'marvel-studio',
    tag: 'Boss Fight',
    description: 'Shattered amber Titan moon sky as cyan repulsor beams clash against purple Power Stone waves.',
    engine: 'marvel-scene',
    accent: '#fb923c',
    secondary: '#a855f7',
    bg1: '#1a0c08',
    bg2: '#431407',
    bg3: '#581c87',
    cardBg: '#1f0f0c',
    cardBorder: '#ea580c',
    env: {
      worldLabel: 'Planet Titan · All That for a Drop',
      heroSubtitle: 'Mark 50 Repulsor Beam vs Infinity Power Stone Blast',
      aboutLabel: 'TITAN RECORD',
      stackLabel: 'NANOTECH WEAPONS',
      projectsLabel: 'COUNTERSTRIKES',
      activityLabel: 'COMBAT LOGS',
      focusLabel: '1 IN 14 MILLION',
      footerSignoff: 'Titan Stand · Nanotech Overdrive',
      uiMode: 'dark',
      uiBg: '#140906',
      uiSurface: '#210f0a',
      uiSurfaceAlt: '#331710',
      uiInk: '#fff7ed',
      uiMuted: '#fdba74',
      uiBorder: '#472116',
      uiAccent: '#fb923c',
      uiAccentHover: '#f97316',
      uiAccentFg: '#140906',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#c084fc',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-cap-mjolnir',
    name: 'Captain America — Worthy',
    family: 'marvel-studio',
    tag: 'Shield & Hammer',
    description: 'Vibranium star shield etched in sparks alongside crackling blue Mjolnir storm lightning.',
    engine: 'marvel-scene',
    accent: '#60a5fa',
    secondary: '#ef4444',
    bg1: '#0a1224',
    bg2: '#172554',
    bg3: '#7f1d1d',
    cardBg: '#0f1930',
    cardBorder: '#3b82f6',
    env: {
      worldLabel: 'Brooklyn & Asgard · Worthy Stand',
      heroSubtitle: 'Vibranium Star Shield + Mjolnir Thunder Lightning',
      aboutLabel: 'ROGERS FILE',
      stackLabel: 'SHIELD & MJOLNIR',
      projectsLabel: 'CAMPAIGNS',
      activityLabel: 'COMMAND LOGS',
      focusLabel: 'ALL DAY',
      footerSignoff: 'I Can Do This All Day',
      uiMode: 'dark',
      uiBg: '#081020',
      uiSurface: '#0f1b33',
      uiSurfaceAlt: '#17284a',
      uiInk: '#f8fafc',
      uiMuted: '#bfdbfe',
      uiBorder: '#233b6b',
      uiAccent: '#60a5fa',
      uiAccentHover: '#3b82f6',
      uiAccentFg: '#081020',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#93c5fd',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-thor-wakanda',
    name: 'Thor — Wakanda Bifrost',
    family: 'marvel-studio',
    tag: 'Stormbreaker',
    description: 'Prismatic Bifrost sky pillar shattering storm clouds with Stormbreaker lightning bolts.',
    engine: 'marvel-scene',
    accent: '#38bdf8',
    secondary: '#a78bfa',
    bg1: '#060c1a',
    bg2: '#0c1f3d',
    bg3: '#312e81',
    cardBg: '#091326',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: 'Wakanda Sky · Bifrost Arrival',
      heroSubtitle: 'Bring Me Thanos · Stormbreaker Bifrost Surge',
      aboutLabel: 'ODINSON SCROLL',
      stackLabel: 'ASGARDIAN FORGE',
      projectsLabel: 'NINE REALMS',
      activityLabel: 'THUNDER PULSE',
      focusLabel: 'GOD OF THUNDER',
      footerSignoff: 'Powered by Nidavellir Stormbreaker',
      uiMode: 'dark',
      uiBg: '#050a16',
      uiSurface: '#0b162e',
      uiSurfaceAlt: '#112245',
      uiInk: '#f0f9ff',
      uiMuted: '#7dd3fc',
      uiBorder: '#1e3a5f',
      uiAccent: '#38bdf8',
      uiAccentHover: '#0ea5e9',
      uiAccentFg: '#050a16',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#c4b5fd',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-strange-mirror',
    name: 'Doctor Strange — Mirror Dimension',
    family: 'marvel-studio',
    tag: 'Eldritch Arts',
    description: 'Golden Eldritch Mandala sacred geometry discs over fractured crimson dimension shards.',
    engine: 'marvel-scene',
    accent: '#fb923c',
    secondary: '#fde047',
    bg1: '#140b18',
    bg2: '#2c142e',
    bg3: '#7c2d12',
    cardBg: '#190d1f',
    cardBorder: '#f97316',
    env: {
      worldLabel: 'Sanctum Sanctorum · Mirror Dimension',
      heroSubtitle: 'Sacred Eldritch Mandalas & Multiverse Portals',
      aboutLabel: 'SORCERER ARCHIVE',
      stackLabel: 'MYSTIC RELICS',
      projectsLabel: 'DIMENSION SPELLS',
      activityLabel: 'TIME STONE LOG',
      focusLabel: 'SANCTUM GUARD',
      footerSignoff: 'Dormammu, I Have Come to Ship Code',
      uiMode: 'dark',
      uiBg: '#110914',
      uiSurface: '#1b0f21',
      uiSurfaceAlt: '#2a1633',
      uiInk: '#fffbeb',
      uiMuted: '#fed7aa',
      uiBorder: '#42224d',
      uiAccent: '#fb923c',
      uiAccentHover: '#f97316',
      uiAccentFg: '#140b18',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fde047',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-hulk-hulkbuster',
    name: 'Hulk vs Hulkbuster — Smash',
    family: 'marvel-studio',
    tag: 'Heavyweight Duel',
    description: 'Radioactive gamma emerald ground shockwaves colliding with Veronica gold-crimson armor rings.',
    engine: 'marvel-scene',
    accent: '#4ade80',
    secondary: '#ef4444',
    bg1: '#0a140a',
    bg2: '#162b14',
    bg3: '#7f1d1d',
    cardBg: '#0f1c0e',
    cardBorder: '#22c55e',
    env: {
      worldLabel: 'Johannesburg Plaza · Gamma vs Veronica',
      heroSubtitle: 'Gamma Fissure Impact & Orbital Hulkbuster Drop',
      aboutLabel: 'GAMMA PROFILE',
      stackLabel: 'VERONICA ARSENAL',
      projectsLabel: 'HEAVY BUILDS',
      activityLabel: 'SEISMIC LOG',
      focusLabel: 'SMASH SCALE',
      footerSignoff: 'Always Angry · Gamma Powered',
      uiMode: 'dark',
      uiBg: '#081008',
      uiSurface: '#101f0f',
      uiSurfaceAlt: '#172e15',
      uiInk: '#f0fdf4',
      uiMuted: '#86efac',
      uiBorder: '#1f4222',
      uiAccent: '#4ade80',
      uiAccentHover: '#22c55e',
      uiAccentFg: '#051407',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#f87171',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-blackpanther-wakanda',
    name: 'Black Panther — Wakanda Pulse',
    family: 'marvel-studio',
    tag: 'Vibranium',
    description: 'Obsidian suit kinetic pulse radiating ultraviolet necklace fangs over Golden City peaks.',
    engine: 'marvel-scene',
    accent: '#a855f7',
    secondary: '#e879f9',
    bg1: '#080612',
    bg2: '#171030',
    bg3: '#4c1d95',
    cardBg: '#0d0a1c',
    cardBorder: '#9333ea',
    env: {
      worldLabel: 'Birnin Zana · Vibranium Vault',
      heroSubtitle: 'Kinetic Vibranium Absorption & Wakandan Architecture',
      aboutLabel: 'ROYAL ARCHIVE',
      stackLabel: 'SHURI LAB STACK',
      projectsLabel: 'WAKANDA TECH',
      activityLabel: 'KINETIC CHARGE',
      focusLabel: 'VIBRANIUM',
      footerSignoff: 'Wakanda Forever · Kinetic Pulse',
      uiMode: 'dark',
      uiBg: '#070510',
      uiSurface: '#0f0b21',
      uiSurfaceAlt: '#181236',
      uiInk: '#faf5ff',
      uiMuted: '#d8b4fe',
      uiBorder: '#3b2466',
      uiAccent: '#a855f7',
      uiAccentHover: '#9333ea',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#e879f9',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-scarlet-witch',
    name: 'Scarlet Witch — Chaos Hex',
    family: 'marvel-studio',
    tag: 'Chaos Magic',
    description: 'Crimson chaos magic tiara silhouette shattering hex polygon reality barriers.',
    engine: 'marvel-scene',
    accent: '#f43f5e',
    secondary: '#fb7185',
    bg1: '#14050a',
    bg2: '#330a18',
    bg3: '#881337',
    cardBg: '#1c070f',
    cardBorder: '#e11d48',
    env: {
      worldLabel: 'Westview Hex · Scarlet Crown',
      heroSubtitle: 'Chaos Probability Weaving & Crimson Hex Grid',
      aboutLabel: 'DARKHOLD INDEX',
      stackLabel: 'HEX WEAVING',
      projectsLabel: 'REALITY SHIFTS',
      activityLabel: 'HEX SIGNALS',
      focusLabel: 'CHAOS FIELD',
      footerSignoff: 'Chaos Magic · Reality Rewritten',
      uiMode: 'dark',
      uiBg: '#110409',
      uiSurface: '#1d0710',
      uiSurfaceAlt: '#2e0b1a',
      uiInk: '#fff1f2',
      uiMuted: '#fda4af',
      uiBorder: '#4c182a',
      uiAccent: '#f43f5e',
      uiAccentHover: '#e11d48',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fda4af',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-venom-carnage',
    name: 'Venom vs Carnage — Symbiote Clash',
    family: 'marvel-studio',
    tag: 'Symbiote',
    description: 'Jagged razor-white Venom eyes locking tendrils with blood-crimson Carnage arcs.',
    engine: 'marvel-scene',
    accent: '#ef4444',
    secondary: '#f8fafc',
    bg1: '#070709',
    bg2: '#141418',
    bg3: '#7f1d1d',
    cardBg: '#0b0b0f',
    cardBorder: '#dc2626',
    env: {
      worldLabel: 'San Francisco Night · Symbiote War',
      heroSubtitle: 'We Are Venom · Lethal Protector vs Red Carnage',
      aboutLabel: 'SYMBIOTE HOST',
      stackLabel: 'TENDRIL STACK',
      projectsLabel: 'NIGHT HUNTS',
      activityLabel: 'ADRENALINE LOG',
      focusLabel: 'LETHAL CODE',
      footerSignoff: 'We Are Clean Architecture',
      uiMode: 'dark',
      uiBg: '#050507',
      uiSurface: '#0d0d12',
      uiSurfaceAlt: '#17171f',
      uiInk: '#f8fafc',
      uiMuted: '#cbd5e1',
      uiBorder: '#3d1515',
      uiAccent: '#ef4444',
      uiAccentHover: '#dc2626',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#f87171',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-deadpool-wolverine',
    name: 'Deadpool & Wolverine — Claw Slash',
    family: 'marvel-studio',
    tag: 'Duo Clash',
    description: 'Vivid yellow-and-crimson comic halftone backdrop crossed by twin katanas & triple adamantium claws.',
    engine: 'marvel-scene',
    accent: '#facc15',
    secondary: '#ef4444',
    bg1: '#1a0608',
    bg2: '#450a0a',
    bg3: '#ca8a04',
    cardBg: '#1c080a',
    cardBorder: '#facc15',
    env: {
      worldLabel: 'Void Roadtrip · Maximum Effort',
      heroSubtitle: 'Twin Katanas + Triple Adamantium Claws Comic Pop',
      aboutLabel: 'FOURTH WALL BIO',
      stackLabel: 'BLADE & CLAW',
      projectsLabel: 'TEAM-UP MISSIONS',
      activityLabel: 'REGEN LOGS',
      focusLabel: 'MAX EFFORT',
      footerSignoff: 'Maximum Effort · Chimichangas Ready',
      uiMode: 'dark',
      uiBg: '#140507',
      uiSurface: '#21090c',
      uiSurfaceAlt: '#330f13',
      uiInk: '#fefce8',
      uiMuted: '#fde047',
      uiBorder: '#4c1d24',
      uiAccent: '#facc15',
      uiAccentHover: '#eab308',
      uiAccentFg: '#140507',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#f87171',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-thanos-snap',
    name: 'Thanos — Infinity Stones Forge',
    family: 'marvel-studio',
    tag: 'Infinity',
    description: 'All six glowing Infinity Stones—Space, Reality, Power, Soul, Mind, Time—in cosmic arc.',
    engine: 'marvel-scene',
    accent: '#c084fc',
    secondary: '#facc15',
    bg1: '#0a0714',
    bg2: '#1b1033',
    bg3: '#4c1d95',
    cardBg: '#0f0a1f',
    cardBorder: '#a855f7',
    env: {
      worldLabel: 'Nidavellir Forge · Six Infinity Stones',
      heroSubtitle: 'Perfectly Balanced Cosmic Gauntlet Telemetry',
      aboutLabel: 'COSMIC LEDGER',
      stackLabel: 'SIX STONES',
      projectsLabel: 'GAUNTLET BUILDS',
      activityLabel: 'BALANCE SCORE',
      focusLabel: 'INEVITABLE',
      footerSignoff: 'Perfectly Balanced · As All Repos Should Be',
      uiMode: 'dark',
      uiBg: '#080512',
      uiSurface: '#110b24',
      uiSurfaceAlt: '#1b1138',
      uiInk: '#faf5ff',
      uiMuted: '#d8b4fe',
      uiBorder: '#3b2466',
      uiAccent: '#facc15',
      uiAccentHover: '#eab308',
      uiAccentFg: '#080512',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#c084fc',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-avengers-portals',
    name: 'Avengers Endgame — Portals',
    family: 'marvel-studio',
    tag: 'Assemble',
    description: 'Golden spark-ring Eldritch Portals opening in formation across stormy Endgame horizon.',
    engine: 'marvel-scene',
    accent: '#fb923c',
    secondary: '#facc15',
    bg1: '#0d0c14',
    bg2: '#1f1826',
    bg3: '#7c2d12',
    cardBg: '#12101c',
    cardBorder: '#f97316',
    env: {
      worldLabel: 'Compound Ruins · On Your Left',
      heroSubtitle: 'Golden Spark Portals & Avengers Assemble Charge',
      aboutLabel: 'AVENGERS FILE',
      stackLabel: 'ASSEMBLED STACK',
      projectsLabel: 'ENDGAME BUILDS',
      activityLabel: 'PORTAL STATUS',
      focusLabel: 'ASSEMBLE',
      footerSignoff: 'Avengers... Assemble',
      uiMode: 'dark',
      uiBg: '#0b0a12',
      uiSurface: '#151221',
      uiSurfaceAlt: '#211b33',
      uiInk: '#fff7ed',
      uiMuted: '#fed7aa',
      uiBorder: '#472d20',
      uiAccent: '#fb923c',
      uiAccentHover: '#f97316',
      uiAccentFg: '#0d0c14',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#fde047',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-miles-leap',
    name: 'Miles Morales — Spider-Verse',
    family: 'marvel-studio',
    tag: 'Leap of Faith',
    description: 'Spray-painted neon magenta-cyan halftone graffiti crest over Brooklyn night skyscrapers.',
    engine: 'marvel-scene',
    accent: '#f43f5e',
    secondary: '#22d3ee',
    bg1: '#070712',
    bg2: '#14112e',
    bg3: '#9d174d',
    cardBg: '#0b0a1a',
    cardBorder: '#ec4899',
    env: {
      worldLabel: 'Earth-1610 · Brooklyn Spider-Verse',
      heroSubtitle: 'Spray-Paint Halftone Glitch & Venom Bio-Electricity',
      aboutLabel: 'SPIDER-VERSE ID',
      stackLabel: 'GRAFFITI TECH',
      projectsLabel: 'LEAPS OF FAITH',
      activityLabel: 'CANVAS LOGS',
      focusLabel: 'OWN STORY',
      footerSignoff: 'Anyone Can Wear the Mask',
      uiMode: 'dark',
      uiBg: '#06060f',
      uiSurface: '#0e0d21',
      uiSurfaceAlt: '#191438',
      uiInk: '#fdf2f8',
      uiMuted: '#f9a8d4',
      uiBorder: '#4d1a3b',
      uiAccent: '#22d3ee',
      uiAccentHover: '#06b6d4',
      uiAccentFg: '#06060f',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#f472b6',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-loki-multiverse',
    name: 'Loki — Sacred Timeline Tree',
    family: 'marvel-studio',
    tag: 'God of Stories',
    description: 'Luminous emerald-and-gold Yggdrasil Multiverse branches weaving across deep TVA void.',
    engine: 'marvel-scene',
    accent: '#22c55e',
    secondary: '#facc15',
    bg1: '#04120b',
    bg2: '#092618',
    bg3: '#14532d',
    cardBg: '#061a10',
    cardBorder: '#16a34a',
    env: {
      worldLabel: 'End of Time · Yggdrasil Loom',
      heroSubtitle: 'Golden-Emerald Multiverse Branches & Glorious Purpose',
      aboutLabel: 'TVA DOSSIER',
      stackLabel: 'TIMELINE STACK',
      projectsLabel: 'BRANCH REALITIES',
      activityLabel: 'NEXUS PULSES',
      focusLabel: 'PURPOSE',
      footerSignoff: 'For All Time. Always.',
      uiMode: 'dark',
      uiBg: '#030f09',
      uiSurface: '#071c12',
      uiSurfaceAlt: '#0c2b1c',
      uiInk: '#f0fdf4',
      uiMuted: '#86efac',
      uiBorder: '#164528',
      uiAccent: '#facc15',
      uiAccentHover: '#eab308',
      uiAccentFg: '#030f09',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#4ade80',
    },
  }),
  buildThemeItem<MarvelThemeId>({
    id: 'marvel-wolverine-xmen',
    name: 'Wolverine — X-Men Adamantium',
    family: 'marvel-studio',
    tag: 'Weapon X',
    description: 'Iconic yellow-and-cobalt X-emblem sliced by three glowing silver adamantium claw arcs.',
    engine: 'marvel-scene',
    accent: '#facc15',
    secondary: '#38bdf8',
    bg1: '#091021',
    bg2: '#14244a',
    bg3: '#a16207',
    cardBg: '#0d162e',
    cardBorder: '#eab308',
    env: {
      worldLabel: 'Xavier Danger Room · Weapon X',
      heroSubtitle: 'Cobalt-Gold Suit Grid & Triple Adamantium Slash',
      aboutLabel: 'MUTANT FILE',
      stackLabel: 'ADAMANTIUM STACK',
      projectsLabel: 'DANGER ROOM',
      activityLabel: 'X-GENE LOGS',
      focusLabel: 'UNBREAKABLE',
      footerSignoff: 'Best There Is at What I Build',
      uiMode: 'dark',
      uiBg: '#070d1c',
      uiSurface: '#0d1733',
      uiSurfaceAlt: '#152552',
      uiInk: '#fefce8',
      uiMuted: '#bae6fd',
      uiBorder: '#233b7a',
      uiAccent: '#facc15',
      uiAccentHover: '#eab308',
      uiAccentFg: '#070d1c',
      uiShadow: 'rgba(0, 0, 0, 0.45)',
      uiLink: '#38bdf8',
    },
  }),
];

function renderMarvelSceneArtwork(id: MarvelThemeId, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  switch (id) {
    case 'marvel-ironman-mark85':
      return `
        <defs>
          <linearGradient id="mk85Armor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1a0608"/>
            <stop offset="55%" stop-color="#4c0912"/>
            <stop offset="100%" stop-color="#881322"/>
          </linearGradient>
          <radialGradient id="arcGlow" cx="75%" cy="40%" r="42%">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.72"/>
            <stop offset="45%" stop-color="#38bdf8" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#1a0608" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="url(#mk85Armor)"/>
        <rect width="840" height="360" fill="url(#arcGlow)"/>
        <polygon points="360,0 840,0 840,360 490,360" fill="#7f1d1d" opacity="0.48"/>
        <polygon points="520,0 840,0 840,140 640,140" fill="#ca8a04" opacity="0.34"/>
        <circle cx="635" cy="145" r="95" fill="#0284c7" fill-opacity="0.18" stroke="#38bdf8" stroke-width="2" stroke-dasharray="14 6"/>
        <circle cx="635" cy="145" r="72" fill="#0c4a6e" fill-opacity="0.35" stroke="#7dd3fc" stroke-width="2.5"/>
        <polygon points="565,98 705,98 635,212" fill="#e0f2fe" stroke="#38bdf8" stroke-width="4.5"/>
        <polygon points="590,112 680,112 635,188" fill="#ffffff"/>
        <text x="808" y="42" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#fde047">MARK LXXXV // ARC OUTPUT 100%</text>
      `;
    case 'marvel-spiderman-swing':
      return `
        <defs>
          <linearGradient id="spideySky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b1126"/>
            <stop offset="65%" stop-color="#1e3a8a"/>
            <stop offset="100%" stop-color="#991b1b"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#spideySky)"/>
        <rect x="470" y="125" width="46" height="235" fill="#090d1a"/>
        <rect x="524" y="85" width="58" height="275" fill="#090d1a"/>
        <rect x="650" y="105" width="54" height="255" fill="#090d1a"/>
        <rect x="712" y="138" width="60" height="222" fill="#090d1a"/>
        ${Array.from({ length: 8 }, (_, i) => {
          const ang = (i / 7) * (Math.PI * 0.65) + Math.PI * 0.55;
          const x2 = 840 + Math.cos(ang) * 460;
          const y2 = 0 + Math.sin(ang) * 460;
          return `<line x1="840" y1="0" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f8fafc" stroke-opacity="0.45" stroke-width="1.8"/>`;
        }).join('')}
        <circle cx="840" cy="0" r="145" fill="none" stroke="#f8fafc" stroke-opacity="0.32" stroke-width="1.8"/>
        <circle cx="840" cy="0" r="235" fill="none" stroke="#f8fafc" stroke-opacity="0.28" stroke-width="1.8"/>
        <circle cx="840" cy="0" r="335" fill="none" stroke="#f8fafc" stroke-opacity="0.22" stroke-width="1.8"/>
        <circle cx="620" cy="145" r="46" fill="#dc2626" fill-opacity="0.92" stroke="#09090b" stroke-width="2.5"/>
        <ellipse cx="620" cy="150" rx="11" ry="18" fill="#09090b"/>
        <path d="M610 138 L585 112 M630 138 L655 112 M608 150 L580 155 M632 150 L660 155 M612 162 L588 188 M628 162 L652 188" stroke="#09090b" stroke-width="3.5" stroke-linecap="round"/>
      `;
    case 'marvel-ironman-thanos':
      return `
        <defs>
          <linearGradient id="titanSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2a0f08"/>
            <stop offset="55%" stop-color="#7c2d12"/>
            <stop offset="100%" stop-color="#581c87"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#titanSky)"/>
        <circle cx="615" cy="95" r="76" fill="#ea580c" fill-opacity="0.35"/>
        <line x1="250" y1="150" x2="540" y2="150" stroke="#38bdf8" stroke-width="18" stroke-opacity="0.72"/>
        <line x1="250" y1="150" x2="540" y2="150" stroke="#ffffff" stroke-width="6"/>
        <line x1="540" y1="150" x2="840" y2="150" stroke="#a855f7" stroke-width="22" stroke-opacity="0.78"/>
        <line x1="540" y1="150" x2="840" y2="150" stroke="#f5d0fe" stroke-width="7"/>
        <circle cx="540" cy="150" r="44" fill="#ffffff" stroke="#fb923c" stroke-width="4.5"/>
      `;
    case 'marvel-cap-mjolnir':
      return `
        <defs>
          <linearGradient id="capBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#070d1c"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#capBg)"/>
        <circle cx="620" cy="150" r="98" fill="#dc2626" stroke="#f8fafc" stroke-width="2.5"/>
        <circle cx="620" cy="150" r="76" fill="#f8fafc"/>
        <circle cx="620" cy="150" r="54" fill="#dc2626"/>
        <circle cx="620" cy="150" r="34" fill="#1d4ed8"/>
        <polygon points="620,118 628,140 652,140 632,154 640,178 620,164 600,178 608,154 588,140 612,140" fill="#ffffff"/>
        <path d="M475 25 L435 120 L488 120 L425 220 L515 100 L465 100 Z" fill="#7dd3fc" opacity="0.92"/>
      `;
    case 'marvel-thor-wakanda':
      return `
        <defs>
          <linearGradient id="thorBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#050b18"/>
            <stop offset="100%" stop-color="#172554"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#thorBg)"/>
        <rect x="570" y="0" width="96" height="360" fill="#0ea5e9" fill-opacity="0.3"/>
        <rect x="594" y="0" width="48" height="360" fill="#bae6fd" fill-opacity="0.55"/>
        <rect x="612" y="0" width="12" height="360" fill="#ffffff" fill-opacity="0.88"/>
        <path d="M440 60 L540 135 L500 155 L615 215" fill="none" stroke="#38bdf8" stroke-width="5"/>
        <path d="M775 75 L675 145 L710 170 L620 225" fill="none" stroke="#a78bfa" stroke-width="4"/>
        <ellipse cx="618" cy="245" rx="135" ry="26" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>
      `;
    case 'marvel-strange-mirror':
      return `
        <defs>
          <radialGradient id="eldritchGlow" cx="73%" cy="42%" r="44%">
            <stop offset="0%" stop-color="#fb923c" stop-opacity="0.36"/>
            <stop offset="60%" stop-color="#7c2d12" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#140b18" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#140b18"/>
        <rect width="840" height="360" fill="url(#eldritchGlow)"/>
        <circle cx="620" cy="148" r="105" fill="none" stroke="#fb923c" stroke-width="4"/>
        <circle cx="620" cy="148" r="88" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="10 6"/>
        <rect x="556" y="84" width="128" height="128" fill="none" stroke="#fb923c" stroke-width="2.5"/>
        <rect x="556" y="84" width="128" height="128" fill="none" stroke="#fde047" stroke-width="2.5" transform="rotate(45 620 148)"/>
        <circle cx="620" cy="148" r="46" fill="#f97316" fill-opacity="0.22" stroke="#fed7aa" stroke-width="2"/>
      `;
    case 'marvel-hulk-hulkbuster':
      return `
        <defs>
          <linearGradient id="gammaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#071209"/>
            <stop offset="100%" stop-color="#143318"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#gammaBg)"/>
        <path d="M350 240 L470 165 L580 195 L720 120 M470 165 L520 85" fill="none" stroke="#4ade80" stroke-width="5.5"/>
        <circle cx="620" cy="150" r="84" fill="none" stroke="#ef4444" stroke-width="7.5" stroke-opacity="0.78"/>
        <circle cx="620" cy="150" r="54" fill="#facc15" fill-opacity="0.22" stroke="#4ade80" stroke-width="3.5"/>
      `;
    case 'marvel-blackpanther-wakanda':
      return `
        <defs>
          <radialGradient id="vibraniumGlow" cx="73%" cy="42%" r="44%">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#080612" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#080612"/>
        <rect width="840" height="360" fill="url(#vibraniumGlow)"/>
        <circle cx="620" cy="145" r="115" fill="none" stroke="#a855f7" stroke-width="3" stroke-opacity="0.45"/>
        <circle cx="620" cy="145" r="82" fill="none" stroke="#e879f9" stroke-width="3.5" stroke-opacity="0.7"/>
        ${[-38, -20, 0, 20, 38]
          .map(
            (dx, idx) =>
              `<polygon points="${620 + dx - 6},86 ${620 + dx + 6},86 ${620 + dx},${150 + (2 - Math.abs(idx - 2)) * 12}" fill="#e9d5ff" stroke="#a855f7" stroke-width="1.8"/>`
          )
          .join('')}
      `;
    case 'marvel-scarlet-witch':
      return `
        <defs>
          <radialGradient id="chaosHexGlow" cx="73%" cy="42%" r="46%">
            <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#14050a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#14050a"/>
        <rect width="840" height="360" fill="url(#chaosHexGlow)"/>
        <polygon points="620,45 710,98 710,198 620,250 530,198 530,98" fill="#be123c" fill-opacity="0.22" stroke="#f43f5e" stroke-width="3.5"/>
        <polygon points="560,185 572,112 595,148 620,92 645,148 668,112 680,185 620,162" fill="#f43f5e" stroke="#fda4af" stroke-width="2"/>
      `;
    case 'marvel-venom-carnage':
      return `
        <defs>
          <linearGradient id="symbioteBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#070709"/>
            <stop offset="100%" stop-color="#2b090c"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#symbioteBg)"/>
        <path d="M400 260 Q510 120 620 220 Q720 110 830 230" fill="none" stroke="#dc2626" stroke-width="10"/>
        <path d="M440 160 Q515 95 570 155 Q505 170 440 160 Z" fill="#ffffff"/>
        <path d="M770 155 Q700 95 645 155 Q710 170 770 155 Z" fill="#fca5a5" stroke="#ef4444" stroke-width="2.5"/>
      `;
    case 'marvel-deadpool-wolverine':
      return `
        <defs>
          <linearGradient id="dpWolvBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7f1d1d"/>
            <stop offset="52%" stop-color="#b91c1c"/>
            <stop offset="100%" stop-color="#dc2626"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#dpWolvBg)"/>
        <polygon points="480,0 840,0 840,360 360,360" fill="#eab308"/>
        <line x1="510" y1="45" x2="730" y2="235" stroke="#09090b" stroke-width="9" stroke-linecap="round"/>
        <line x1="730" y1="45" x2="510" y2="235" stroke="#09090b" stroke-width="9" stroke-linecap="round"/>
        <line x1="555" y1="40" x2="645" y2="245" stroke="#e2e8f0" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="585" y1="35" x2="675" y2="240" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="615" y1="40" x2="705" y2="245" stroke="#e2e8f0" stroke-width="6.5" stroke-linecap="round"/>
      `;
    case 'marvel-thanos-snap': {
      const stones = [
        ['#38bdf8', 480, 145],
        ['#ef4444', 535, 118],
        ['#a855f7', 595, 106],
        ['#f97316', 655, 118],
        ['#22c55e', 710, 145],
        ['#facc15', 595, 178],
      ] as const;
      return `
        <defs>
          <radialGradient id="infinityNebula" cx="70%" cy="42%" r="48%">
            <stop offset="0%" stop-color="#6d28d9" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#0a0714" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#0a0714"/>
        <rect width="840" height="360" fill="url(#infinityNebula)"/>
        <path d="M460 155 Q595 85 730 155" fill="none" stroke="#eab308" stroke-width="2.5" stroke-dasharray="6 4"/>
        ${stones
          .map(
            ([col, x, y]) =>
              `<circle cx="${x}" cy="${y}" r="24" fill="${col}" fill-opacity="0.28"/>
               <ellipse cx="${x}" cy="${y}" rx="12" ry="16" fill="${col}" stroke="#ffffff" stroke-width="1.8"/>`
          )
          .join('')}
      `;
    }
    case 'marvel-avengers-portals':
      return `
        <defs>
          <linearGradient id="portalsBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d0c14"/>
            <stop offset="100%" stop-color="#291720"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#portalsBg)"/>
        ${[435, 595, 745]
          .map(
            (px, idx) =>
              `<ellipse cx="${px}" cy="${145 + (idx === 1 ? -15 : 10)}" rx="58" ry="86" fill="#7c2d12" fill-opacity="0.24" stroke="#fb923c" stroke-width="4.5"/>
               <ellipse cx="${px}" cy="${145 + (idx === 1 ? -15 : 10)}" rx="50" ry="78" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="10 6"/>`
          )
          .join('')}
      `;
    case 'marvel-miles-leap':
      return `
        <defs>
          <linearGradient id="milesBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#070712"/>
            <stop offset="100%" stop-color="#270a24"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#milesBg)"/>
        <circle cx="620" cy="145" r="92" fill="#f43f5e" fill-opacity="0.34"/>
        <circle cx="634" cy="145" r="92" fill="none" stroke="#22d3ee" stroke-width="3.5" stroke-dasharray="16 8"/>
        <ellipse cx="620" cy="145" rx="18" ry="28" fill="#070712" stroke="#f43f5e" stroke-width="3.5"/>
        <path d="M604 134 L568 104 M636 134 L672 104 M602 150 L562 156 M638 150 L678 156 M606 164 L574 198 M634 164 L666 198" stroke="#22d3ee" stroke-width="3.5" stroke-linecap="round"/>
      `;
    case 'marvel-loki-multiverse':
      return `
        <defs>
          <radialGradient id="lokiGlow" cx="73%" cy="46%" r="48%">
            <stop offset="0%" stop-color="#22c55e" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#04120b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#04120b"/>
        <rect width="840" height="360" fill="url(#lokiGlow)"/>
        <path d="M620 265 V125 M620 185 Q540 120 465 40 M620 185 Q700 120 775 40 M620 155 Q575 80 555 15 M620 155 Q665 80 685 15" fill="none" stroke="#22c55e" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M620 265 V125 M620 185 Q540 120 465 40 M620 185 Q700 120 775 40" fill="none" stroke="#facc15" stroke-width="2"/>
      `;
    case 'marvel-wolverine-xmen':
      return `
        <defs>
          <linearGradient id="xmenBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#091021"/>
            <stop offset="100%" stop-color="#172554"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#xmenBg)"/>
        <circle cx="615" cy="148" r="88" fill="#1d4ed8" fill-opacity="0.35" stroke="#facc15" stroke-width="5.5"/>
        <line x1="555" y1="88" x2="675" y2="208" stroke="#facc15" stroke-width="13"/>
        <line x1="675" y1="88" x2="555" y2="208" stroke="#facc15" stroke-width="13"/>
        <line x1="535" y1="55" x2="655" y2="235" stroke="#ffffff" stroke-width="4.5"/>
        <line x1="565" y1="45" x2="685" y2="225" stroke="#bae6fd" stroke-width="4.5"/>
        <line x1="595" y1="55" x2="715" y2="235" stroke="#ffffff" stroke-width="4.5"/>
      `;
  }
  return `<rect width="840" height="360" fill="${c.bg1}"/>`;
}

export function renderMarvelHeroSvg(
  input: VisualHeroInput,
  spec: VisualThemeCatalogItem
): string {
  return wrapSceneHeroSvg({
    input,
    spec,
    sceneArtwork: renderMarvelSceneArtwork(spec.id as MarvelThemeId, spec),
    badgeText: `${spec.name} · ${spec.tag}`,
    frameStyle: 'tactical',
  });
}
