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
  less: { name: 'Less', hex: '1D365D', logoSlug: 'less', logoColor: 'white', categoryHint: 'language' },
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
  makefile: { name: 'Makefile', hex: '427819', logoSlug: 'cmake', logoColor: 'white', categoryHint: 'tool' },
  cmake: { name: 'CMake', hex: '064F8C', logoSlug: 'cmake', logoColor: 'white', categoryHint: 'tool' },
  batchfile: { name: 'Batchfile', hex: 'C1F12E', logoSlug: 'gnubash', logoColor: 'black', categoryHint: 'language' },
  sql: { name: 'SQL', hex: 'E38C00', logoSlug: 'postgresql', logoColor: 'white', categoryHint: 'database' },
  plpgsql: { name: 'PLpgSQL', hex: '336791', logoSlug: 'postgresql', logoColor: 'white', categoryHint: 'database' },
  tsql: { name: 'TSQL', hex: 'CC2927', logoSlug: 'microsoftsqlserver', logoColor: 'white', categoryHint: 'database' },
  plsql: { name: 'PLSQL', hex: 'F80000', logoSlug: 'oracle', logoColor: 'white', categoryHint: 'database' },
  yaml: { name: 'YAML', hex: 'CB171E', logoSlug: 'yaml', logoColor: 'white', categoryHint: 'language' },
  json: { name: 'JSON', hex: '292929', logoSlug: 'json', logoColor: 'white', categoryHint: 'language' },
  markdown: { name: 'Markdown', hex: '000000', logoSlug: 'markdown', logoColor: 'white', categoryHint: 'language' },
  mdx: { name: 'MDX', hex: '1B1F24', logoSlug: 'mdx', logoColor: 'white', categoryHint: 'language' },
  xml: { name: 'XML', hex: '0060AC', logoSlug: 'xml', logoColor: 'white', categoryHint: 'language' },
  toml: { name: 'TOML', hex: '9C4221', logoSlug: 'toml', logoColor: 'white', categoryHint: 'language' },
  solidity: { name: 'Solidity', hex: '363636', logoSlug: 'solidity', logoColor: 'white', categoryHint: 'language' },
  zig: { name: 'Zig', hex: 'F7A41D', logoSlug: 'zig', logoColor: 'black', categoryHint: 'language' },
  perl: { name: 'Perl', hex: '39457E', logoSlug: 'perl', logoColor: 'white', categoryHint: 'language' },
  'objective-c': { name: 'Objective-C', hex: '438EFF', logoSlug: 'apple', logoColor: 'white', categoryHint: 'language' },
  groovy: { name: 'Groovy', hex: '4298B8', logoSlug: 'apachegroovy', logoColor: 'white', categoryHint: 'language' },
  hcl: { name: 'HCL', hex: '844FBA', logoSlug: 'terraform', logoColor: 'white', categoryHint: 'tool' },
  terraform: { name: 'Terraform', hex: '844FBA', logoSlug: 'terraform', logoColor: 'white', categoryHint: 'tool' },
  nix: { name: 'Nix', hex: '5277C3', logoSlug: 'nixos', logoColor: 'white', categoryHint: 'language' },
  assembly: { name: 'Assembly', hex: '6E4C13', logoSlug: null, logoColor: 'white', categoryHint: 'language' },
  webassembly: { name: 'WebAssembly', hex: '654FF0', logoSlug: 'webassembly', logoColor: 'white', categoryHint: 'language' },
  clojure: { name: 'Clojure', hex: '5881D8', logoSlug: 'clojure', logoColor: 'white', categoryHint: 'language' },
  erlang: { name: 'Erlang', hex: 'A90533', logoSlug: 'erlang', logoColor: 'white', categoryHint: 'language' },
  'f#': { name: 'F#', hex: '378BBA', logoSlug: 'fsharp', logoColor: 'white', categoryHint: 'language' },
  ocaml: { name: 'OCaml', hex: 'EC6813', logoSlug: 'ocaml', logoColor: 'white', categoryHint: 'language' },
  matlab: { name: 'MATLAB', hex: 'E16737', logoSlug: null, logoColor: 'white', categoryHint: 'language' },
  julia: { name: 'Julia', hex: '9558B2', logoSlug: 'julia', logoColor: 'white', categoryHint: 'language' },
  coffeescript: { name: 'CoffeeScript', hex: '244776', logoSlug: 'coffeescript', logoColor: 'white', categoryHint: 'language' },
  ejs: { name: 'EJS', hex: 'B4CA65', logoSlug: 'ejs', logoColor: 'black', categoryHint: 'language' },
  handlebars: { name: 'Handlebars', hex: 'F0772B', logoSlug: 'handlebarsdotjs', logoColor: 'white', categoryHint: 'language' },
  pug: { name: 'Pug', hex: 'A86454', logoSlug: 'pug', logoColor: 'white', categoryHint: 'language' },
  jinja: { name: 'Jinja', hex: 'B41717', logoSlug: 'jinja', logoColor: 'white', categoryHint: 'language' },
  twig: { name: 'Twig', hex: 'BACF29', logoSlug: null, logoColor: 'black', categoryHint: 'language' },
  blade: { name: 'Blade', hex: 'F7523F', logoSlug: 'laravel', logoColor: 'white', categoryHint: 'language' },
  cuda: { name: 'CUDA', hex: '76B900', logoSlug: 'nvidia', logoColor: 'white', categoryHint: 'language' },
  glsl: { name: 'GLSL', hex: '5686A5', logoSlug: 'opengl', logoColor: 'white', categoryHint: 'language' },
  astro: { name: 'Astro', hex: 'BC52EE', logoSlug: 'astro', logoColor: 'white', categoryHint: 'framework' },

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
  'node.js': { name: 'Node.js', hex: '339933', logoSlug: 'nodedotjs', logoColor: 'white', categoryHint: 'framework' },

  // Databases & Platforms & Tools
  postgresql: { name: 'PostgreSQL', hex: '4169E1', logoSlug: 'postgresql', logoColor: 'white', categoryHint: 'database' },
  mysql: { name: 'MySQL', hex: '4479A1', logoSlug: 'mysql', logoColor: 'white', categoryHint: 'database' },
  sqlite: { name: 'SQLite', hex: '003B57', logoSlug: 'sqlite', logoColor: 'white', categoryHint: 'database' },
  mongodb: { name: 'MongoDB', hex: '47A248', logoSlug: 'mongodb', logoColor: 'white', categoryHint: 'database' },
  redis: { name: 'Redis', hex: 'DC382D', logoSlug: 'redis', logoColor: 'white', categoryHint: 'database' },
  prisma: { name: 'Prisma', hex: '2D3748', logoSlug: 'prisma', logoColor: 'white', categoryHint: 'database' },
  'drizzle orm': { name: 'Drizzle ORM', hex: '0F172A', logoSlug: 'drizzle', logoColor: 'white', categoryHint: 'database' },
  sqlalchemy: { name: 'SQLAlchemy', hex: 'D71F00', logoSlug: 'sqlalchemy', logoColor: 'white', categoryHint: 'database' },
  firebase: { name: 'Firebase', hex: 'FFCA28', logoSlug: 'firebase', logoColor: 'black', categoryHint: 'tool' },
  supabase: { name: 'Supabase', hex: '3ECF8E', logoSlug: 'supabase', logoColor: 'white', categoryHint: 'tool' },
  docker: { name: 'Docker', hex: '2496ED', logoSlug: 'docker', logoColor: 'white', categoryHint: 'tool' },
  nginx: { name: 'NGINX', hex: '009639', logoSlug: 'nginx', logoColor: 'white', categoryHint: 'tool' },
  git: { name: 'Git', hex: 'F05032', logoSlug: 'git', logoColor: 'white', categoryHint: 'tool' },
  'github actions': { name: 'GitHub Actions', hex: '2088FF', logoSlug: 'githubactions', logoColor: 'white', categoryHint: 'tool' },
  android: { name: 'Android', hex: '3DDC84', logoSlug: 'android', logoColor: 'black', categoryHint: 'tool' },
  linux: { name: 'Linux', hex: 'FCC624', logoSlug: 'linux', logoColor: 'black', categoryHint: 'tool' },
  vercel: { name: 'Vercel', hex: '000000', logoSlug: 'vercel', logoColor: 'white', categoryHint: 'tool' },
  deno: { name: 'Deno', hex: '000000', logoSlug: 'deno', logoColor: 'white', categoryHint: 'tool' },
  bun: { name: 'Bun', hex: 'FBF0DF', logoSlug: 'bun', logoColor: 'black', categoryHint: 'tool' },
  vite: { name: 'Vite', hex: '646CFF', logoSlug: 'vite', logoColor: 'white', categoryHint: 'tool' },
  vitest: { name: 'Vitest', hex: '6E9F18', logoSlug: 'vitest', logoColor: 'white', categoryHint: 'tool' },
  jest: { name: 'Jest', hex: 'C21325', logoSlug: 'jest', logoColor: 'white', categoryHint: 'tool' },
  pytest: { name: 'Pytest', hex: '0A9EDC', logoSlug: 'pytest', logoColor: 'white', categoryHint: 'tool' },
  playwright: { name: 'Playwright', hex: '2EAD33', logoSlug: 'playwright', logoColor: 'white', categoryHint: 'tool' },
  'openai sdk': { name: 'OpenAI', hex: '412991', logoSlug: 'openai', logoColor: 'white', categoryHint: 'tool' },
  'google genai sdk': { name: 'Google Gemini', hex: '8E75B2', logoSlug: 'googlegemini', logoColor: 'white', categoryHint: 'tool' },
};

const STICKER_ALIASES: Record<string, string> = {
  ts: 'typescript',
  js: 'javascript',
  py: 'python',
  html5: 'html',
  css3: 'css',
  sass: 'scss',
  kt: 'kotlin',
  golang: 'go',
  cpp: 'c++',
  csharp: 'c#',
  fsharp: 'f#',
  bat: 'batchfile',
  cmd: 'batchfile',
  'dos batch': 'batchfile',
  make: 'makefile',
  gnumake: 'makefile',
  sh: 'shell',
  zsh: 'shell',
  yml: 'yaml',
  md: 'markdown',
  svg: 'xml',
  wasm: 'webassembly',
  objc: 'objective-c',
  asm: 'assembly',
  nextjs: 'next.js',
  next: 'next.js',
  reactjs: 'react',
  vue: 'vue.js',
  vuejs: 'vue.js',
  express: 'express.js',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  node: 'node.js',
  nodejs: 'node.js',
  postgres: 'postgresql',
  drizzle: 'drizzle orm',
  tf: 'terraform',
  gha: 'github actions',
  gemini: 'google genai sdk',
  openai: 'openai sdk',
};

export function getTechStickerSpec(rawName: string): TechStickerSpec {
  const clean = rawName.trim().toLowerCase();
  const canonicalKey = STICKER_ALIASES[clean] || clean;
  const known = STICKER_CATALOG[canonicalKey];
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

