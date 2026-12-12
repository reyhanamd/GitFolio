export type StickerStyle = 'for-the-badge' | 'flat-square' | 'flat' | 'plastic';

export interface TechStickerSpec {
  name: string;
  hex: string;
  logoSlug: string | null;
  logoColor: 'white' | 'black';
  categoryHint: 'language' | 'framework' | 'database' | 'tool';
}

const STICKER_CATALOG: Record<string, TechStickerSpec> = {
  // Languages
  typescript: { name: 'TypeScript', hex: '3178C6', logoSlug: 'typescript', logoColor: 'white', categoryHint: 'language' },
  javascript: { name: 'JavaScript', hex: 'F7DF1E', logoSlug: 'javascript', logoColor: 'black', categoryHint: 'language' },
  python: { name: 'Python', hex: '3776AB', logoSlug: 'python', logoColor: 'white', categoryHint: 'language' },
  ruby: { name: 'Ruby', hex: 'CC342D', logoSlug: 'ruby', logoColor: 'white', categoryHint: 'language' },
  rust: { name: 'Rust', hex: '000000', logoSlug: 'rust', logoColor: 'white', categoryHint: 'language' },
  go: { name: 'Go', hex: '00ADD8', logoSlug: 'go', logoColor: 'white', categoryHint: 'language' },
  java: { name: 'Java', hex: 'ED8B00', logoSlug: 'openjdk', logoColor: 'white', categoryHint: 'language' },
  kotlin: { name: 'Kotlin', hex: '7F52FF', logoSlug: 'kotlin', logoColor: 'white', categoryHint: 'language' },
  swift: { name: 'Swift', hex: 'F05138', logoSlug: 'swift', logoColor: 'white', categoryHint: 'language' },
  dart: { name: 'Dart', hex: '0175C2', logoSlug: 'dart', logoColor: 'white', categoryHint: 'language' },
  c: { name: 'C', hex: 'A8B9CC', logoSlug: 'c', logoColor: 'black', categoryHint: 'language' },
  'c++': { name: 'C++', hex: '00599C', logoSlug: 'cplusplus', logoColor: 'white', categoryHint: 'language' },
  'c#': { name: 'C#', hex: '239120', logoSlug: 'csharp', logoColor: 'white', categoryHint: 'language' },
  php: { name: 'PHP', hex: '777BB4', logoSlug: 'php', logoColor: 'white', categoryHint: 'language' },
  html: { name: 'HTML', hex: 'E34F26', logoSlug: 'html5', logoColor: 'white', categoryHint: 'language' },
  css: { name: 'CSS', hex: '1572B6', logoSlug: 'css3', logoColor: 'white', categoryHint: 'language' },
  scss: { name: 'SCSS', hex: 'CC6699', logoSlug: 'sass', logoColor: 'white', categoryHint: 'language' },
  shell: { name: 'Shell', hex: '4EAA25', logoSlug: 'gnubash', logoColor: 'white', categoryHint: 'language' },
  bash: { name: 'Bash', hex: '4EAA25', logoSlug: 'gnubash', logoColor: 'white', categoryHint: 'language' },
  powershell: { name: 'PowerShell', hex: '5391FE', logoSlug: 'powershell', logoColor: 'white', categoryHint: 'language' },
  scala: { name: 'Scala', hex: 'DC322F', logoSlug: 'scala', logoColor: 'white', categoryHint: 'language' },
  elixir: { name: 'Elixir', hex: '4B275F', logoSlug: 'elixir', logoColor: 'white', categoryHint: 'language' },
  haskell: { name: 'Haskell', hex: '5D4F85', logoSlug: 'haskell', logoColor: 'white', categoryHint: 'language' },
  lua: { name: 'Lua', hex: '2C2D72', logoSlug: 'lua', logoColor: 'white', categoryHint: 'language' },
  r: { name: 'R', hex: '276DC3', logoSlug: 'r', logoColor: 'white', categoryHint: 'language' },
  jupyter_notebook: { name: 'Jupyter', hex: 'F37626', logoSlug: 'jupyter', logoColor: 'white', categoryHint: 'language' },
  'jupyter notebook': { name: 'Jupyter', hex: 'F37626', logoSlug: 'jupyter', logoColor: 'white', categoryHint: 'language' },
  dockerfile: { name: 'Docker', hex: '2496ED', logoSlug: 'docker', logoColor: 'white', categoryHint: 'tool' },
  makefile: { name: 'Make', hex: '427819', logoSlug: 'cmake', logoColor: 'white', categoryHint: 'tool' },

  // Frameworks & Libraries
  'next.js': { name: 'Next.js', hex: '000000', logoSlug: 'nextdotjs', logoColor: 'white', categoryHint: 'framework' },
  react: { name: 'React', hex: '20232A', logoSlug: 'react', logoColor: 'white', categoryHint: 'framework' },
  'vue.js': { name: 'Vue.js', hex: '35495E', logoSlug: 'vuedotjs', logoColor: 'white', categoryHint: 'framework' },
  svelte: { name: 'Svelte', hex: 'FF3E00', logoSlug: 'svelte', logoColor: 'white', categoryHint: 'framework' },
  angular: { name: 'Angular', hex: 'DD0031', logoSlug: 'angular', logoColor: 'white', categoryHint: 'framework' },
  'express.js': { name: 'Express.js', hex: '000000', logoSlug: 'express', logoColor: 'white', categoryHint: 'framework' },
  fastify: { name: 'Fastify', hex: '000000', logoSlug: 'fastify', logoColor: 'white', categoryHint: 'framework' },
  nestjs: { name: 'NestJS', hex: 'E0234E', logoSlug: 'nestjs', logoColor: 'white', categoryHint: 'framework' },
  hono: { name: 'Hono', hex: 'E36002', logoSlug: 'hono', logoColor: 'white', categoryHint: 'framework' },
  'tailwind css': { name: 'Tailwind CSS', hex: '06B6D4', logoSlug: 'tailwindcss', logoColor: 'white', categoryHint: 'framework' },
  fastapi: { name: 'FastAPI', hex: '009688', logoSlug: 'fastapi', logoColor: 'white', categoryHint: 'framework' },
  django: { name: 'Django', hex: '092E20', logoSlug: 'django', logoColor: 'white', categoryHint: 'framework' },
  flask: { name: 'Flask', hex: '000000', logoSlug: 'flask', logoColor: 'white', categoryHint: 'framework' },
  pytorch: { name: 'PyTorch', hex: 'EE4C2C', logoSlug: 'pytorch', logoColor: 'white', categoryHint: 'framework' },
  tensorflow: { name: 'TensorFlow', hex: 'FF6F00', logoSlug: 'tensorflow', logoColor: 'white', categoryHint: 'framework' },
  'scikit-learn': { name: 'scikit-learn', hex: 'F7931E', logoSlug: 'scikitlearn', logoColor: 'white', categoryHint: 'framework' },
  pandas: { name: 'Pandas', hex: '150458', logoSlug: 'pandas', logoColor: 'white', categoryHint: 'framework' },
  numpy: { name: 'NumPy', hex: '013243', logoSlug: 'numpy', logoColor: 'white', categoryHint: 'framework' },
  pydantic: { name: 'Pydantic', hex: 'E92063', logoSlug: 'pydantic', logoColor: 'white', categoryHint: 'framework' },
  streamlit: { name: 'Streamlit', hex: 'FF4B4B', logoSlug: 'streamlit', logoColor: 'white', categoryHint: 'framework' },
  langchain: { name: 'LangChain', hex: '1C3C3C', logoSlug: 'langchain', logoColor: 'white', categoryHint: 'framework' },
  'spring boot': { name: 'Spring Boot', hex: '6DB33F', logoSlug: 'springboot', logoColor: 'white', categoryHint: 'framework' },
  gin: { name: 'Gin', hex: '008ECF', logoSlug: 'gin', logoColor: 'white', categoryHint: 'framework' },
  laravel: { name: 'Laravel', hex: 'FF2D20', logoSlug: 'laravel', logoColor: 'white', categoryHint: 'framework' },
  symfony: { name: 'Symfony', hex: '000000', logoSlug: 'symfony', logoColor: 'white', categoryHint: 'framework' },
  flutter: { name: 'Flutter', hex: '02569B', logoSlug: 'flutter', logoColor: 'white', categoryHint: 'framework' },
  'three.js': { name: 'Three.js', hex: '000000', logoSlug: 'threedotjs', logoColor: 'white', categoryHint: 'framework' },
  graphql: { name: 'GraphQL', hex: 'E10098', logoSlug: 'graphql', logoColor: 'white', categoryHint: 'framework' },
  'socket.io': { name: 'Socket.IO', hex: '010101', logoSlug: 'socketdotio', logoColor: 'white', categoryHint: 'framework' },
  zod: { name: 'Zod', hex: '3E67B1', logoSlug: 'zod', logoColor: 'white', categoryHint: 'framework' },

  // Databases & Platforms & Tools
  postgresql: { name: 'PostgreSQL', hex: '4169E1', logoSlug: 'postgresql', logoColor: 'white', categoryHint: 'database' },
  mysql: { name: 'MySQL', hex: '4479A1', logoSlug: 'mysql', logoColor: 'white', categoryHint: 'database' },
  mongodb: { name: 'MongoDB', hex: '47A248', logoSlug: 'mongodb', logoColor: 'white', categoryHint: 'database' },
  redis: { name: 'Redis', hex: 'DC382D', logoSlug: 'redis', logoColor: 'white', categoryHint: 'database' },
  prisma: { name: 'Prisma', hex: '2D3748', logoSlug: 'prisma', logoColor: 'white', categoryHint: 'database' },
  'drizzle orm': { name: 'Drizzle ORM', hex: '0F172A', logoSlug: 'drizzle', logoColor: 'white', categoryHint: 'database' },
  sqlalchemy: { name: 'SQLAlchemy', hex: 'D71F00', logoSlug: 'sqlalchemy', logoColor: 'white', categoryHint: 'database' },
  firebase: { name: 'Firebase', hex: 'FFCA28', logoSlug: 'firebase', logoColor: 'black', categoryHint: 'tool' },
  supabase: { name: 'Supabase', hex: '3ECF8E', logoSlug: 'supabase', logoColor: 'white', categoryHint: 'tool' },
  docker: { name: 'Docker', hex: '2496ED', logoSlug: 'docker', logoColor: 'white', categoryHint: 'tool' },
  vite: { name: 'Vite', hex: '646CFF', logoSlug: 'vite', logoColor: 'white', categoryHint: 'tool' },
  vitest: { name: 'Vitest', hex: '6E9F18', logoSlug: 'vitest', logoColor: 'white', categoryHint: 'tool' },
  jest: { name: 'Jest', hex: 'C21325', logoSlug: 'jest', logoColor: 'white', categoryHint: 'tool' },
  pytest: { name: 'Pytest', hex: '0A9EDC', logoSlug: 'pytest', logoColor: 'white', categoryHint: 'tool' },
  playwright: { name: 'Playwright', hex: '2EAD33', logoSlug: 'playwright', logoColor: 'white', categoryHint: 'tool' },
  'openai sdk': { name: 'OpenAI', hex: '412991', logoSlug: 'openai', logoColor: 'white', categoryHint: 'tool' },
  'google genai sdk': { name: 'Google Gemini', hex: '8E75B2', logoSlug: 'googlegemini', logoColor: 'white', categoryHint: 'tool' },
};

export function getTechStickerSpec(rawName: string): TechStickerSpec {
  const key = rawName.trim().toLowerCase();
  const known = STICKER_CATALOG[key];
  if (known) return known;

  return {
    name: rawName.trim(),
    hex: '334155',
    logoSlug: null,
    logoColor: 'white',
    categoryHint: 'tool',
  };
}

function encodeShieldsSegment(text: string): string {
  return encodeURIComponent(
    text.replace(/-/g, '--').replace(/_/g, '__')
  );
}

export function buildShieldsStickerUrl(
  rawName: string,
  style: StickerStyle = 'for-the-badge'
): string {
  const spec = getTechStickerSpec(rawName);
  const label = encodeShieldsSegment(spec.name);
  const params = new URLSearchParams({ style });
  if (spec.logoSlug) {
    params.set('logo', spec.logoSlug);
    params.set('logoColor', spec.logoColor);
  }
  return `https://img.shields.io/badge/${label}-${spec.hex}?${params.toString()}`;
}

export function buildTechStickerMarkdown(
  rawName: string,
  style: StickerStyle = 'for-the-badge'
): string {
  const spec = getTechStickerSpec(rawName);
  const url = buildShieldsStickerUrl(spec.name, style);
  return `![${spec.name}](${url})`;
}

export function buildStickerStripMarkdown(
  names: string[],
  style: StickerStyle = 'for-the-badge'
): string {
  const seen = new Set<string>();
  const badges: string[] = [];

  for (const name of names) {
    const clean = name.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    badges.push(buildTechStickerMarkdown(clean, style));
  }

  return badges.join(' ');
}

export function buildVerifiedStatStickersMarkdown(params: {
  originalRepos: number;
  totalStars: number;
  followers: number;
  primaryLanguage: string | null;
  style?: StickerStyle;
}): string {
  const style = params.style ?? 'for-the-badge';
  const badges: string[] = [
    `![Original Repos](https://img.shields.io/badge/Original_Repos-${params.originalRepos}-6366F1?style=${style}&logo=github&logoColor=white)`,
    `![Stars](https://img.shields.io/badge/Public_Stars-${params.totalStars}-F59E0B?style=${style}&logo=starship&logoColor=white)`,
    `![Followers](https://img.shields.io/badge/Followers-${params.followers}-EC4899?style=${style}&logo=sparkpost&logoColor=white)`,
  ];

  if (params.primaryLanguage) {
    const spec = getTechStickerSpec(params.primaryLanguage);
    const langUrl = buildShieldsStickerUrl(spec.name, style);
    badges.push(`![Primary Language](${langUrl})`);
  }

  return badges.join(' ');
}

export function buildSocialStickerMarkdown(
  label: string,
  url: string,
  style: StickerStyle = 'for-the-badge'
): string {
  const lower = label.toLowerCase();
  const isGitHub = lower.includes('github');
  const hex = isGitHub ? '181717' : '4F46E5';
  const logo = isGitHub ? 'github' : 'googlechrome';
  const cleanLabel = encodeShieldsSegment(label.trim() || 'Link');
  const imgUrl = `https://img.shields.io/badge/${cleanLabel}-${hex}?style=${style}&logo=${logo}&logoColor=white`;
  return `[![${label}](${imgUrl})](${url})`;
}

