import type { WeatherCondition } from '../pixel-studio.assets';

export type ThemeFamilyId =
  | 'anime-studio'
  | 'anime-fights'
  | 'cartoon-studio'
  | 'marvel-studio'
  | 'pixel-arcade'
  | 'gradient-glass'
  | 'spatial-3d'
  | 'cosmos-nature'
  | 'terminal-matrix'
  | 'circuit-wave'
  | 'bento-editorial';

export const THEME_FAMILIES: Array<{
  id: ThemeFamilyId;
  label: string;
  description: string;
}> = [
  {
    id: 'anime-studio',
    label: 'Anime Studio',
    description: 'Theatrical anime key visuals, sakura shrines, Akiba alleys, mecha hangars & manga panels.',
  },
  {
    id: 'anime-fights',
    label: 'Anime Fights & Viral',
    description: 'Iconic domain clashes, Final Valley showdowns, Gear 5 Liberation, Ultra Instinct & viral battle scenes.',
  },
  {
    id: 'cartoon-studio',
    label: 'Cartoons & Classics',
    description: 'Oggy & Cockroaches, Tom & Jerry, Ben 10, SpongeBob, Scooby-Doo, Powerpuff, Pokémon, Doraemon & more.',
  },
  {
    id: 'marvel-studio',
    label: 'Marvel Heroes & Fights',
    description: 'Iron Man vs Thanos, Spider-Man, Cap Mjolnir, Thor Bifrost, Doctor Strange, Hulk, Venom vs Carnage & Portals.',
  },
  {
    id: 'pixel-arcade',
    label: 'Pixel & Arcade',
    description: 'Animated pixel rooms, retro desks, skylights, and arcade scenes.',
  },
  {
    id: 'gradient-glass',
    label: 'Gradient & Glass',
    description: 'Luminous multi-stop hero banners, language chips, and KPI strips.',
  },
  {
    id: 'spatial-3d',
    label: '3D & Spatial',
    description: 'Isometric contribution skylines, extruded wordmarks, and blueprints.',
  },
  {
    id: 'cosmos-nature',
    label: 'Cosmos & Nature',
    description: 'Repository constellations, nebulae, eclipses, and organic gradients.',
  },
  {
    id: 'terminal-matrix',
    label: 'Terminal & Matrix',
    description: 'Phosphor CRT monitors, commit matrices, and classic Unix shells.',
  },
  {
    id: 'circuit-wave',
    label: 'Circuit & Wave',
    description: 'PCB trace schematics, oscilloscope waves, and orbital radar HUDs.',
  },
  {
    id: 'bento-editorial',
    label: 'Bento & Editorial',
    description: 'Modular bento cards, Swiss typographic posters, and dark dossiers.',
  },
];

export type HeroEngineId =
  | 'anime-scene'
  | 'anime-battle'
  | 'cartoon-scene'
  | 'marvel-scene'
  | 'pixel-room'
  | 'showcase-gradient'
  | 'wow-ascii'
  | 'contribution-city'
  | 'repo-galaxy'
  | 'commit-matrix'
  | 'bento-dark'
  | 'retro-crt'
  | 'circuit-pcb'
  | 'wave-mesh'
  | 'orbital-hud'
  | 'editorial-poster';

export interface ThemeCardPaletteSpec {
  cardBg: string;
  cardBorder: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  heatmapLevels: [string, string, string, string, string];
}

export interface HeroVisualColors {
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  secondaryAccent: string;
  grid: string;
  textPrimary: string;
  textSecondary: string;
}

export interface ThemeEnvironmentSpec {
  worldLabel: string;
  heroSubtitle: string;
  aboutLabel: string;
  stackLabel: string;
  projectsLabel: string;
  activityLabel: string;
  focusLabel: string;
  footerSignoff: string;
  uiMode: 'light' | 'dark';
  uiBg: string;
  uiSurface: string;
  uiSurfaceAlt: string;
  uiInk: string;
  uiMuted: string;
  uiBorder: string;
  uiAccent: string;
  uiAccentHover: string;
  uiAccentFg: string;
  uiShadow: string;
  uiDot: string;
  uiLink: string;
  previewImage?: string;
}

export interface VisualThemeCatalogItem<TId extends string = string> {
  id: TId;
  name: string;
  family: ThemeFamilyId;
  category: 'visual';
  accent: string;
  tag: string;
  description: string;
  engine: HeroEngineId;
  palette: ThemeCardPaletteSpec;
  heroColors: HeroVisualColors;
  tagline: string;
  environment: ThemeEnvironmentSpec;
}

export interface VisualHeroInput<TId extends string = string> {
  theme: TId;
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
  artworkDataUri?: string | null;
  weather?: WeatherCondition;
}

export interface SeedInput<TId extends string = string> {
  id: TId;
  name: string;
  family: ThemeFamilyId;
  tag: string;
  description: string;
  engine: HeroEngineId;
  accent: string;
  secondary?: string;
  bg1: string;
  bg2: string;
  bg3: string;
  cardBg?: string;
  cardBorder?: string;
  textPrimary?: string;
  textSecondary?: string;
  textMuted?: string;
  heatmap?: [string, string, string, string, string];
  env?: Partial<ThemeEnvironmentSpec>;
}

const DARK_FIRST_FAMILIES = new Set<ThemeFamilyId>([
  'anime-studio',
  'anime-fights',
  'marvel-studio',
]);

export function buildThemeItem<TId extends string>(
  seed: SeedInput<TId>
): VisualThemeCatalogItem<TId> {
  const cardBg = seed.cardBg || seed.bg1;
  const cardBorder = seed.cardBorder || seed.bg3;
  const textPrimary = seed.textPrimary || '#f8fafc';
  const textSecondary = seed.textSecondary || '#94a3b8';
  const textMuted = seed.textMuted || '#64748b';
  const secondaryAccent = seed.secondary || seed.accent;
  const heatmap: [string, string, string, string, string] = seed.heatmap || [
    '#121923',
    seed.bg3,
    seed.bg2,
    secondaryAccent,
    seed.accent,
  ];

  const isDarkUniverse = DARK_FIRST_FAMILIES.has(seed.family);
  const uiMode: 'light' | 'dark' = seed.env?.uiMode || (isDarkUniverse ? 'dark' : 'light');
  const defaultLightBg = '#fbf8f5';
  const defaultLightSurface = '#ffffff';
  const defaultLightSurfaceAlt = '#f4f1ed';
  const defaultLightInk = '#181526';
  const defaultLightMuted = '#524c69';
  const defaultLightBorder = '#181526';

  const environment: ThemeEnvironmentSpec = {
    worldLabel: seed.env?.worldLabel || `${seed.name} · ${seed.tag}`,
    heroSubtitle: seed.env?.heroSubtitle || seed.description,
    aboutLabel: seed.env?.aboutLabel || 'ABOUT',
    stackLabel: seed.env?.stackLabel || 'TECH STACK',
    projectsLabel: seed.env?.projectsLabel || 'PROJECTS',
    activityLabel: seed.env?.activityLabel || 'ACTIVITY',
    focusLabel: seed.env?.focusLabel || 'FOCUS',
    footerSignoff: seed.env?.footerSignoff || `${seed.name} · generated with GitFolio Studio`,
    uiMode,
    uiBg: seed.env?.uiBg || (uiMode === 'dark' ? seed.bg1 : defaultLightBg),
    uiSurface: seed.env?.uiSurface || (uiMode === 'dark' ? cardBg : defaultLightSurface),
    uiSurfaceAlt: seed.env?.uiSurfaceAlt || (uiMode === 'dark' ? seed.bg2 : defaultLightSurfaceAlt),
    uiInk: seed.env?.uiInk || (uiMode === 'dark' ? textPrimary : defaultLightInk),
    uiMuted: seed.env?.uiMuted || (uiMode === 'dark' ? textSecondary : defaultLightMuted),
    uiBorder: seed.env?.uiBorder || (uiMode === 'dark' ? cardBorder : defaultLightBorder),
    uiAccent: seed.env?.uiAccent || (uiMode === 'dark' ? seed.accent : '#e11d48'),
    uiAccentHover: seed.env?.uiAccentHover || (uiMode === 'dark' ? secondaryAccent : '#be123c'),
    uiAccentFg: seed.env?.uiAccentFg || (uiMode === 'dark' ? '#09090b' : '#ffffff'),
    uiShadow: seed.env?.uiShadow || (uiMode === 'dark' ? seed.accent : '#181526'),
    uiDot:
      seed.env?.uiDot ||
      (uiMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(24, 21, 38, 0.065)'),
    uiLink: seed.env?.uiLink || seed.accent,
    previewImage: seed.env?.previewImage,
  };

  return {
    id: seed.id,
    name: seed.name,
    family: seed.family,
    category: 'visual',
    accent: seed.accent,
    tag: seed.tag,
    description: seed.description,
    engine: seed.engine,
    tagline: seed.name,
    palette: {
      cardBg,
      cardBorder,
      accent: seed.accent,
      textPrimary,
      textSecondary,
      textMuted,
      heatmapLevels: heatmap,
    },
    heroColors: {
      bg1: seed.bg1,
      bg2: seed.bg2,
      bg3: seed.bg3,
      accent: seed.accent,
      secondaryAccent,
      grid: cardBorder,
      textPrimary,
      textSecondary,
    },
    environment,
  };
}
