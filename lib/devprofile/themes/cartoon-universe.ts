import { buildThemeItem, VisualHeroInput, VisualThemeCatalogItem } from './types';
import { wrapSceneHeroSvg } from './hero-frame';

export const CARTOON_THEME_IDS = [
  'cartoon-oggy-house',
  'cartoon-tom-jerry',
  'cartoon-ben10-omnitrix',
  'cartoon-spongebob-reef',
  'cartoon-scooby-mystery',
  'cartoon-powerpuff-sky',
  'cartoon-dexter-lab',
  'cartoon-courage-farm',
  'cartoon-johnny-bravo',
  'cartoon-looney-stage',
  'cartoon-pokemon-stadium',
  'cartoon-avatar-elements',
  'cartoon-doraemon-pocket',
  'cartoon-shinchan-kasukabe',
  'cartoon-phineas-ferb',
  'cartoon-adventure-ooo',
] as const;

export type CartoonThemeId = (typeof CARTOON_THEME_IDS)[number];

export const CARTOON_THEMES: Array<VisualThemeCatalogItem<CartoonThemeId>> = [
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-oggy-house',
    name: 'Oggy & Cockroaches House',
    family: 'cartoon-studio',
    tag: 'Slapstick',
    description: 'Signature turquoise Oggy house, scarlet couch pop art, flying comic stars & cockroach chaos.',
    engine: 'cartoon-scene',
    accent: '#38bdf8',
    secondary: '#f43f5e',
    bg1: '#0a1f33',
    bg2: '#0f3454',
    bg3: '#1d4ed8',
    cardBg: '#0c233a',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: 'Oggy Manor · Blue Cat Chaos',
      heroSubtitle: 'Suburban Slapstick · Joey, Marky & Dee Dee Chase',
      aboutLabel: 'CARTOON FILE',
      stackLabel: 'GAG TOOLKIT',
      projectsLabel: 'HOUSE EPISODES',
      activityLabel: 'CHASE LOGS',
      focusLabel: 'FRIDGE GUARD',
      footerSignoff: 'Oggy Manor · Meow & Zany Slapstick',
      uiMode: 'light',
      uiBg: '#eef8ff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#dff1ff',
      uiInk: '#0f172a',
      uiMuted: '#334155',
      uiBorder: '#cbd5e1',
      uiAccent: '#0284c7',
      uiAccentHover: '#0369a1',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(15, 23, 42, 0.14)',
      uiLink: '#0284c7',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-tom-jerry',
    name: 'Tom & Jerry Kitchen Chase',
    family: 'cartoon-studio',
    tag: 'Classic Gag',
    description: 'Warm parlor wainscot, arched wooden mouse hole with golden Swiss cheese & ACME anvil gag.',
    engine: 'cartoon-scene',
    accent: '#f59e0b',
    secondary: '#60a5fa',
    bg1: '#1a1410',
    bg2: '#332216',
    bg3: '#6b3e1f',
    cardBg: '#1f1610',
    cardBorder: '#d97706',
    env: {
      worldLabel: 'Kitchen Baseboard · Cat & Mouse Chase',
      heroSubtitle: 'Swiss Cheese Heist & Parlor Slapstick Blueprint',
      aboutLabel: 'CHARACTER CARD',
      stackLabel: 'CHASE PROPS',
      projectsLabel: 'SHORT REELS',
      activityLabel: 'TRAP SCOREBOARD',
      focusLabel: 'CHEESE GUARD',
      footerSignoff: 'Classic Parlor Chase · MGM Gag Style',
      uiMode: 'light',
      uiBg: '#fffbeb',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#fef3c7',
      uiInk: '#1c1917',
      uiMuted: '#57534e',
      uiBorder: '#e7e5e4',
      uiAccent: '#d97706',
      uiAccentHover: '#b45309',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(28, 25, 23, 0.14)',
      uiLink: '#b45309',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-ben10-omnitrix',
    name: 'Ben 10 — Omnitrix Core',
    family: 'cartoon-studio',
    tag: 'Alien Force',
    description: 'Glowing emerald Omnitrix hourglass dial centerpiece with Bellwood alien tech matrix.',
    engine: 'cartoon-scene',
    accent: '#22c55e',
    secondary: '#a3e635',
    bg1: '#051208',
    bg2: '#0c2912',
    bg3: '#15803d',
    cardBg: '#07170b',
    cardBorder: '#22c55e',
    env: {
      worldLabel: 'Omnitrix Dial · 10 Alien Forms',
      heroSubtitle: 'It Started When an Alien Device Did What It Did',
      aboutLabel: 'PLUMBER BADGE',
      stackLabel: 'ALIEN PLAYLIST',
      projectsLabel: 'HERO TRANSFORMATIONS',
      activityLabel: 'OMNITRIX LOG',
      focusLabel: 'HERO TIME',
      footerSignoff: 'It Is Hero Time · Omnitrix Synced',
      uiMode: 'dark',
      uiBg: '#051108',
      uiSurface: '#0b1e10',
      uiSurfaceAlt: '#112c18',
      uiInk: '#f0fdf4',
      uiMuted: '#86efac',
      uiBorder: '#1e3a26',
      uiAccent: '#22c55e',
      uiAccentHover: '#16a34a',
      uiAccentFg: '#051108',
      uiShadow: 'rgba(0, 0, 0, 0.4)',
      uiLink: '#4ade80',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-spongebob-reef',
    name: 'SpongeBob — Bikini Bottom',
    family: 'cartoon-studio',
    tag: 'Nautical',
    description: 'Sunny undersea sky-flowers, golden pineapple dome & floating Krabby bubbles.',
    engine: 'cartoon-scene',
    accent: '#facc15',
    secondary: '#22d3ee',
    bg1: '#062c3b',
    bg2: '#0e4c63',
    bg3: '#0284c7',
    cardBg: '#083344',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: 'Bikini Bottom · 124 Conch Street',
      heroSubtitle: 'Pineapple House Reef & Bubble Blower Workshop',
      aboutLabel: 'KRUSTY CREW FILE',
      stackLabel: 'REEF TOOLS',
      projectsLabel: 'SECRET FORMULAS',
      activityLabel: 'BUBBLE COUNT',
      focusLabel: 'JELLYFISHING',
      footerSignoff: 'I Am Ready · Bikini Bottom',
      uiMode: 'light',
      uiBg: '#ecfeff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#cffafe',
      uiInk: '#083344',
      uiMuted: '#0e7490',
      uiBorder: '#bae6fd',
      uiAccent: '#0284c7',
      uiAccentHover: '#0369a1',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(8, 51, 68, 0.14)',
      uiLink: '#0284c7',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-scooby-mystery',
    name: 'Scooby-Doo Mystery Van',
    family: 'cartoon-studio',
    tag: 'Mystery Inc',
    description: 'Psychedelic teal-and-lime Mystery Machine stripes, gold SD diamond tag & spooky hill.',
    engine: 'cartoon-scene',
    accent: '#a3e635',
    secondary: '#2dd4bf',
    bg1: '#101426',
    bg2: '#1a2742',
    bg3: '#0f766e',
    cardBg: '#12192e',
    cardBorder: '#2dd4bf',
    env: {
      worldLabel: 'Coolsville · Mystery Incorporated',
      heroSubtitle: 'Psychedelic Clue Tracker & Haunted Mansion Logs',
      aboutLabel: 'DETECTIVE FILE',
      stackLabel: 'CLUE KIT',
      projectsLabel: 'SOLVED MYSTERIES',
      activityLabel: 'SCOOBY SNACKS',
      focusLabel: 'CASE FILES',
      footerSignoff: 'Jinkies · Case Closed',
      uiMode: 'dark',
      uiBg: '#0d1121',
      uiSurface: '#151c33',
      uiSurfaceAlt: '#1c2645',
      uiInk: '#f0fdfa',
      uiMuted: '#99f6e4',
      uiBorder: '#1e3345',
      uiAccent: '#a3e635',
      uiAccentHover: '#84cc16',
      uiAccentFg: '#09100b',
      uiShadow: 'rgba(0, 0, 0, 0.4)',
      uiLink: '#2dd4bf',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-powerpuff-sky',
    name: 'Powerpuff Girls — Townsville',
    family: 'cartoon-studio',
    tag: 'Chemical X',
    description: 'Sugar, spice, and tri-color Blossom-Bubbles-Buttercup kinetic speed trails over Townsville.',
    engine: 'cartoon-scene',
    accent: '#fb7185',
    secondary: '#38bdf8',
    bg1: '#1e1026',
    bg2: '#381642',
    bg3: '#831843',
    cardBg: '#24122d',
    cardBorder: '#f472b6',
    env: {
      worldLabel: 'City of Townsville · Chemical X',
      heroSubtitle: 'Blossom Red, Bubbles Cyan & Buttercup Green Trails',
      aboutLabel: 'HERO REPORT',
      stackLabel: 'CHEMICAL X STACK',
      projectsLabel: 'SAVING THE DAY',
      activityLabel: 'PATROL STREAKS',
      focusLabel: 'BEFORE BEDTIME',
      footerSignoff: 'The Day Is Saved Thanks to You',
      uiMode: 'light',
      uiBg: '#fff1f5',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#ffe4ec',
      uiInk: '#1f1024',
      uiMuted: '#6b2152',
      uiBorder: '#fbcfe8',
      uiAccent: '#e11d48',
      uiAccentHover: '#be123c',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(31, 16, 36, 0.14)',
      uiLink: '#db2777',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-dexter-lab',
    name: "Dexter's Secret Laboratory",
    family: 'cartoon-studio',
    tag: 'Science Lab',
    description: 'Retro steel lab doors, bubbling purple-green beakers, atomic DNA helix & hazard chevrons.',
    engine: 'cartoon-scene',
    accent: '#34d399',
    secondary: '#a855f7',
    bg1: '#111622',
    bg2: '#1d273b',
    bg3: '#4c1d95',
    cardBg: '#141b2b',
    cardBorder: '#6366f1',
    env: {
      worldLabel: 'Secret Sub-Level · Genius Lab',
      heroSubtitle: 'Atomic Beakers, Supercomputers & Keep-Out Hazard Tape',
      aboutLabel: 'SCIENTIST ID',
      stackLabel: 'LAB INSTRUMENTS',
      projectsLabel: 'INVENTIONS',
      activityLabel: 'EXPERIMENTS',
      focusLabel: 'OMELETTE DU CODE',
      footerSignoff: 'Dee Dee Do Not Push That Button',
      uiMode: 'dark',
      uiBg: '#0e131e',
      uiSurface: '#151c2d',
      uiSurfaceAlt: '#1e273d',
      uiInk: '#f8fafc',
      uiMuted: '#cbd5e1',
      uiBorder: '#2b3654',
      uiAccent: '#34d399',
      uiAccentHover: '#10b981',
      uiAccentFg: '#05140e',
      uiShadow: 'rgba(0, 0, 0, 0.4)',
      uiLink: '#818cf8',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-courage-farm',
    name: 'Courage — Nowhere Farmhouse',
    family: 'cartoon-studio',
    tag: 'Spooky Toon',
    description: 'Twilight magenta Nowhere desert, crooked creaking windmill & cozy glowing farmhouse.',
    engine: 'cartoon-scene',
    accent: '#f472b6',
    secondary: '#fde047',
    bg1: '#1a0c24',
    bg2: '#35144a',
    bg3: '#6b21a8',
    cardBg: '#210e2e',
    cardBorder: '#c084fc',
    env: {
      worldLabel: 'Middle of Nowhere · Spooky Farm',
      heroSubtitle: 'Creepy Moon Windmill & Courage Computer Terminal',
      aboutLabel: 'NOWHERE DOSSIER',
      stackLabel: 'COMPUTER ANSWERS',
      projectsLabel: 'BRAVE MISSIONS',
      activityLabel: 'NIGHT WATCH',
      focusLabel: 'PROTECT FARM',
      footerSignoff: 'The Things I Do for Clean Code',
      uiMode: 'dark',
      uiBg: '#160920',
      uiSurface: '#220e30',
      uiSurfaceAlt: '#311545',
      uiInk: '#fdf4ff',
      uiMuted: '#e9d5ff',
      uiBorder: '#4c1d6e',
      uiAccent: '#f472b6',
      uiAccentHover: '#ec4899',
      uiAccentFg: '#160920',
      uiShadow: 'rgba(0, 0, 0, 0.42)',
      uiLink: '#fde047',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-johnny-bravo',
    name: 'Johnny Bravo Pop-Art',
    family: 'cartoon-studio',
    tag: 'Retro Pop',
    description: 'High-voltage pop-art mustard sunburst, sleek jet-black shades & 90s Cartoon Network energy.',
    engine: 'cartoon-scene',
    accent: '#facc15',
    secondary: '#ef4444',
    bg1: '#1c1406',
    bg2: '#422c09',
    bg3: '#b45309',
    cardBg: '#211708',
    cardBorder: '#eab308',
    env: {
      worldLabel: 'Aron City · Pop-Art Retro Studio',
      heroSubtitle: 'Whoa Mama! Bold Halftone Starburst & Black Shades',
      aboutLabel: 'COOL PROFILE',
      stackLabel: 'FLEX STACK',
      projectsLabel: 'SHOWSTOPPERS',
      activityLabel: 'DINER LOGS',
      focusLabel: 'STYLE FIRST',
      footerSignoff: 'Do the Monkey With Clean Code',
      uiMode: 'light',
      uiBg: '#fefce8',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#fef08a',
      uiInk: '#18181b',
      uiMuted: '#52525b',
      uiBorder: '#fde047',
      uiAccent: '#eab308',
      uiAccentHover: '#ca8a04',
      uiAccentFg: '#18181b',
      uiShadow: 'rgba(24, 24, 27, 0.14)',
      uiLink: '#b45309',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-looney-stage',
    name: 'Looney Classics Target Rings',
    family: 'cartoon-studio',
    tag: 'ACME Stage',
    description: 'Iconic concentric scarlet-gold bullseye stage rings & vintage ACME anvil humor.',
    engine: 'cartoon-scene',
    accent: '#f97316',
    secondary: '#fde047',
    bg1: '#210707',
    bg2: '#5c1212',
    bg3: '#b91c1c',
    cardBg: '#2b0909',
    cardBorder: '#ef4444',
    env: {
      worldLabel: 'ACME Stage · Classic Target Rings',
      heroSubtitle: 'Concentric Crimson Rings & ACME Engineering Humor',
      aboutLabel: 'STAGE BIO',
      stackLabel: 'ACME CATALOG',
      projectsLabel: 'FEATURED SHORTS',
      activityLabel: 'ENCORE RUNS',
      focusLabel: 'CURTAIN CALL',
      footerSignoff: "That's All Folks! · Open Source",
      uiMode: 'light',
      uiBg: '#fff5f5',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#ffe4e6',
      uiInk: '#18181b',
      uiMuted: '#57534e',
      uiBorder: '#fecaca',
      uiAccent: '#dc2626',
      uiAccentHover: '#b91c1c',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(24, 24, 27, 0.14)',
      uiLink: '#dc2626',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-pokemon-stadium',
    name: 'Pokémon Indigo League Arena',
    family: 'cartoon-studio',
    tag: 'Electric Gym',
    description: 'Split crimson-white arena horizon, thunderbolt arcs & Indigo League championship spotlights.',
    engine: 'cartoon-scene',
    accent: '#facc15',
    secondary: '#ef4444',
    bg1: '#0f172a',
    bg2: '#1e293b',
    bg3: '#991b1b',
    cardBg: '#131c31',
    cardBorder: '#ef4444',
    env: {
      worldLabel: 'Indigo Plateau · Poké Arena',
      heroSubtitle: 'Championship Stadium Horizon & Thunderbolt Stack',
      aboutLabel: 'TRAINER CARD',
      stackLabel: 'GYM BADGE STACK',
      projectsLabel: 'POKEDEX BUILDS',
      activityLabel: 'BATTLE RECORD',
      focusLabel: 'LEAGUE RUN',
      footerSignoff: 'Gotta Ship Em All · Indigo League',
      uiMode: 'light',
      uiBg: '#f8fafc',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#fee2e2',
      uiInk: '#0f172a',
      uiMuted: '#475569',
      uiBorder: '#cbd5e1',
      uiAccent: '#dc2626',
      uiAccentHover: '#b91c1c',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(15, 23, 42, 0.14)',
      uiLink: '#dc2626',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-avatar-elements',
    name: 'Avatar Aang — Four Elements',
    family: 'cartoon-studio',
    tag: 'Four Nations',
    description: 'Glowing cyan Airbender arrow spiral uniting Water, Earth, Fire & Air temple rings.',
    engine: 'cartoon-scene',
    accent: '#38bdf8',
    secondary: '#fb923c',
    bg1: '#091826',
    bg2: '#123047',
    bg3: '#1e4e6e',
    cardBg: '#0c2030',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: 'Southern Air Temple · Four Nations',
      heroSubtitle: 'Water, Earth, Fire & Air Harmonic Avatar State',
      aboutLabel: 'AVATAR SCROLL',
      stackLabel: 'ELEMENTAL MASTERY',
      projectsLabel: 'NATION MISSIONS',
      activityLabel: 'HARMONIC CYCLE',
      focusLabel: 'BALANCE',
      footerSignoff: 'Water · Earth · Fire · Air',
      uiMode: 'light',
      uiBg: '#f0f9ff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#e0f2fe',
      uiInk: '#0c1e2e',
      uiMuted: '#3b5c78',
      uiBorder: '#bae6fd',
      uiAccent: '#0284c7',
      uiAccentHover: '#0369a1',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(12, 30, 46, 0.14)',
      uiLink: '#0284c7',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-doraemon-pocket',
    name: 'Doraemon — Anywhere Door',
    family: 'cartoon-studio',
    tag: '22nd Century',
    description: 'Sky-blue 4D pocket curve, golden bell collar & pink Anywhere Door opening into stars.',
    engine: 'cartoon-scene',
    accent: '#38bdf8',
    secondary: '#f472b6',
    bg1: '#082038',
    bg2: '#0c3963',
    bg3: '#0284c7',
    cardBg: '#0a2947',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: '22nd Century · 4D Pocket Gadgets',
      heroSubtitle: 'Anywhere Door Portal & Future Tech Gadget Blueprint',
      aboutLabel: 'GADGET DOSSIER',
      stackLabel: '4D POCKET STACK',
      projectsLabel: 'FUTURE GADGETS',
      activityLabel: 'TIME LOGS',
      focusLabel: 'ANYWHERE DOOR',
      footerSignoff: 'Dokodemo Door · 22nd Century Craft',
      uiMode: 'light',
      uiBg: '#f0f9ff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#fce7f3',
      uiInk: '#0c233a',
      uiMuted: '#3b5c7a',
      uiBorder: '#bae6fd',
      uiAccent: '#0284c7',
      uiAccentHover: '#0369a1',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(12, 35, 58, 0.14)',
      uiLink: '#db2777',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-shinchan-kasukabe',
    name: 'Shinchan — Action Mask Sunset',
    family: 'cartoon-studio',
    tag: 'Kasukabe',
    description: 'Chocobi pink-green star hexagon grid, crimson superhero cape & Action Beam starburst.',
    engine: 'cartoon-scene',
    accent: '#f43f5e',
    secondary: '#4ade80',
    bg1: '#142419',
    bg2: '#1f3b28',
    bg3: '#be123c',
    cardBg: '#172b1d',
    cardBorder: '#4ade80',
    env: {
      worldLabel: 'Kasukabe Defense Force · Chocobi',
      heroSubtitle: 'Action Beam Starburst & Playful Chocobi Geometry',
      aboutLabel: 'DEFENSE BADGE',
      stackLabel: 'ACTION GADGETS',
      projectsLabel: 'KASUKABE BUILDS',
      activityLabel: 'CHOCOBI COUNT',
      focusLabel: 'ACTION MASK',
      footerSignoff: 'Action Bastard Beam · Kasukabe',
      uiMode: 'light',
      uiBg: '#f0fdf4',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#dcfce7',
      uiInk: '#14261a',
      uiMuted: '#3f624c',
      uiBorder: '#bbf7d0',
      uiAccent: '#e11d48',
      uiAccentHover: '#be123c',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(20, 38, 26, 0.14)',
      uiLink: '#e11d48',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-phineas-ferb',
    name: 'Phineas & Ferb Backyard Coaster',
    family: 'cartoon-studio',
    tag: '104 Days',
    description: 'Blue summer sky blueprint roller-coaster loop soaring right above Danville backyard fence.',
    engine: 'cartoon-scene',
    accent: '#fb923c',
    secondary: '#38bdf8',
    bg1: '#0a1f3d',
    bg2: '#153a6e',
    bg3: '#2563eb',
    cardBg: '#0e284d',
    cardBorder: '#38bdf8',
    env: {
      worldLabel: 'Danville Backyard · Summer Engineering',
      heroSubtitle: 'I Know What We Are Going to Build Today',
      aboutLabel: 'BLUEPRINT HEADER',
      stackLabel: 'BACKYARD TOOLS',
      projectsLabel: 'SUMMER INVENTIONS',
      activityLabel: 'DAY 1 TO 104',
      focusLabel: 'PERRY WATCH',
      footerSignoff: '104 Days of Clean Builds',
      uiMode: 'light',
      uiBg: '#eff6ff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#ffedd5',
      uiInk: '#0f172a',
      uiMuted: '#334155',
      uiBorder: '#bfdbfe',
      uiAccent: '#ea580c',
      uiAccentHover: '#c2410c',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(15, 23, 42, 0.14)',
      uiLink: '#2563eb',
    },
  }),
  buildThemeItem<CartoonThemeId>({
    id: 'cartoon-adventure-ooo',
    name: 'Adventure Time — Land of Ooo',
    family: 'cartoon-studio',
    tag: 'Treehouse',
    description: 'Emerald rolling Candy hills, icy spires & legendary Finn sword crest in the Land of Ooo.',
    engine: 'cartoon-scene',
    accent: '#22d3ee',
    secondary: '#4ade80',
    bg1: '#0a212e',
    bg2: '#123c4a',
    bg3: '#15803d',
    cardBg: '#0e2b38',
    cardBorder: '#22d3ee',
    env: {
      worldLabel: 'Land of Ooo · Treehouse Kingdom',
      heroSubtitle: 'Mathematical Adventures & Candy Kingdom Artifacts',
      aboutLabel: 'HERO QUEST',
      stackLabel: 'SWORD ARSENAL',
      projectsLabel: 'DUNGEON LOOT',
      activityLabel: 'ADVENTURE LOG',
      focusLabel: 'BMO CONSOLE',
      footerSignoff: 'Come Along With Clean Builds',
      uiMode: 'light',
      uiBg: '#ecfeff',
      uiSurface: '#ffffff',
      uiSurfaceAlt: '#dcfce7',
      uiInk: '#0f2933',
      uiMuted: '#335c69',
      uiBorder: '#a5f3fc',
      uiAccent: '#0891b2',
      uiAccentHover: '#0e7490',
      uiAccentFg: '#ffffff',
      uiShadow: 'rgba(15, 41, 51, 0.14)',
      uiLink: '#0891b2',
    },
  }),
];

function renderCartoonSceneArtwork(id: CartoonThemeId, spec: VisualThemeCatalogItem): string {
  const c = spec.heroColors;
  switch (id) {
    case 'cartoon-oggy-house':
      return `
        <defs>
          <linearGradient id="oggySky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0369a1"/>
            <stop offset="55%" stop-color="#0ea5e9"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
          <linearGradient id="oggyLawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#075985"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#oggySky)"/>
        <circle cx="715" cy="68" r="38" fill="#fef08a" fill-opacity="0.22"/>
        <path d="M90 105 Q120 75 155 95 Q195 70 225 102 Q255 102 250 125 H75 Z" fill="#ffffff" fill-opacity="0.16"/>
        <rect x="0" y="218" width="840" height="142" fill="url(#oggyLawn)"/>
        <!-- Oggy Villa Silhouette & Scarlet Couch Roof -->
        <rect x="498" y="138" width="276" height="156" rx="4" fill="#fff1f2" stroke="#1e293b" stroke-width="3"/>
        <polygon points="472,140 636,44 800,140" fill="#e11d48" stroke="#1e293b" stroke-width="3"/>
        <rect x="540" y="168" width="60" height="54" rx="8" fill="#38bdf8" stroke="#1e293b" stroke-width="2.5"/>
        <line x1="570" y1="168" x2="570" y2="222" stroke="#e0f2fe" stroke-width="2"/>
        <rect x="652" y="166" width="66" height="96" rx="33" fill="#be123c" stroke="#1e293b" stroke-width="2.5"/>
        <circle cx="702" cy="215" r="4" fill="#fde047"/>
        <!-- Comic Starburst & Playful Antenna Silhouettes -->
        <polygon points="402,94 426,56 442,88 478,72 456,110 490,126 450,136 458,174 424,146 388,166 402,126 368,108" fill="#fde047" stroke="#1e293b" stroke-width="2.5"/>
        <circle cx="428" cy="112" r="13" fill="#9333ea" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M422 99 Q412 78 400 74 M434 99 Q444 78 456 74" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
    case 'cartoon-tom-jerry':
      return `
        <defs>
          <linearGradient id="tjWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fffbeb"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
          <linearGradient id="tjFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#9a6b42"/>
            <stop offset="100%" stop-color="#5c3a1e"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#tjFloor)"/>
        <rect x="0" y="0" width="840" height="180" fill="url(#tjWall)"/>
        <path d="M180 0 V180 M360 0 V180 M540 0 V180 M720 0 V180" stroke="#f59e0b" stroke-opacity="0.18" stroke-width="1.5"/>
        <rect x="0" y="172" width="840" height="14" fill="#78350f"/>
        <line x1="0" y1="186" x2="840" y2="186" stroke="#451a03" stroke-width="3"/>
        <!-- Arched Mouse Hole & Golden Cheese -->
        <path d="M585 246 V164 A55 55 0 0 1 695 164 V246 Z" fill="#1c1917" stroke="#451a03" stroke-width="4"/>
        <path d="M598 244 V168 A42 42 0 0 1 682 168 V244 Z" fill="#09090b"/>
        <polygon points="505,236 570,198 570,240" fill="#facc15" stroke="#451a03" stroke-width="2.5"/>
        <circle cx="546" cy="222" r="4.5" fill="#d97706"/>
        <circle cx="559" cy="216" r="3" fill="#d97706"/>
        <!-- Vintage ACME Gag Weight -->
        <path d="M430 88 H522 L502 128 H450 Z" fill="#334155" stroke="#0f172a" stroke-width="3"/>
        <text x="476" y="112" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="900" fill="#fde047">ACME</text>
      `;
    case 'cartoon-ben10-omnitrix':
      return `
        <defs>
          <radialGradient id="omnitrixCoreGlow" cx="73%" cy="42%" r="42%">
            <stop offset="0%" stop-color="#4ade80" stop-opacity="0.45"/>
            <stop offset="60%" stop-color="#16a34a" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#051409" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="#051409"/>
        <rect width="840" height="360" fill="url(#omnitrixCoreGlow)"/>
        <path d="M0 90 H840 M0 270 H840 M420 0 V360 M720 0 V360" stroke="#166534" stroke-opacity="0.34" stroke-width="1.2"/>
        <!-- Omnitrix Core Dial -->
        <circle cx="620" cy="148" r="106" fill="#0b1215" stroke="#22c55e" stroke-width="4.5"/>
        <circle cx="620" cy="148" r="88" fill="#052e16" stroke="#86efac" stroke-width="1.5"/>
        <polygon points="550,78 690,78 634,148 690,218 550,218 606,148" fill="#22c55e" stroke="#f0fdf4" stroke-width="2.5"/>
        <circle cx="620" cy="148" r="98" fill="none" stroke="#4ade80" stroke-width="2" stroke-dasharray="14 8"/>
      `;
    case 'cartoon-spongebob-reef':
      return `
        <defs>
          <linearGradient id="bikiniOcean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="68%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#fde047"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#bikiniOcean)"/>
        <circle cx="420" cy="65" r="24" fill="none" stroke="#fde047" stroke-width="8" stroke-dasharray="6 10" opacity="0.65"/>
        <circle cx="745" cy="78" r="20" fill="none" stroke="#f472b6" stroke-width="7" stroke-dasharray="5 9" opacity="0.65"/>
        <!-- Pineapple House Dome -->
        <path d="M582 106 L562 66 L596 86 L620 50 L644 86 L678 66 L658 106 Z" fill="#16a34a" stroke="#052e16" stroke-width="2.5"/>
        <ellipse cx="620" cy="176" rx="68" ry="82" fill="#f59e0b" stroke="#451a03" stroke-width="3"/>
        <path d="M565 140 L675 210 M565 210 L675 140" stroke="#b45309" stroke-width="2.5" opacity="0.6"/>
        <circle cx="620" cy="162" r="16" fill="#38bdf8" stroke="#1e293b" stroke-width="3"/>
        <circle cx="485" cy="145" r="14" fill="#e0f2fe" fill-opacity="0.3" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="515" cy="95" r="9" fill="#e0f2fe" fill-opacity="0.3" stroke="#ffffff" stroke-width="1.8"/>
      `;
    case 'cartoon-scooby-mystery':
      return `
        <defs>
          <linearGradient id="scoobyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b1124"/>
            <stop offset="100%" stop-color="#17254a"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#scoobyNight)"/>
        <circle cx="690" cy="92" r="52" fill="#fef08a" fill-opacity="0.88"/>
        <path d="M0 198 Q210 158 420 198 T840 198 L840 248 L0 248 Z" fill="#0d9488"/>
        <path d="M0 218 Q210 178 420 218 T840 218" fill="none" stroke="#a3e635" stroke-width="9"/>
        <rect x="495" y="136" width="190" height="90" rx="16" fill="#2dd4bf" stroke="#0f172a" stroke-width="3"/>
        <rect x="520" y="150" width="52" height="34" rx="6" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
        <circle cx="545" cy="227" r="19" fill="#18181b" stroke="#f97316" stroke-width="3.5"/>
        <circle cx="645" cy="227" r="19" fill="#18181b" stroke="#f97316" stroke-width="3.5"/>
        <polygon points="755,155 785,185 755,215 725,185" fill="#facc15" stroke="#0f172a" stroke-width="3"/>
        <text x="755" y="190" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" font-weight="900" fill="#0f172a">SD</text>
      `;
    case 'cartoon-powerpuff-sky':
      return `
        <defs>
          <linearGradient id="ppgSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fdf2f8"/>
            <stop offset="100%" stop-color="#fce7f3"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#ppgSky)"/>
        <!-- Townsville Skyline -->
        <rect x="460" y="135" width="52" height="225" rx="4" fill="#fbcfe8" stroke="#334155" stroke-width="2"/>
        <rect x="520" y="95" width="64" height="265" rx="4" fill="#bae6fd" stroke="#334155" stroke-width="2"/>
        <rect x="592" y="125" width="58" height="235" rx="4" fill="#bbf7d0" stroke="#334155" stroke-width="2"/>
        <rect x="658" y="108" width="62" height="252" rx="4" fill="#fde68a" stroke="#334155" stroke-width="2"/>
        <!-- Tri-Color Speed Arcs -->
        <path d="M0 110 Q410 40 840 165" fill="none" stroke="#f43f5e" stroke-width="20"/>
        <path d="M0 136 Q410 66 840 191" fill="none" stroke="#38bdf8" stroke-width="20"/>
        <path d="M0 162 Q410 92 840 217" fill="none" stroke="#4ade80" stroke-width="20"/>
      `;
    case 'cartoon-dexter-lab':
      return `
        <defs>
          <linearGradient id="dexterWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#111622"/>
            <stop offset="100%" stop-color="#1f293d"/>
          </linearGradient>
          <radialGradient id="dexterGlow" cx="72%" cy="42%" r="36%">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#111622" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="840" height="360" fill="url(#dexterWall)"/>
        <rect width="840" height="360" fill="url(#dexterGlow)"/>
        <rect x="0" y="0" width="840" height="12" fill="#facc15"/>
        <ellipse cx="640" cy="145" rx="95" ry="32" fill="none" stroke="#34d399" stroke-width="2.5" transform="rotate(28 640 145)"/>
        <ellipse cx="640" cy="145" rx="95" ry="32" fill="none" stroke="#a855f7" stroke-width="2.5" transform="rotate(-28 640 145)"/>
        <circle cx="640" cy="145" r="13" fill="#38bdf8"/>
        <polygon points="485,220 515,155 535,155 565,220" fill="#34d399" fill-opacity="0.72" stroke="#e2e8f0" stroke-width="2.5"/>
      `;
    case 'cartoon-courage-farm':
      return `
        <defs>
          <linearGradient id="nowhereSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e0b36"/>
            <stop offset="65%" stop-color="#6b21a8"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#nowhereSky)"/>
        <circle cx="485" cy="98" r="56" fill="#fef08a" opacity="0.9"/>
        <polygon points="565,245 588,125 608,125 630,245" fill="#1f0d2b"/>
        <path d="M540 85 L655 185 M548 185 L648 85" stroke="#1f0d2b" stroke-width="8" stroke-linecap="round"/>
        <polygon points="665,245 665,172 720,132 775,172 775,245" fill="#180a22" stroke="#f472b6" stroke-width="2"/>
        <rect x="705" y="182" width="28" height="28" fill="#fde047"/>
      `;
    case 'cartoon-johnny-bravo':
      return `
        <defs>
          <linearGradient id="jbGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#eab308"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#jbGold)"/>
        ${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return `<polygon points="620,145 ${(620 + Math.cos(a) * 420).toFixed(1)},${(145 + Math.sin(a) * 420).toFixed(1)} ${(620 + Math.cos(a + 0.16) * 420).toFixed(1)},${(145 + Math.sin(a + 0.16) * 420).toFixed(1)}" fill="#f97316" opacity="0.32"/>`;
        }).join('')}
        <polygon points="485,112 612,112 595,165 505,165" fill="#09090b" stroke="#ffffff" stroke-width="2.5"/>
        <polygon points="628,112 755,112 735,165 645,165" fill="#09090b" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="608" y="116" width="24" height="10" fill="#09090b"/>
        <line x1="510" y1="122" x2="542" y2="154" stroke="#ffffff" stroke-width="3.5" stroke-opacity="0.65"/>
        <line x1="652" y1="122" x2="684" y2="154" stroke="#ffffff" stroke-width="3.5" stroke-opacity="0.65"/>
      `;
    case 'cartoon-looney-stage':
      return `
        <rect width="840" height="360" fill="#7f1d1d"/>
        <circle cx="600" cy="160" r="240" fill="#b91c1c"/>
        <circle cx="600" cy="160" r="190" fill="#dc2626"/>
        <circle cx="600" cy="160" r="140" fill="#ea580c"/>
        <circle cx="600" cy="160" r="95" fill="#f59e0b"/>
        <circle cx="600" cy="160" r="54" fill="#18181b" stroke="#fde047" stroke-width="3.5"/>
        <text x="600" y="165" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" font-weight="900" fill="#fde047">ACME</text>
      `;
    case 'cartoon-pokemon-stadium':
      return `
        <defs>
          <linearGradient id="pokeRedTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#991b1b"/>
            <stop offset="100%" stop-color="#dc2626"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#pokeRedTop)"/>
        <rect x="0" y="175" width="840" height="185" fill="#f8fafc"/>
        <rect x="0" y="168" width="840" height="14" fill="#0f172a"/>
        <circle cx="620" cy="175" r="52" fill="#ffffff" stroke="#0f172a" stroke-width="12"/>
        <circle cx="620" cy="175" r="20" fill="#facc15" stroke="#0f172a" stroke-width="3.5"/>
        <path d="M470 50 L435 120 L485 120 L445 190" fill="none" stroke="#fde047" stroke-width="6" stroke-linecap="round"/>
        <path d="M745 45 L710 115 L760 115 L720 185" fill="none" stroke="#fde047" stroke-width="6" stroke-linecap="round"/>
      `;
    case 'cartoon-avatar-elements':
      return `
        <defs>
          <linearGradient id="avatarTemple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#091826"/>
            <stop offset="100%" stop-color="#163b57"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#avatarTemple)"/>
        <circle cx="520" cy="120" r="46" fill="#0284c7" fill-opacity="0.35" stroke="#38bdf8" stroke-width="2.5"/>
        <circle cx="615" cy="95" r="46" fill="#15803d" fill-opacity="0.35" stroke="#4ade80" stroke-width="2.5"/>
        <circle cx="710" cy="120" r="46" fill="#b91c1c" fill-opacity="0.35" stroke="#fb923c" stroke-width="2.5"/>
        <polygon points="615,215 580,175 600,175 600,125 630,125 630,175 650,175" fill="#bae6fd" stroke="#38bdf8" stroke-width="2.5"/>
      `;
    case 'cartoon-doraemon-pocket':
      return `
        <defs>
          <linearGradient id="doraSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#doraSky)"/>
        <rect x="570" y="55" width="136" height="205" rx="8" fill="#ec4899" stroke="#1e293b" stroke-width="3.5"/>
        <rect x="588" y="75" width="100" height="180" rx="4" fill="#0f172a"/>
        <circle cx="622" cy="125" r="3" fill="#fde047"/>
        <circle cx="662" cy="162" r="2.5" fill="#ffffff"/>
        <circle cx="640" cy="105" r="2" fill="#38bdf8"/>
        <circle cx="475" cy="145" r="26" fill="#facc15" stroke="#1e293b" stroke-width="3"/>
        <line x1="454" y1="145" x2="496" y2="145" stroke="#1e293b" stroke-width="3"/>
        <circle cx="475" cy="157" r="4.5" fill="#1e293b"/>
      `;
    case 'cartoon-shinchan-kasukabe':
      return `
        <rect width="840" height="360" fill="#166534"/>
        <pattern id="chocobiHex" width="32" height="32" patternUnits="userSpaceOnUse">
          <polygon points="16,2 30,10 30,22 16,30 2,22 2,10" fill="#f472b6" fill-opacity="0.2" stroke="#4ade80" stroke-width="1"/>
        </pattern>
        <rect width="840" height="360" fill="url(#chocobiHex)"/>
        <polygon points="595,55 622,115 688,118 638,162 654,226 595,192 536,226 552,162 502,118 568,115" fill="#f43f5e" stroke="#fde047" stroke-width="4"/>
        <circle cx="595" cy="148" r="26" fill="#fde047"/>
      `;
    case 'cartoon-phineas-ferb':
      return `
        <defs>
          <linearGradient id="pfSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1d4ed8"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#pfSky)"/>
        <path d="M0 190 Q240 160 440 140 C560 125 650 35 615 110 C580 185 690 215 840 90" fill="none" stroke="#fb923c" stroke-width="10"/>
        <path d="M0 190 Q240 160 440 140 C560 125 650 35 615 110 C580 185 690 215 840 90" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="10 8"/>
        <rect x="0" y="245" width="840" height="115" fill="#16a34a"/>
      `;
    case 'cartoon-adventure-ooo':
      return `
        <defs>
          <linearGradient id="oooSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <rect width="840" height="360" fill="url(#oooSky)"/>
        <polygon points="560,240 620,65 675,240" fill="#e0f2fe" stroke="#0c4a6e" stroke-width="2.5"/>
        <polygon points="655,240 725,95 795,240" fill="#bae6fd" stroke="#0c4a6e" stroke-width="2.5"/>
        <path d="M0 245 Q220 175 450 235 T840 220 L840 360 L0 360 Z" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
        <rect x="492" y="105" width="12" height="110" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
        <rect x="476" y="182" width="44" height="12" rx="4" fill="#facc15" stroke="#1e293b" stroke-width="2.5"/>
      `;
  }
  return `<rect width="840" height="360" fill="${c.bg1}"/>`;
}

export function renderCartoonHeroSvg(
  input: VisualHeroInput,
  spec: VisualThemeCatalogItem
): string {
  return wrapSceneHeroSvg({
    input,
    spec,
    sceneArtwork: renderCartoonSceneArtwork(spec.id as CartoonThemeId, spec),
    badgeText: `${spec.name} · ${spec.tag}`,
    frameStyle: 'comic',
  });
}
