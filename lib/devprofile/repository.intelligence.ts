import { InspectedRepoFiles } from './github.client';
import {
  AnalyzedRepository,
  DetectedTechnology,
  ProjectRankingBreakdown,
  RawGitHubRepo,
} from './schemas';

const NPM_TECH_CATALOG: Array<{
  pkg: string;
  name: string;
  category: DetectedTechnology['category'];
}> = [
  { pkg: 'next', name: 'Next.js', category: 'framework' },
  { pkg: 'react', name: 'React', category: 'framework' },
  { pkg: 'vue', name: 'Vue.js', category: 'framework' },
  { pkg: 'svelte', name: 'Svelte', category: 'framework' },
  { pkg: '@angular/core', name: 'Angular', category: 'framework' },
  { pkg: 'express', name: 'Express.js', category: 'framework' },
  { pkg: 'fastify', name: 'Fastify', category: 'framework' },
  { pkg: '@nestjs/core', name: 'NestJS', category: 'framework' },
  { pkg: 'hono', name: 'Hono', category: 'framework' },
  { pkg: 'tailwindcss', name: 'Tailwind CSS', category: 'framework' },
  { pkg: 'typescript', name: 'TypeScript', category: 'tool' },
  { pkg: 'vite', name: 'Vite', category: 'tool' },
  { pkg: 'zod', name: 'Zod', category: 'library' },
  { pkg: 'prisma', name: 'Prisma', category: 'database' },
  { pkg: '@prisma/client', name: 'Prisma', category: 'database' },
  { pkg: 'drizzle-orm', name: 'Drizzle ORM', category: 'database' },
  { pkg: 'mongoose', name: 'MongoDB', category: 'database' },
  { pkg: 'pg', name: 'PostgreSQL', category: 'database' },
  { pkg: 'mysql2', name: 'MySQL', category: 'database' },
  { pkg: 'redis', name: 'Redis', category: 'database' },
  { pkg: 'ioredis', name: 'Redis', category: 'database' },
  { pkg: 'socket.io', name: 'Socket.IO', category: 'library' },
  { pkg: 'graphql', name: 'GraphQL', category: 'library' },
  { pkg: 'three', name: 'Three.js', category: 'library' },
  { pkg: 'vitest', name: 'Vitest', category: 'tool' },
  { pkg: 'jest', name: 'Jest', category: 'tool' },
  { pkg: '@playwright/test', name: 'Playwright', category: 'tool' },
  { pkg: 'firebase', name: 'Firebase', category: 'platform' },
  { pkg: '@supabase/supabase-js', name: 'Supabase', category: 'platform' },
  { pkg: 'openai', name: 'OpenAI SDK', category: 'library' },
  { pkg: '@google/genai', name: 'Google GenAI SDK', category: 'library' },
  { pkg: 'langchain', name: 'LangChain', category: 'library' },
];

const PYTHON_TECH_CATALOG: Array<{
  pattern: RegExp;
  name: string;
  category: DetectedTechnology['category'];
}> = [
  { pattern: /\bfastapi\b/i, name: 'FastAPI', category: 'framework' },
  { pattern: /\bdjango\b/i, name: 'Django', category: 'framework' },
  { pattern: /\bflask\b/i, name: 'Flask', category: 'framework' },
  { pattern: /\bpytorch\b|\btorch\b/i, name: 'PyTorch', category: 'framework' },
  { pattern: /\btensorflow\b/i, name: 'TensorFlow', category: 'framework' },
  { pattern: /\bscikit-learn\b|\bsklearn\b/i, name: 'scikit-learn', category: 'library' },
  { pattern: /\bpandas\b/i, name: 'Pandas', category: 'library' },
  { pattern: /\bnumpy\b/i, name: 'NumPy', category: 'library' },
  { pattern: /\bpydantic\b/i, name: 'Pydantic', category: 'library' },
  { pattern: /\bsqlalchemy\b/i, name: 'SQLAlchemy', category: 'database' },
  { pattern: /\bpsycopg\b|\bpsycopg2\b/i, name: 'PostgreSQL', category: 'database' },
  { pattern: /\bpytest\b/i, name: 'Pytest', category: 'tool' },
  { pattern: /\bstreamlit\b/i, name: 'Streamlit', category: 'framework' },
  { pattern: /\blangchain\b/i, name: 'LangChain', category: 'library' },
];

export function detectTechnologiesFromFiles(
  configFiles: Record<string, string>,
  rootTreePaths: string[]
): DetectedTechnology[] {
  const matches = new Map<string, DetectedTechnology>();

  const addMatch = (tech: DetectedTechnology) => {
    const key = tech.name.toLowerCase();
    const existing = matches.get(key);
    if (!existing || tech.confidence > existing.confidence) {
      matches.set(key, tech);
    }
  };

  // 1. package.json
  const pkgRaw = configFiles['package.json'];
  if (pkgRaw) {
    try {
      const parsed = JSON.parse(pkgRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
        peerDependencies?: Record<string, string>;
      };
      const allDeps = new Set([
        ...Object.keys(parsed.dependencies ?? {}),
        ...Object.keys(parsed.devDependencies ?? {}),
        ...Object.keys(parsed.peerDependencies ?? {}),
      ]);
      for (const entry of NPM_TECH_CATALOG) {
        if (allDeps.has(entry.pkg)) {
          addMatch({
            name: entry.name,
            category: entry.category,
            evidence_type: 'dependency_manifest',
            source_file: 'package.json',
            confidence: 0.96,
          });
        }
      }
    } catch {
      // Malformed JSON ignored safely
    }
  }

  // 2. Python manifests
  for (const pyFile of ['requirements.txt', 'pyproject.toml']) {
    const content = configFiles[pyFile];
    if (!content) continue;
    for (const entry of PYTHON_TECH_CATALOG) {
      if (entry.pattern.test(content)) {
        addMatch({
          name: entry.name,
          category: entry.category,
          evidence_type: 'dependency_manifest',
          source_file: pyFile,
          confidence: 0.94,
        });
      }
    }
  }

  // 3. Cargo.toml (Rust)
  const cargoRaw = configFiles['Cargo.toml'];
  if (cargoRaw) {
    const cargoRules: Array<[RegExp, string, DetectedTechnology['category']]> = [
      [/^\s*tokio\s*=/m, 'Tokio', 'library'],
      [/^\s*axum\s*=/m, 'Axum', 'framework'],
      [/^\s*actix-web\s*=/m, 'Actix Web', 'framework'],
      [/^\s*serde\s*=/m, 'Serde', 'library'],
      [/^\s*clap\s*=/m, 'Clap', 'library'],
      [/^\s*sqlx\s*=/m, 'SQLx', 'library'],
    ];
    for (const [pat, name, category] of cargoRules) {
      if (pat.test(cargoRaw)) {
        addMatch({
          name,
          category,
          evidence_type: 'dependency_manifest',
          source_file: 'Cargo.toml',
          confidence: 0.95,
        });
      }
    }
  }

  // 4. go.mod (Go)
  const goModRaw = configFiles['go.mod'];
  if (goModRaw) {
    const goRules: Array<[string, string, DetectedTechnology['category']]> = [
      ['github.com/gin-gonic/gin', 'Gin', 'framework'],
      ['github.com/gofiber/fiber', 'Fiber', 'framework'],
      ['github.com/labstack/echo', 'Echo', 'framework'],
      ['github.com/go-chi/chi', 'Chi', 'framework'],
      ['google.golang.org/grpc', 'gRPC', 'library'],
      ['gorm.io/gorm', 'GORM', 'library'],
    ];
    for (const [modPath, name, category] of goRules) {
      if (goModRaw.includes(modPath)) {
        addMatch({
          name,
          category,
          evidence_type: 'dependency_manifest',
          source_file: 'go.mod',
          confidence: 0.95,
        });
      }
    }
  }

  // 5. pom.xml / build.gradle (Java / Kotlin)
  for (const jvmFile of ['pom.xml', 'build.gradle']) {
    const content = configFiles[jvmFile];
    if (!content) continue;
    if (/spring-boot/i.test(content)) {
      addMatch({
        name: 'Spring Boot',
        category: 'framework',
        evidence_type: 'dependency_manifest',
        source_file: jvmFile,
        confidence: 0.94,
      });
    }
    if (/junit/i.test(content)) {
      addMatch({
        name: 'JUnit',
        category: 'tool',
        evidence_type: 'dependency_manifest',
        source_file: jvmFile,
        confidence: 0.92,
      });
    }
  }

  // 6. composer.json (PHP)
  const composerRaw = configFiles['composer.json'];
  if (composerRaw) {
    if (composerRaw.includes('laravel/framework')) {
      addMatch({
        name: 'Laravel',
        category: 'framework',
        evidence_type: 'dependency_manifest',
        source_file: 'composer.json',
        confidence: 0.95,
      });
    }
    if (composerRaw.includes('symfony/')) {
      addMatch({
        name: 'Symfony',
        category: 'framework',
        evidence_type: 'dependency_manifest',
        source_file: 'composer.json',
        confidence: 0.92,
      });
    }
  }

  // 7. pubspec.yaml (Flutter/Dart)
  const pubspecRaw = configFiles['pubspec.yaml'];
  if (pubspecRaw && /\bflutter\b/i.test(pubspecRaw)) {
    addMatch({
      name: 'Flutter',
      category: 'framework',
      evidence_type: 'dependency_manifest',
      source_file: 'pubspec.yaml',
      confidence: 0.95,
    });
  }

  // 8. Config files in root directory
  const rootSet = new Set(rootTreePaths.map((p) => p.toLowerCase()));
  if (configFiles['Dockerfile'] || configFiles['docker-compose.yml'] || rootSet.has('dockerfile')) {
    addMatch({
      name: 'Docker',
      category: 'tool',
      evidence_type: 'config_file',
      source_file: configFiles['Dockerfile'] ? 'Dockerfile' : 'docker-compose.yml',
      confidence: 0.92,
    });
  }
  if (configFiles['tsconfig.json'] || rootSet.has('tsconfig.json')) {
    addMatch({
      name: 'TypeScript',
      category: 'tool',
      evidence_type: 'config_file',
      source_file: 'tsconfig.json',
      confidence: 0.93,
    });
  }
  if (configFiles['firebase.json'] || rootSet.has('firebase.json')) {
    addMatch({
      name: 'Firebase',
      category: 'platform',
      evidence_type: 'config_file',
      source_file: 'firebase.json',
      confidence: 0.92,
    });
  }
  if (rootSet.has('next.config.ts') || rootSet.has('next.config.mjs') || rootSet.has('next.config.js')) {
    addMatch({
      name: 'Next.js',
      category: 'framework',
      evidence_type: 'config_file',
      source_file: 'next.config',
      confidence: 0.94,
    });
  }
  if (rootSet.has('vite.config.ts') || rootSet.has('vite.config.js') || rootSet.has('vite.config.mjs')) {
    addMatch({
      name: 'Vite',
      category: 'tool',
      evidence_type: 'config_file',
      source_file: 'vite.config',
      confidence: 0.93,
    });
  }

  return Array.from(matches.values());
}

export function extractSafeReadmeSummary(readmeContent: string | null): {
  summary: string | null;
  hasInstallOrUsage: boolean;
  hasHeadings: boolean;
  charLength: number;
} {
  if (!readmeContent || !readmeContent.trim()) {
    return { summary: null, hasInstallOrUsage: false, hasHeadings: false, charLength: 0 };
  }

  const trimmed = readmeContent.trim();
  const hasHeadings = /^#{1,3}\s+.+/m.test(trimmed);
  const hasInstallOrUsage = /\b(install|installation|setup|getting started|usage|quickstart|api|features)\b/i.test(
    trimmed
  );

  // Strip HTML comments, tags, images, badges, reference definitions, and code fences to get plain descriptive text safely
  const cleanedLines = trimmed
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s+/.test(line)) return false;
      if (/^!\[.*\]\(.*\)$/.test(line)) return false;
      if (/^\[!\[.*\]\(.*\)\]\(.*\)$/.test(line)) return false;
      if (/^\[[^\]]+\]:\s*\S+/.test(line)) return false;
      if (/^[-*_]{3,}$/.test(line)) return false;
      return line.length >= 25;
    });

  const firstMeaningful = cleanedLines
    .slice(0, 2)
    .join(' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/\[[^\]]+\]:\s*\S+/g, '')
    .replace(/:[a-z0-9_+-]+:/gi, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    summary: firstMeaningful ? firstMeaningful.slice(0, 240) : null,
    hasInstallOrUsage,
    hasHeadings,
    charLength: trimmed.length,
  };
}

export function classifyProjectCategory(
  repo: RawGitHubRepo,
  techNames: string[]
): string {
  const techSet = new Set(techNames.map((t) => t.toLowerCase()));
  const text = `${repo.name} ${repo.description || ''} ${repo.topics.join(' ')}`.toLowerCase();

  if (
    techSet.has('pytorch') ||
    techSet.has('tensorflow') ||
    techSet.has('scikit-learn') ||
    techSet.has('langchain') ||
    /\b(ml|machine-learning|deep-learning|neural|llm|ai|nlp|vision)\b/.test(text)
  ) {
    return 'AI / Machine Learning';
  }
  if (techSet.has('flutter') || repo.language === 'Kotlin' || repo.language === 'Swift' || repo.language === 'Dart') {
    return 'Mobile Application';
  }
  if (
    techSet.has('next.js') ||
    techSet.has('react') ||
    techSet.has('vue.js') ||
    techSet.has('svelte') ||
    techSet.has('angular')
  ) {
    return 'Web Application';
  }
  if (
    techSet.has('fastapi') ||
    techSet.has('django') ||
    techSet.has('flask') ||
    techSet.has('express.js') ||
    techSet.has('spring boot') ||
    techSet.has('gin') ||
    techSet.has('axum')
  ) {
    return 'Backend / API Service';
  }
  if (techSet.has('clap') || /\b(cli|command-line|terminal|sdk|toolkit)\b/.test(text)) {
    return 'CLI / Developer Tool';
  }
  if (repo.language === 'C' || repo.language === 'C++' || repo.language === 'Rust' || techSet.has('docker')) {
    return 'Systems / Infrastructure';
  }
  return repo.language ? `${repo.language} Project` : 'Software Project';
}

export function scoreAndAnalyzeRepository(params: {
  repo: RawGitHubRepo;
  languagesBreakdown: Record<string, number>;
  inspected: InspectedRepoFiles | null;
  referenceDateMs?: number;
}): AnalyzedRepository {
  const { repo, languagesBreakdown, inspected, referenceDateMs = Date.now() } = params;

  const readmeAnalysis = extractSafeReadmeSummary(inspected?.readmeContent ?? null);
  const manifestTechs = inspected
    ? detectTechnologiesFromFiles(inspected.configFiles, inspected.rootTreePaths)
    : [];

  // Combine language bytes + manifest evidence cleanly
  const techMap = new Map<string, DetectedTechnology>();
  for (const t of manifestTechs) {
    techMap.set(t.name.toLowerCase(), t);
  }
  for (const lang of Object.keys(languagesBreakdown)) {
    if (!techMap.has(lang.toLowerCase())) {
      techMap.set(lang.toLowerCase(), {
        name: lang,
        category: 'language',
        evidence_type: 'language_bytes',
        source_file: 'GitHub /languages API',
        confidence: 0.9,
      });
    }
  }

  const detectedTechnologies = Array.from(techMap.values());

  // 1. Documentation quality (0..25)
  let docScore = 0;
  if (repo.description && repo.description.trim().length > 10) docScore += 6;
  if (readmeAnalysis.charLength >= 150) docScore += 7;
  if (readmeAnalysis.charLength >= 1000) docScore += 5;
  if (readmeAnalysis.hasHeadings) docScore += 3;
  if (readmeAnalysis.hasInstallOrUsage) docScore += 4;

  // 2. Completeness (0..20)
  let completeness = 0;
  if (repo.topics.length > 0) completeness += 4;
  if (repo.license) completeness += 5;
  if (repo.homepage && repo.homepage.trim()) completeness += 4;
  if (inspected && Object.keys(inspected.configFiles).length > 0) completeness += 4;
  if (inspected && inspected.rootTreePaths.length >= 4) completeness += 3;

  // 3. Technical evidence (0..20)
  let technicalEvidence = 0;
  if (manifestTechs.length > 0) {
    technicalEvidence += Math.min(12, manifestTechs.length * 3);
  }
  if (Object.keys(languagesBreakdown).length > 0) {
    technicalEvidence += 5;
  } else if (repo.language) {
    technicalEvidence += 3;
  }
  if (repo.size > 50) technicalEvidence += 3;

  // 4. Activity & maintenance (0..15)
  const pushedMs = Date.parse(repo.pushed_at || repo.updated_at);
  const daysSincePush = Number.isFinite(pushedMs)
    ? Math.max(0, (referenceDateMs - pushedMs) / (1000 * 60 * 60 * 24))
    : 999;
  let activity = 2;
  if (daysSincePush <= 30) activity = 15;
  else if (daysSincePush <= 90) activity = 12;
  else if (daysSincePush <= 180) activity = 9;
  else if (daysSincePush <= 365) activity = 6;
  else if (daysSincePush <= 730) activity = 4;
  if (repo.archived) activity = Math.min(activity, 5);

  // 5. Community engagement (0..10)
  const engagementRaw = Math.log10(1 + repo.stargazers_count * 2 + repo.forks_count * 3) * 4.5;
  const engagement = Math.min(10, Math.round(engagementRaw * 10) / 10);

  // 6. Tech diversity (0..10)
  const uniqueSignals = new Set([
    ...Object.keys(languagesBreakdown).map((l) => l.toLowerCase()),
    ...manifestTechs.map((t) => t.name.toLowerCase()),
  ]).size;
  const techDiversity = Math.min(10, uniqueSignals * 2);

  // Original repos are prioritized over forks & archived repos unless extraordinary community value
  let rawTotal = docScore + completeness + technicalEvidence + activity + engagement + techDiversity;
  if (repo.fork) rawTotal *= 0.65;
  if (repo.archived) rawTotal *= 0.8;

  const ranking: ProjectRankingBreakdown = {
    documentation_quality: Math.min(25, Math.round(docScore * 10) / 10),
    completeness: Math.min(20, Math.round(completeness * 10) / 10),
    technical_evidence: Math.min(20, Math.round(technicalEvidence * 10) / 10),
    activity_maintenance: Math.min(15, Math.round(activity * 10) / 10),
    community_engagement: Math.min(10, Math.round(engagement * 10) / 10),
    tech_diversity: Math.min(10, Math.round(techDiversity * 10) / 10),
    total_score: Math.min(100, Math.round(rawTotal * 10) / 10),
  };

  const highlights: string[] = [];
  if (!repo.fork) highlights.push('Original repository');
  else highlights.push('Forked repository');
  if (repo.archived) highlights.push('Archived');
  if (readmeAnalysis.charLength > 200) highlights.push('Documented README');
  if (manifestTechs.length > 0) {
    highlights.push(
      `Verified stack: ${manifestTechs
        .slice(0, 3)
        .map((t) => t.name)
        .join(', ')}`
    );
  }
  if (repo.license?.spdx_id) highlights.push(`License: ${repo.license.spdx_id}`);

  const category = classifyProjectCategory(
    repo,
    detectedTechnologies.map((t) => t.name)
  );

  return {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    html_url: repo.html_url,
    homepage: repo.homepage || null,
    description: repo.description || null,
    readme_summary: readmeAnalysis.summary,
    category,
    primary_language: repo.language,
    languages_breakdown: languagesBreakdown,
    detected_technologies: detectedTechnologies,
    topics: repo.topics ?? [],
    license: repo.license?.spdx_id || repo.license?.name || null,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    watchers_count: repo.watchers_count,
    open_issues_count: repo.open_issues_count,
    fork: repo.fork,
    archived: repo.archived,
    pushed_at: repo.pushed_at,
    updated_at: repo.updated_at,
    created_at: repo.created_at,
    inspected_files: inspected?.inspectedFileNames ?? [],
    ranking,
    highlights,
  };
}
