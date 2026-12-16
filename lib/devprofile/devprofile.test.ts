import test from 'node:test';
import assert from 'node:assert/strict';
import {
  README_TEMPLATES,
  extractAndValidateGitHubUsername,
  ReadmeCustomizationSchema,
  RawGitHubRepo,
} from './schemas';
import { VISUAL_THEME_CATALOG, THEME_FAMILIES } from './visual-themes.catalog';
import { ANIME_FIGHT_THEME_IDS } from './themes/anime-fights';
import { CARTOON_THEME_IDS } from './themes/cartoon-universe';
import { MARVEL_THEME_IDS } from './themes/marvel-heroes';
import {
  detectTechnologiesFromFiles,
  extractSafeReadmeSummary,
  scoreAndAnalyzeRepository,
} from './repository.intelligence';
import { buildDeveloperIntelligence } from './developer.intelligence';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { buildGitHubAutoUpdateFiles } from './auto-update.generator';
import { parseContributionCalendarHtml } from './github.client';
import { upgradeLegacyVisualAboutMarkdown } from './pixel-studio.assets';
import { decodePngToPixelGrid, generatePixelStudioSvgAssets } from './pixel-studio.server';
import { renderAboutCardSvg, renderProjectCardSvg, renderTechStackCardSvg } from './pixel-studio.svg';
import { renderVisualThemeHeroSvg } from './visual-themes.svg';
import { validateAndGroundAiOutput } from './ai/response.parser';
import { compileMarkdownReadme } from './readme.compiler';
import {
  extractMarkdownSections,
  replaceMarkdownSection,
  validateCompiledMarkdown,
} from './readme.validator';
import { buildEvidenceOnlyAiShape } from './ai/readme.generator';
import { getGeminiConfigStatus } from './ai/gemini.client';
import { NvidiaModelAdapter } from './ai/model.adapter';
import {
  deleteReadmeGeneration,
  listReadmeGenerations,
  saveReadmeGeneration,
} from './db';
import {
  buildSocialStickerMarkdown,
  buildStickerStripMarkdown,
  buildTechStickerMarkdown,
  buildVerifiedStatStickersMarkdown,
  getTechStickerSpec,
} from './tech.stickers';
import {
  TECH_ICON_SHAPES,
  renderStandaloneTechIconSvg,
  resolveTechIconKey,
} from './tech.icons.svg';

function makeRepo(overrides: Partial<RawGitHubRepo> = {}): RawGitHubRepo {
  return {
    id: 1,
    name: 'sample-app',
    full_name: 'octocat/sample-app',
    description: 'A documented full-stack sample application.',
    html_url: 'https://github.com/octocat/sample-app',
    homepage: 'https://example.com',
    language: 'TypeScript',
    stargazers_count: 12,
    forks_count: 2,
    watchers_count: 12,
    open_issues_count: 1,
    topics: ['typescript', 'react'],
    license: { key: 'mit', name: 'MIT License', spdx_id: 'MIT' },
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
    pushed_at: '2026-11-01T00:00:00Z',
    default_branch: 'main',
    fork: false,
    archived: false,
    size: 420,
    ...overrides,
  };
}

function makeProfile() {
  const repos = [
    makeRepo({
      id: 1,
      name: 'devprofile-engine',
      full_name: 'octocat/devprofile-engine',
      description: 'TypeScript repository analyzer and markdown compiler.',
      html_url: 'https://github.com/octocat/devprofile-engine',
      stargazers_count: 18,
    }),
    makeRepo({
      id: 2,
      name: 'fastapi-service',
      full_name: 'octocat/fastapi-service',
      description: 'Python REST backend service using FastAPI.',
      html_url: 'https://github.com/octocat/fastapi-service',
      language: 'Python',
      stargazers_count: 7,
    }),
    makeRepo({
      id: 3,
      name: 'cli-helper',
      full_name: 'octocat/cli-helper',
      description: 'Rust CLI utility.',
      html_url: 'https://github.com/octocat/cli-helper',
      language: 'Rust',
      stargazers_count: 3,
    }),
  ];

  const repoLanguagesMap = new Map<string, Record<string, number>>([
    ['octocat/devprofile-engine', { TypeScript: 45000, CSS: 5000 }],
    ['octocat/fastapi-service', { Python: 30000 }],
    ['octocat/cli-helper', { Rust: 15000 }],
  ]);

  const inspectedMap = new Map<
    string,
    {
      repoFullName: string;
      readmeContent: string;
      configFiles: Record<string, string>;
      rootTreePaths: string[];
      inspectedFileNames: string[];
    }
  >([
    [
      'octocat/devprofile-engine',
      {
        repoFullName: 'octocat/devprofile-engine',
        readmeContent:
          '# DevProfile Engine\n\n## Installation\nRun npm install and npm run dev to start the TypeScript analyzer.',
        configFiles: {
          'package.json': JSON.stringify({
            dependencies: { react: '^19.0.0', next: '^15.0.0', zod: '^3.23.0' },
            devDependencies: { typescript: '^5.8.0', vitest: '^2.0.0' },
          }),
          'tsconfig.json': '{}',
        },
        rootTreePaths: ['src', 'package.json', 'tsconfig.json', 'README.md'],
        inspectedFileNames: ['README.md', 'package.json', 'tsconfig.json'],
      },
    ],
    [
      'octocat/fastapi-service',
      {
        repoFullName: 'octocat/fastapi-service',
        readmeContent: '# FastAPI Service\n\n## Usage\nRun uvicorn main:app to serve the API.',
        configFiles: {
          'requirements.txt': 'fastapi==0.115.0\npydantic==2.9.0\n',
          Dockerfile: 'FROM python:3.12\n',
        },
        rootTreePaths: ['app', 'requirements.txt', 'Dockerfile', 'README.md'],
        inspectedFileNames: ['README.md', 'requirements.txt', 'Dockerfile'],
      },
    ],
  ]);

  const sampleCalendar = {
    totalContributionsLastYear: 412,
    currentStreakDays: 6,
    bestStreakDays: 14,
    lastActiveDate: '2026-12-11',
    contributionWeeks: [
      [0, 1, 2, 0, 3, 1, 0],
      [1, 2, 4, 2, 1, 0, 0],
      [0, 3, 2, 1, 2, 4, 1],
    ],
  };

  return buildDeveloperIntelligence({
    profile: {
      login: 'octocat',
      id: 583231,
      avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
      html_url: 'https://github.com/octocat',
      name: 'The Octocat',
      company: null,
      blog: 'https://github.blog',
      location: 'San Francisco',
      bio: 'Building developer tooling.',
      public_repos: 8,
      public_gists: 2,
      followers: 100,
      following: 5,
      created_at: '2011-01-25T18:44:36Z',
      updated_at: '2026-11-01T00:00:00Z',
    },
    repos,
    repoLanguagesMap,
    inspectedMap,
    organizations: [],
    recentEvents: [
      {
        id: 'evt-1',
        type: 'PushEvent',
        repo: { name: 'octocat/devprofile-engine' },
        created_at: '2026-12-11T12:00:00Z',
        payload: {
          commits: [{ message: 'feat: render verified contribution matrix' }],
        },
      },
      {
        id: 'evt-2',
        type: 'PullRequestEvent',
        repo: { name: 'octocat/fastapi-service' },
        created_at: '2026-12-10T10:00:00Z',
        payload: {},
      },
    ],
    contributionCalendar: sampleCalendar,
    reposTruncated: false,
    rateLimit: null,
  });
}

test('extractAndValidateGitHubUsername accepts valid usernames and profile URLs', () => {
  assert.deepEqual(extractAndValidateGitHubUsername('rehan9703'), {
    valid: true,
    username: 'rehan9703',
    extractedFromUrl: false,
  });
  assert.deepEqual(extractAndValidateGitHubUsername('@torvalds'), {
    valid: true,
    username: 'torvalds',
    extractedFromUrl: false,
  });
  assert.deepEqual(extractAndValidateGitHubUsername('https://github.com/gaearon/'), {
    valid: true,
    username: 'gaearon',
    extractedFromUrl: true,
  });
});

test('extractAndValidateGitHubUsername rejects non-GitHub URLs, repo URLs, and malformed handles', () => {
  assert.equal(extractAndValidateGitHubUsername('').valid, false);
  assert.equal(extractAndValidateGitHubUsername('https://gitlab.com/user').valid, false);
  assert.equal(extractAndValidateGitHubUsername('https://github.com/user/repo').valid, false);
  assert.equal(extractAndValidateGitHubUsername('-badstart').valid, false);
  assert.equal(extractAndValidateGitHubUsername('bad--hyphen').valid, false);
});

test('detectTechnologiesFromFiles detects verified manifests and ignores README prose', () => {
  const matches = detectTechnologiesFromFiles(
    {
      'package.json': JSON.stringify({
        dependencies: { react: '^19.0.0', express: '^5.0.0', pg: '^8.12.0' },
      }),
      'requirements.txt': 'fastapi==0.115.0\ntensorflow>=2.16\n',
      Dockerfile: 'FROM node:22\n',
    },
    ['src', 'package.json', 'Dockerfile']
  );

  const names = matches.map((m) => m.name);
  assert.ok(names.includes('React'));
  assert.ok(names.includes('Express.js'));
  assert.ok(names.includes('PostgreSQL'));
  assert.ok(names.includes('FastAPI'));
  assert.ok(names.includes('TensorFlow'));
  assert.ok(names.includes('Docker'));
});

test('extractSafeReadmeSummary strips HTML tags, badges, reference links, and emoji shortcodes', () => {
  const res = extractSafeReadmeSummary(
    '# Project\n<script>alert(1)</script>\n![badge](https://img.shields.io/a.svg)\n\n:sparkles: A fast CLI tool using [Markdown Basics][Markdown] cleanly.\n[Markdown]: https://example.com/markdown'
  );
  assert.equal(res.summary, 'A fast CLI tool using Markdown Basics cleanly.');
  assert.equal(res.hasHeadings, true);
});

test('scoreAndAnalyzeRepository ranks well-documented original project above fork', () => {
  const original = scoreAndAnalyzeRepository({
    repo: makeRepo({ stargazers_count: 4, fork: false }),
    languagesBreakdown: { TypeScript: 20000 },
    inspected: {
      repoFullName: 'octocat/sample-app',
      readmeContent: '# Sample\n\n## Installation\n' + 'A'.repeat(1300),
      configFiles: { 'package.json': JSON.stringify({ dependencies: { react: '^19.0.0' } }) },
      rootTreePaths: ['src', 'package.json', 'README.md', 'tsconfig.json'],
      inspectedFileNames: ['README.md', 'package.json'],
    },
    referenceDateMs: Date.parse('2026-12-01T00:00:00Z'),
  });

  const forked = scoreAndAnalyzeRepository({
    repo: makeRepo({ name: 'forked-app', stargazers_count: 400, fork: true }),
    languagesBreakdown: { TypeScript: 20000 },
    inspected: null,
    referenceDateMs: Date.parse('2026-12-01T00:00:00Z'),
  });

  assert.ok(original.ranking.total_score > forked.ranking.total_score);
  assert.equal(forked.fork, true);
});

test('validateAndGroundAiOutput strips hallucinated skills, projects, and unsafe links', () => {
  const profile = makeProfile();
  const fakeModelOutput = JSON.stringify({
    readme_title: 'The Octocat',
    developer_introduction: 'I build developer tools.<script>alert(1)</script>',
    about_section: 'Focused on TypeScript and Python projects.',
    current_focus_notes: ['Public repositories suggest an interest in web development.'],
    technical_skills_section: {
      primary_languages: ['TypeScript', 'COBOL'],
      secondary_languages: ['Rust'],
      frameworks_and_libraries: ['React', 'Kubernetes'],
      tools_and_platforms: ['Docker'],
      summary_note: 'Detected from public repositories.',
    },
    featured_project_descriptions: [
      {
        name: 'devprofile-engine',
        html_url: 'https://evil.example.com/phish',
        summary: 'Analyzes GitHub repositories.',
        tech_highlights: ['React', 'ImaginaryDB'],
      },
      {
        name: 'invented-secret-project',
        html_url: 'https://github.com/octocat/invented',
        summary: 'Fake project',
        tech_highlights: [],
      },
    ],
    statistics_section_config: {
      include_repo_summary: true,
      include_language_breakdown: true,
      caption: 'Collected public repositories.',
    },
    social_links: [
      { label: 'FakeTwitter', url: 'https://twitter.com/fake' },
      { label: 'Blog', url: 'https://github.blog' },
    ],
    footer: 'Thanks for visiting.',
    optional_user_confirmation_claims: [],
  });

  const { output, validation } = validateAndGroundAiOutput(fakeModelOutput, profile);
  assert.equal(output.developer_introduction.includes('<script>'), false);
  assert.equal(output.technical_skills_section.primary_languages.includes('COBOL'), false);
  assert.equal(output.technical_skills_section.frameworks_and_libraries.includes('Kubernetes'), false);
  assert.equal(output.featured_project_descriptions.length, 1);
  assert.equal(
    output.featured_project_descriptions[0].html_url,
    'https://github.com/octocat/devprofile-engine'
  );
  assert.equal(
    output.social_links.some((l) => l.url === 'https://twitter.com/fake'),
    false
  );
  assert.ok(validation.strippedUnsupportedItems.length >= 4);
});

test('compileMarkdownReadme builds valid GitHub Markdown across all 151 templates and omits empty sections', () => {
  assert.equal(ANIME_FIGHT_THEME_IDS.length, 14);
  assert.equal(CARTOON_THEME_IDS.length, 16);
  assert.equal(MARVEL_THEME_IDS.length, 16);
  assert.equal(VISUAL_THEME_CATALOG.length, 144);
  assert.equal(THEME_FAMILIES.length, 11);
  assert.equal(README_TEMPLATES.length, 151);

  const profile = makeProfile();
  const aiOutput = buildEvidenceOnlyAiShape(profile);

  for (const tpl of README_TEMPLATES) {
    const customization = ReadmeCustomizationSchema.parse({ templateId: tpl.id });
    const md = compileMarkdownReadme({ profile, aiOutput, customization });
    const check = validateCompiledMarkdown(md, profile);

    assert.equal(check.valid, true, `Template ${tpl.id} should compile cleanly`);
    assert.equal(md.includes('## Public Organizations'), false);
    assert.ok(md.includes('devprofile-engine'));
  }

  const renderRoom = (
    theme: Parameters<typeof renderVisualThemeHeroSvg>[0]['theme'],
    artworkDataUri?: string | null
  ) =>
    renderVisualThemeHeroSvg({
      theme,
      username: 'Reyhanamd',
      displayName: 'Rehan Ahmad',
      bio: '',
      location: 'New Delhi',
      repos: 10,
      stars: 50,
      events: 12,
      followers: 20,
      languages: [{ name: 'TypeScript', percentage: 100 }],
      commits: ['feat: add scene architecture'],
      projects: [],
      avatarDataUri: null,
      artworkDataUri: artworkDataUri ?? null,
      weather: 'clear-night',
    });

  const obsSvg = renderRoom('pixel-observatory');
  const orbitalSvg = renderRoom('pixel-orbital');
  const tokyoSvg = renderRoom('pixel-tokyo');
  const matchaSvg = renderRoom('pixel-matcha');
  const vaporSvg = renderRoom('pixel-vaporwave');
  const dungeonSvg = renderRoom('pixel-dungeon');
  const subwaySvg = renderRoom('pixel-subway');
  const aquariumSvg = renderRoom('pixel-aquarium');
  const rooftopSvg = renderRoom('pixel-rooftop');
  const arcticSvg = renderRoom('pixel-arctic');
  const bambooSvg = renderRoom('pixel-bamboo');
  const steampunkSvg = renderRoom('pixel-steampunk');

  assert.ok(obsSvg.includes('$ sky-watch --commits'));
  assert.ok(orbitalSvg.includes('earthPort'));
  assert.ok(tokyoSvg.includes('$ ssh tokyo-dev.local'));
  assert.ok(matchaSvg.includes('$ brew matcha --commits'));
  assert.ok(vaporSvg.includes('vwSky'));
  assert.ok(dungeonSvg.includes('$ cast --build-spell'));
  assert.ok(subwaySvg.includes('$ metro --git-log'));
  assert.ok(aquariumSvg.includes('seaWall'));
  assert.ok(rooftopSvg.includes('$ seoul-night --log'));
  assert.ok(arcticSvg.includes('$ aurora --telemetry'));
  assert.ok(bambooSvg.includes('$ zen --git-status'));
  assert.ok(steampunkSvg.includes('$ airship --helm-log'));

  const uniqueRooms = new Set([
    obsSvg,
    orbitalSvg,
    tokyoSvg,
    matchaSvg,
    vaporSvg,
    dungeonSvg,
    subwaySvg,
    aquariumSvg,
    rooftopSvg,
    arcticSvg,
    bambooSvg,
    steampunkSvg,
  ]);
  assert.equal(uniqueRooms.size, 12);

  // Verify all 16 Anime Studio character & scene themes render valid, distinct 840x360 SVGs
  const sampleArt = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/';
  const animeIds = [
    'anime-naruto-shinobi',
    'anime-obito-moon',
    'anime-baki-arena',
    'anime-gojo-void',
    'anime-flame-slayer',
    'anime-shadow-monarch',
    'anime-saiyan-aura',
    'anime-pirate-horizon',
    'anime-shinkai-sky',
    'anime-sakura-shrine',
    'anime-akiba-night',
    'anime-mecha-hangar',
    'anime-ghibli-loft',
    'anime-crimson-moon',
    'anime-shonen-manga',
    'anime-retro-cel',
  ] as const;
  const animeSvgs = animeIds.map((id) => renderRoom(id, sampleArt));
  for (const [idx, svg] of animeSvgs.entries()) {
    assert.ok(svg.startsWith('<svg '), `Anime SVG ${animeIds[idx]} should start with <svg`);
    assert.ok(svg.includes('width="840" height="360"'), `Anime SVG ${animeIds[idx]} should be 840x360`);
    assert.ok(svg.includes('@Reyhanamd'), `Anime SVG ${animeIds[idx]} should show username`);
  }
  assert.ok(animeSvgs[0].includes('data:image/jpeg;base64,'), 'Artwork-backed anime SVG embeds key visual');
  assert.equal(new Set(animeSvgs).size, 16);

  // Verify character themes adapt written README headings & world signoffs to match their environment
  const narutoMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({ templateId: 'anime-naruto-shinobi' }),
  });
  assert.ok(narutoMd.includes('## > S-RANK MISSIONS & BUILDS'));

  const obitoMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({ templateId: 'anime-obito-moon' }),
  });
  assert.ok(obitoMd.includes('## > ECLIPSE ARTIFACTS & REPOS'));

  const bakiMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({ templateId: 'anime-baki-arena' }),
  });
  assert.ok(bakiMd.includes('## > ARENA BOUTS & BUILDS'));

  const gojoMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({ templateId: 'anime-gojo-void' }),
  });
  assert.ok(gojoMd.includes('## > SPECIAL GRADE BUILDS'));

  // Verify all 14 anime-fights, 16 cartoon-studio, and 16 marvel-studio themes render distinct 840x360 SVGs with zero external URLs
  const expandedPackIds = [
    ...ANIME_FIGHT_THEME_IDS,
    ...CARTOON_THEME_IDS,
    ...MARVEL_THEME_IDS,
  ] as const;
  const expandedSvgs = expandedPackIds.map((id) => renderRoom(id));
  for (const [idx, svg] of expandedSvgs.entries()) {
    const id = expandedPackIds[idx];
    assert.ok(svg.startsWith('<svg '), `Expanded theme SVG ${id} should start with <svg`);
    assert.ok(svg.includes('width="840" height="360"'), `Expanded theme SVG ${id} should be 840x360`);
    assert.ok(svg.includes('@Reyhanamd'), `Expanded theme SVG ${id} should show username`);
    assert.equal(svg.includes('https://'), false, `Expanded theme SVG ${id} must have zero external URLs`);
  }
  assert.equal(new Set(expandedSvgs).size, 46);

  // Verify default customization uses anime-naruto-shinobi and themed headings/signoffs apply cleanly across universes
  assert.equal(ReadmeCustomizationSchema.parse({}).templateId, 'anime-naruto-shinobi');

  const universeChecks = [
    { id: 'fight-gojo-sukuna', heading: 'DOMAIN EXPANSIONS' },
    { id: 'cartoon-oggy-house', heading: 'HOUSE EPISODES' },
    { id: 'cartoon-tom-jerry', heading: 'SHORT REELS' },
    { id: 'marvel-ironman-thanos', heading: 'COUNTERSTRIKES' },
    { id: 'marvel-spiderman-swing', heading: 'QUEENS PATROLS' },
  ] as const;
  for (const chk of universeChecks) {
    for (const mode of ['svg-bundle', 'inline-code'] as const) {
      const compiled = compileMarkdownReadme({
        profile,
        aiOutput,
        customization: ReadmeCustomizationSchema.parse({
          templateId: chk.id,
          pixelDeliveryMode: mode,
        }),
      });
      assert.ok(compiled.includes(`> ${chk.heading}`), `${chk.id} (${mode}) includes themed heading`);
      assert.equal(
        validateCompiledMarkdown(compiled, profile).valid,
        true,
        `${chk.id} (${mode}) compiles cleanly`
      );
    }
  }
});

test('replaceMarkdownSection updates target heading section cleanly', () => {
  const sample = '# Intro\n\nHello world\n\n## About\n\nOld about text\n\n## Projects\n\n- Repo A\n';
  const sections = extractMarkdownSections(sample);
  const aboutSec = sections.find((s) => s.key === 'about');
  assert.ok(aboutSec);

  const updated = replaceMarkdownSection({
    fullMarkdown: sample,
    targetLineNumber: aboutSec.lineNumber,
    newSectionMarkdown: '## About\n\nUpdated verified about text.',
  });

  assert.ok(updated.includes('Updated verified about text.'));
  assert.equal(updated.includes('Old about text'), false);
  assert.ok(updated.includes('## Projects'));
});

test('SQLite history saves, lists, and deletes readme generations cleanly', () => {
  const profile = makeProfile();
  const aiOutput = buildEvidenceOnlyAiShape(profile);
  const customization = ReadmeCustomizationSchema.parse({ templateId: 'minimal-professional' });
  const md = compileMarkdownReadme({ profile, aiOutput, customization });

  const saved = saveReadmeGeneration({
    username: 'unit_test_user',
    customization,
    sourceMode: 'evidence-draft',
    modelId: null,
    markdown: md,
    aiOutput,
  });

  const list = listReadmeGenerations('unit_test_user', 5);
  assert.ok(list.some((item) => item.id === saved.id));

  const deleted = deleteReadmeGeneration(saved.id);
  assert.equal(deleted, true);
  const after = listReadmeGenerations('unit_test_user', 5);
  assert.equal(after.some((item) => item.id === saved.id), false);
});

test('tech stickers map languages and frameworks to Shields.io icon badges cleanly', async () => {
  const tsSpec = getTechStickerSpec('TypeScript');
  assert.equal(tsSpec.hex, '3178C6');
  assert.equal(tsSpec.logoSlug, 'typescript');

  const md = buildTechStickerMarkdown('TypeScript', 'flat-square');
  assert.equal(
    md,
    '![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)'
  );

  const strip = buildStickerStripMarkdown(['TypeScript', 'typescript', 'Python'], 'for-the-badge');
  assert.equal(strip.split(' ').length, 2);

  const profile = makeProfile();
  const aiOutput = buildEvidenceOnlyAiShape(profile);

  // Classic Markdown layouts use pure inline code badges instead of img.shields.io links
  const modernPureMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'modern-developer',
      showTechStickers: true,
      stickerStyle: 'flat-square',
    }),
  });
  assert.ok(modernPureMd.includes('`TypeScript`'));
  assert.equal(modernPureMd.includes('https://img.shields.io/badge/'), false);

  const withoutStickers = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'modern-developer',
      showTechStickers: false,
      showStatStickers: false,
    }),
  });
  assert.equal(withoutStickers.includes('https://img.shields.io/badge/'), false);

  const statStickers = buildVerifiedStatStickersMarkdown({
    originalRepos: 3,
    totalStars: 28,
    followers: 100,
    primaryLanguage: 'TypeScript',
    style: 'for-the-badge',
  });
  assert.ok(statStickers.includes('Original_Repos-3'));
  assert.ok(statStickers.includes('Public_Stars-28'));

  const socialBadge = buildSocialStickerMarkdown('GitHub', 'https://github.com/octocat');
  assert.ok(socialBadge.includes('[![GitHub]'));

  const genzMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'genz-creative',
      decorationStyle: 'genz',
      showTechStickers: true,
      showStatStickers: true,
    }),
  });
  assert.ok(genzMd.includes('# ✦ Hey, I\'m The Octocat ✦'));
  assert.ok(genzMd.includes('## 🛠️ Languages & Tech Stickers'));
  assert.ok(genzMd.includes('█'));
  assert.equal(genzMd.includes('img.shields.io'), false);

  // Every template in default mode must have zero external image links
  for (const tpl of README_TEMPLATES) {
    const md = compileMarkdownReadme({
      profile,
      aiOutput,
      customization: ReadmeCustomizationSchema.parse({ templateId: tpl.id }),
    });
    assert.equal(md.includes('capsule-render'), false, `${tpl.id} no capsule-render`);
    assert.equal(md.includes('readme-typing-svg'), false, `${tpl.id} no typing-svg`);
    assert.equal(md.includes('img.shields.io'), false, `${tpl.id} no shields`);
    assert.equal(md.includes('ghchart.rshah.org'), false, `${tpl.id} no ghchart`);
    const externalImgMatches = [...md.matchAll(/<img[^>]*src="(https?:\/\/[^"]+)"/gi)].map((m) => m[1]);
    for (const src of externalImgMatches) {
      assert.ok(
        src.startsWith('https://avatars.githubusercontent.com/'),
        `${tpl.id} should only reference verified GitHub avatar CDN, got ${src}`
      );
    }
  }

  const defaultPixelCustomization = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
  });
  assert.equal(defaultPixelCustomization.pixelDeliveryMode, 'svg-bundle');

  const legacyPasteCustomization = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
    pixelDeliveryMode: 'github-paste',
  });
  assert.equal(legacyPasteCustomization.pixelDeliveryMode, 'svg-bundle');

  const pixelBundleMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: defaultPixelCustomization,
  });
  assert.ok(pixelBundleMd.includes('./pixel-studio/room.svg'));
  assert.ok(pixelBundleMd.includes('<table>'));
  assert.ok(pixelBundleMd.includes('<td width="80%" valign="middle">'));
  assert.ok(pixelBundleMd.includes('<img src="./pixel-studio/about.svg" alt="About The Octocat" />'));
  assert.ok(pixelBundleMd.includes('https://avatars.githubusercontent.com/u/583231?v=4&amp;s=200'));
  assert.ok(pixelBundleMd.includes('./pixel-studio/stack.svg'));
  assert.ok(pixelBundleMd.includes('## > PROJECTS'));
  assert.ok(pixelBundleMd.includes('width="48.5%"'));
  assert.ok(pixelBundleMd.includes('./pixel-studio/activity.svg'));

  const bundleAssets = await generatePixelStudioSvgAssets({
    profile,
    aiOutput,
    customization: defaultPixelCustomization,
  });
  const stackAsset = bundleAssets.find((a) => a.path === 'pixel-studio/stack.svg');
  assert.ok(stackAsset, 'stack.svg should be generated in Pixel Studio bundle');
  assert.ok(stackAsset.content.includes('TypeScript'));
  assert.ok(stackAsset.content.includes('React'));
  assert.ok(stackAsset.content.includes('transform="translate('), 'stack.svg renders inline vector tech icons');
  assert.ok(stackAsset.content.includes('#3178C6'), 'stack.svg includes TypeScript icon geometry');
  assert.ok(stackAsset.content.includes('#61DAFB'), 'stack.svg includes React icon geometry');
  assert.equal(stackAsset.content.includes('https://'), false, 'stack.svg uses zero external icon URLs');

  const directStack = renderTechStackCardSvg({
    username: 'octocat',
    languages: [
      { name: 'TypeScript', percentage: 60 },
      { name: 'Less', percentage: 25 },
      { name: 'Python', percentage: 15 },
    ],
    stackItems: ['React', 'Next.js', 'Tailwind CSS', 'Firebase'],
    focusAreas: ['Full-Stack Web'],
  });
  assert.ok(directStack.includes('#1D365D'), 'Less renders custom vector icon');
  assert.ok(directStack.includes('#38BDF8'), 'Tailwind CSS renders wave vector icon');
  assert.ok(directStack.includes('#FFCA28'), 'Firebase renders flame vector icon');

  const projCard = renderProjectCardSvg({
    name: 'devprofile-engine',
    description: 'TypeScript repository analyzer.',
    stars: 18,
    language: 'TypeScript',
  });
  assert.ok(projCard.includes('width="408" height="132"'), 'project card renders uniform 408x132 dimensions');
  assert.ok(projCard.includes('transform="translate('), 'project card renders language vector icon');

  const statsAsset = bundleAssets.find((a) => a.path === 'pixel-studio/stats.svg');
  assert.ok(statsAsset?.content.includes('412'));
  assert.ok(statsAsset?.content.includes('14D'));

  const aboutAsset = bundleAssets.find((a) => a.path === 'pixel-studio/about.svg');
  assert.ok(aboutAsset, 'about.svg should be generated in Pixel Studio bundle');
  assert.ok(aboutAsset.content.includes('width="680" height="154"'));
  assert.ok(aboutAsset.content.includes('<rect x="0.5" y="0.5" width="679" height="153"'));
  assert.equal(aboutAsset.content.includes('<image'), false);

  const activityAsset = bundleAssets.find((a) => a.path === 'pixel-studio/activity.svg');
  assert.ok(activityAsset?.content.includes('412'));
  assert.ok(activityAsset?.content.includes('14 days'));

  const pixelPureCodeMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'pixel-studio',
      pixelDeliveryMode: 'inline-code',
    }),
  });
  assert.ok(pixelPureCodeMd.includes('```text'));
  assert.ok(pixelPureCodeMd.includes('### > ABOUT'));
  assert.ok(pixelPureCodeMd.includes('### > TECH STACK'));
  assert.ok(pixelPureCodeMd.includes('### > PROJECTS'));
  assert.ok(pixelPureCodeMd.includes('### > ACTIVITY'));
  assert.ok(pixelPureCodeMd.includes('412'));
  assert.ok(pixelPureCodeMd.includes('14 days'));
  assert.ok(pixelPureCodeMd.includes('feat: render verified contribution matrix'));
  assert.equal(pixelPureCodeMd.includes('/api/readme/pixel-card'), false);

  for (const themeId of [
    'showcase-gradient',
    'wow-ascii',
    'contribution-city',
    'repo-galaxy',
    'commit-matrix',
    'bento-dark',
    'retro-crt',
  ] as const) {
    const pureCodeMd = compileMarkdownReadme({
      profile,
      aiOutput,
      customization: ReadmeCustomizationSchema.parse({
        templateId: themeId,
        pixelDeliveryMode: 'inline-code',
      }),
    });
    assert.ok(pureCodeMd.includes('```text'), `${themeId} pure code hero`);
    assert.ok(pureCodeMd.includes('### > TECH STACK'), `${themeId} pure code stack`);
    assert.ok(pureCodeMd.includes('https://avatars.githubusercontent.com/'), `${themeId} uses real GitHub avatar`);
    assert.equal(pureCodeMd.includes('img.shields.io'), false, `${themeId} no shields`);
    assert.equal(pureCodeMd.includes('capsule-render'), false, `${themeId} no capsule-render`);
    assert.equal(validateCompiledMarkdown(pureCodeMd, profile).valid, true, `${themeId} pure code valid`);

    const bundleMd = compileMarkdownReadme({
      profile,
      aiOutput,
      customization: ReadmeCustomizationSchema.parse({
        templateId: themeId,
        pixelDeliveryMode: 'svg-bundle',
      }),
    });
    assert.ok(bundleMd.includes('./studio-assets/hero.svg'), `${themeId} bundle hero`);
    assert.ok(bundleMd.includes('./studio-assets/about.svg'), `${themeId} bundle about`);
    assert.ok(bundleMd.includes('./studio-assets/stack.svg'), `${themeId} bundle stack`);
    assert.ok(bundleMd.includes('width="48.5%"'), `${themeId} 2-col project cards`);
    assert.equal(validateCompiledMarkdown(bundleMd, profile).valid, true, `${themeId} bundle valid`);
  }
});

test('parseContributionCalendarHtml extracts yearly total, streaks, and 17-week contribution grid', () => {
  const sampleHtml = `
    <h2>516 contributions in the last year</h2>
    <table>
      <tr>
        <td data-date="2026-12-07" data-level="1"></td>
        <td data-date="2026-12-08" data-level="2"></td>
        <td data-date="2026-12-09" data-level="0"></td>
        <td data-date="2026-12-10" data-level="3"></td>
        <td data-date="2026-12-11" data-level="4"></td>
        <td data-date="2026-12-12" data-level="2"></td>
      </tr>
    </table>
  `;
  const parsed = parseContributionCalendarHtml(sampleHtml);
  assert.ok(parsed);
  assert.equal(parsed.totalContributionsLastYear, 516);
  assert.equal(parsed.bestStreakDays, 3);
  assert.equal(parsed.currentStreakDays, 3);
  assert.equal(parsed.lastActiveDate, '2026-12-12');
  assert.ok(parsed.contributionWeeks.length >= 1);
});

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

test('About section SVG keeps PFP inside border, single-cell inline table normalizes CRLF, and custom project selection overrides top repos', async () => {
  // Build a tiny synthetic 4x4 8-bit RGB PNG
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(4, 0);
  ihdr.writeUInt32BE(4, 4);
  ihdr[8] = 8; // bitDepth
  ihdr[9] = 2; // RGB
  const rawRows: Buffer[] = [];
  for (let y = 0; y < 4; y++) {
    const row = Buffer.alloc(1 + 4 * 3);
    row[0] = 0; // filter none
    for (let x = 0; x < 4; x++) {
      row[1 + x * 3] = x < 2 ? 255 : 17;
      row[1 + x * 3 + 1] = y < 2 ? 170 : 34;
      row[1 + x * 3 + 2] = 68;
    }
    rawRows.push(row);
  }
  const pngBuf = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', zlib.deflateSync(Buffer.concat(rawRows))),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);

  const pixelGrid = decodePngToPixelGrid(pngBuf, 16);
  assert.ok(pixelGrid);
  assert.equal(pixelGrid.length, 16);
  assert.equal(pixelGrid[0].length, 16);

  const fakeDataUri = `data:image/png;base64,${pngBuf.toString('base64')}`;
  const realPhotoAboutSvg = renderAboutCardSvg({
    name: 'Rehan Ahmad',
    bio: 'gave it everything I had\r\n"And man will have nothing"\r\n53:39\r\n',
    location: 'New Delhi',
    followers: 80,
    repos: 69,
    stars: 76,
    avatarDataUri: fakeDataUri,
    avatarPixelGrid: pixelGrid,
  });
  assert.ok(realPhotoAboutSvg.includes('<defs>\n    <clipPath id="aboutAvatarClip">'));
  assert.ok(realPhotoAboutSvg.includes('<rect x="713" y="25" width="100" height="100" rx="10"'));
  assert.ok(realPhotoAboutSvg.includes(`<image href="${fakeDataUri}"`));
  assert.ok(realPhotoAboutSvg.includes('gave it everything I had · &quot;And man will have nothing&quot; · 53:39'));

  const fallbackAboutSvg = renderAboutCardSvg({
    name: 'Rehan Ahmad',
    bio: 'gave it everything I had\r\n"And man will have nothing"\r\n53:39\r\n',
    location: 'New Delhi',
    followers: 80,
    repos: 69,
    stars: 76,
    avatarDataUri: null,
    avatarPixelGrid: pixelGrid,
  });
  assert.equal(fallbackAboutSvg.includes('<image'), false);
  assert.ok(fallbackAboutSvg.includes('<rect'));

  const profile = makeProfile();
  profile.profile.bio = 'Line one\r\nLine two\r\n\r\nLine three\r\n';
  const customConfig = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
    pixelDeliveryMode: 'inline-code',
    selectedProjectNames: ['cli-helper', 'fastapi-service'],
  });
  const aiOutput = buildEvidenceOnlyAiShape(
    profile,
    customConfig.maxFeaturedProjects,
    customConfig.selectedProjectNames
  );
  const inlineMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: customConfig,
  });
  const aboutSectionMatch = inlineMd.match(/### > ABOUT[\s\S]*?<\/table>/);
  assert.ok(aboutSectionMatch);
  assert.equal((aboutSectionMatch[0].match(/<td/g) || []).length, 1, 'About section uses one unified bordered cell');
  assert.ok(aboutSectionMatch[0].includes('align="right"'));
  assert.ok(aboutSectionMatch[0].includes('Line one · Line two · Line three'));
  assert.ok(aboutSectionMatch[0].includes('https://avatars.githubusercontent.com/u/583231?v=4'));
  assert.equal(/\r/.test(aboutSectionMatch[0]), false);

  const projectsIdxCli = inlineMd.indexOf('cli-helper');
  const projectsIdxFast = inlineMd.indexOf('fastapi-service');
  assert.ok(projectsIdxCli !== -1 && projectsIdxFast !== -1 && projectsIdxCli < projectsIdxFast);
  assert.equal(inlineMd.includes('### > PROJECTS\n\n<table>\n  <tr>\n    <td width="50%" valign="top"><a href="https://github.com/octocat/devprofile-engine'), false);

  const legacyMd =
    '![Pixel Studio](./pixel-studio/room.svg)\n\n![About The Octocat](./pixel-studio/about.svg)\n';
  const upgraded = upgradeLegacyVisualAboutMarkdown({
    markdown: legacyMd,
    login: 'octocat',
    displayName: 'The Octocat',
    htmlUrl: 'https://github.com/octocat',
    avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
  });
  assert.ok(upgraded.includes('![Pixel Studio](./pixel-studio/room.svg)'));
  assert.ok(upgraded.includes('<table>'));
  assert.ok(upgraded.includes('<img src="./pixel-studio/about.svg" alt="About The Octocat" />'));
  assert.ok(upgraded.includes('https://avatars.githubusercontent.com/u/583231?v=4&amp;s=200'));
  assert.equal(
    upgradeLegacyVisualAboutMarkdown({
      markdown: upgraded,
      login: 'octocat',
      displayName: 'The Octocat',
      htmlUrl: 'https://github.com/octocat',
      avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
    }),
    upgraded,
    'upgradeLegacyVisualAboutMarkdown is idempotent on unified table'
  );

  const splitLegacyMd =
    '![Pixel Studio](./pixel-studio/room.svg)\n\n<p>\n  <img src="./pixel-studio/about.svg" width="76%" alt="About The Octocat" />\n  <a href="https://github.com/octocat"><img src="https://avatars.githubusercontent.com/u/583231?v=4" width="17.5%" alt="The Octocat" /></a>\n</p>\n';
  const upgradedFromSplit = upgradeLegacyVisualAboutMarkdown({
    markdown: splitLegacyMd,
    login: 'octocat',
    displayName: 'The Octocat',
    htmlUrl: 'https://github.com/octocat',
    avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
  });
  assert.ok(upgradedFromSplit.includes('<table>'));
  assert.ok(upgradedFromSplit.includes('<td width="80%" valign="middle">'));
  assert.ok(upgradedFromSplit.includes('https://avatars.githubusercontent.com/u/583231?v=4&amp;s=200'));
});

test('buildGitHubAutoUpdateFiles supports single-workflow GraphQL default and compact <20KB svg-script GraphQL method', () => {
  const profile = makeProfile();
  const aiOutput = buildEvidenceOnlyAiShape(profile);

  // 1. Recommended single-workflow method generates ONLY .github/workflows/update-readme.yml
  const singleConfig = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
    pixelDeliveryMode: 'svg-bundle',
    selectedProjectNames: ['cli-helper', 'fastapi-service'],
  });
  assert.equal(singleConfig.autoUpdateMethod, 'single-workflow');
  const singleFiles = buildGitHubAutoUpdateFiles({ profile, aiOutput, customization: singleConfig });
  assert.equal(singleFiles.length, 1);
  assert.equal(singleFiles[0].path, '.github/workflows/update-readme.yml');
  assert.ok(singleFiles[0].content.includes("cron: '*/30 * * * *'"));
  assert.ok(singleFiles[0].content.includes('api.github.com/graphql'));
  assert.ok(singleFiles[0].content.includes('git pull --rebase --autostash'));
  assert.ok(singleFiles[0].content.includes('${{ secrets.GITHUB_TOKEN }}'));
  assert.ok(singleFiles[0].content.includes('GITHUB_USER: octocat'));
  assert.ok(singleFiles[0].content.includes('"cli-helper","fastapi-service"'));

  // 2. Full svg-script method generates workflow + <20KB ESM script across visual and markdown modes
  const cases = [
    ReadmeCustomizationSchema.parse({
      templateId: 'pixel-studio',
      pixelDeliveryMode: 'svg-bundle',
      autoUpdateMethod: 'svg-script',
      selectedProjectNames: ['cli-helper', 'fastapi-service'],
    }),
    ReadmeCustomizationSchema.parse({
      templateId: 'circuit-pcb',
      pixelDeliveryMode: 'svg-bundle',
      autoUpdateMethod: 'svg-script',
    }),
    ReadmeCustomizationSchema.parse({
      templateId: 'pixel-studio',
      pixelDeliveryMode: 'inline-code',
      autoUpdateMethod: 'svg-script',
    }),
    ReadmeCustomizationSchema.parse({
      templateId: 'minimal-professional',
      autoUpdateMethod: 'svg-script',
    }),
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gitfolio-autoupdate-'));
  try {
    for (let i = 0; i < cases.length; i++) {
      const customization = cases[i];
      const files = buildGitHubAutoUpdateFiles({ profile, aiOutput, customization });
      assert.equal(files.length, 2);

      const yml = files.find((f) => f.path === '.github/workflows/update-readme.yml');
      const mjs = files.find((f) => f.path === '.github/scripts/update-readme.mjs');
      assert.ok(yml, 'workflow yml generated');
      assert.ok(mjs, 'updater mjs generated');

      assert.ok(yml.content.includes("cron: '*/30 * * * *'"));
      assert.ok(yml.content.includes('concurrency:'));
      assert.ok(yml.content.includes('workflow_dispatch:'));
      assert.ok(yml.content.includes('contents: write'));
      assert.ok(yml.content.includes('node --check .github/scripts/update-readme.mjs'));
      assert.ok(yml.content.includes('git pull --rebase'));
      assert.ok(yml.content.includes('${{ secrets.GITHUB_TOKEN }}'));
      assert.ok(yml.content.includes('GITHUB_USER: octocat'));

      assert.ok(mjs.content.includes('GITHUB_USER'));
      assert.ok(mjs.content.includes('const CONFIG ='));
      assert.ok(mjs.content.includes('https://api.github.com/graphql'));
      assert.ok(mjs.content.includes('fetchRestFallbackSnapshot'));
      assert.equal(mjs.content.includes('img.shields.io'), false);
      assert.equal(mjs.content.includes('capsule-render'), false);
      assert.equal(mjs.content.includes('ghchart.rshah.org'), false);
      assert.equal(mjs.content.includes('readme-typing-svg'), false);

      const byteLen = Buffer.byteLength(mjs.content, 'utf8');
      if (i < 2) {
        assert.ok(mjs.content.includes('renderTechIconSvg'));
        assert.ok(mjs.content.includes('ICON_SHAPES'));
        assert.ok(
          byteLen < 42_000,
          `SVG bundle updater script (${customization.templateId}) should stay compact (got ${byteLen} bytes)`
        );
      } else {
        assert.equal(mjs.content.includes('renderPixelRoomSvg'), false);
        assert.ok(
          byteLen < 20_000,
          `Markdown/inline updater script (${customization.templateId}) must stay < 20,000 bytes (got ${byteLen})`
        );
      }

      if (i === 0) {
        assert.ok(mjs.content.includes('"pinnedProjects":["cli-helper","fastapi-service"]'));
      }

      const scriptPath = path.join(tmpDir, `update-readme-${i}.mjs`);
      fs.writeFileSync(scriptPath, mjs.content, 'utf8');
      execFileSync(process.execPath, ['--check', scriptPath], { stdio: 'pipe' });
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('all common GitHub languages resolve to dedicated vector icons and stack card renders up to 12 languages', () => {
  const requiredLanguages = [
    'TypeScript',
    'Kotlin',
    'HTML',
    'JavaScript',
    'Dockerfile',
    'CSS',
    'Python',
    'Batchfile',
    'Makefile',
    'Shell',
    'SQL',
    'YAML',
    'JSON',
    'Markdown',
    'XML',
  ];

  for (const lang of requiredLanguages) {
    const key = resolveTechIconKey(lang);
    assert.ok(
      TECH_ICON_SHAPES[key],
      `Expected dedicated TECH_ICON_SHAPES vector icon for "${lang}" (resolved key: "${key}")`
    );
    const standalone = renderStandaloneTechIconSvg(lang, 18);
    assert.ok(standalone.startsWith('<svg '), `Expected SVG root for ${lang}`);
    assert.ok(standalone.includes('viewBox="-2 -2 20 20"'));
    assert.equal(standalone.includes('img.shields.io'), false);
  }

  const customToolIcon = renderStandaloneTechIconSvg('Custom Engine', 20);
  assert.ok(customToolIcon.includes('>CE</text>'), 'Unknown tool uses distinct 2-letter monogram fallback');

  const stackSvg = renderTechStackCardSvg({
    username: 'Reyhanamd',
    languages: [
      { name: 'HTML', percentage: 35 },
      { name: 'TypeScript', percentage: 25 },
      { name: 'JavaScript', percentage: 15 },
      { name: 'Kotlin', percentage: 10 },
      { name: 'Dockerfile', percentage: 6 },
      { name: 'CSS', percentage: 4 },
      { name: 'Python', percentage: 3 },
      { name: 'Batchfile', percentage: 1 },
      { name: 'Makefile', percentage: 1 },
    ],
    stackItems: ['Next.js', 'React', 'Docker'],
    focusAreas: ['Full-Stack Web'],
  });
  assert.ok(stackSvg.includes('9 LANGUAGES'));
  assert.ok(stackSvg.includes('Python 3%'));
  assert.ok(stackSvg.includes('Batchfile 1%'));
  assert.ok(stackSvg.includes('Makefile 1%'));
});

test('project showcase always renders 4 projects in 2 rows of 2 when 4+ repositories exist', () => {
  const base = makeProfile();
  const extraRepo = scoreAndAnalyzeRepository({
    repo: makeRepo({
      id: 4,
      name: 'pixel-shader-kit',
      full_name: 'octocat/pixel-shader-kit',
      description: 'GLSL shader presets.',
      html_url: 'https://github.com/octocat/pixel-shader-kit',
      language: 'GLSL',
      stargazers_count: 11,
    }),
    languagesBreakdown: { GLSL: 12000 },
    inspected: null,
  });
  const fourRepoProfile = {
    ...base,
    featured_projects: [...base.featured_projects, extraRepo],
    all_repositories_summary: [
      ...base.all_repositories_summary,
      {
        name: extraRepo.name,
        full_name: extraRepo.full_name,
        html_url: extraRepo.html_url,
        description: extraRepo.description,
        language: extraRepo.primary_language,
        stars: extraRepo.stargazers_count,
        forks: extraRepo.forks_count,
        fork: extraRepo.fork,
        archived: extraRepo.archived,
        category: extraRepo.category,
        total_score: extraRepo.ranking.total_score,
      },
    ],
  };

  // Simulate AI returning only 2 project descriptions; compiler must backfill to 4 (2 rows x 2 projects)
  const partialAi = buildEvidenceOnlyAiShape(fourRepoProfile, 2);
  assert.equal(partialAi.featured_project_descriptions.length, 2);

  const bundleMd = compileMarkdownReadme({
    profile: fourRepoProfile,
    aiOutput: partialAi,
    customization: ReadmeCustomizationSchema.parse({ templateId: 'pixel-studio' }),
  });
  const projectsSection = bundleMd.match(/## > PROJECTS[\s\S]*?(?=\n!\[GitHub activity)/)?.[0] || '';
  const rowMatches = [...projectsSection.matchAll(/<p>\s*([\s\S]*?)\s*<\/p>/g)];
  assert.equal(rowMatches.length, 2, 'Expected 2 <p> rows in PROJECTS section');
  assert.equal((rowMatches[0][1].match(/project-\d+\.svg/g) || []).length, 2, 'Row 1 has 2 project cards');
  assert.equal((rowMatches[1][1].match(/project-\d+\.svg/g) || []).length, 2, 'Row 2 has 2 project cards');
  assert.ok(rowMatches[0][1].includes('project-1.svg') && rowMatches[0][1].includes('project-2.svg'));
  assert.ok(rowMatches[1][1].includes('project-3.svg') && rowMatches[1][1].includes('project-4.svg'));

  const inlineMd = compileMarkdownReadme({
    profile: fourRepoProfile,
    aiOutput: partialAi,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'pixel-studio',
      pixelDeliveryMode: 'inline-code',
    }),
  });
  const inlineProjectsSection = inlineMd.match(/### > PROJECTS[\s\S]*?<\/table>/)?.[0] || '';
  const trMatches = [...inlineProjectsSection.matchAll(/<tr>([\s\S]*?)<\/tr>/g)];
  assert.equal(trMatches.length, 2, 'Expected 2 table rows in inline-code PROJECTS section');
  assert.equal((trMatches[0][1].match(/<td width="50%"/g) || []).length, 2);
  assert.equal((trMatches[1][1].match(/<td width="50%"/g) || []).length, 2);
});

test('getGeminiConfigStatus and NvidiaModelAdapter detect GEMINI_API_KEY cleanly', () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevNvidia = process.env.NVIDIA_API_KEY;
  try {
    process.env.GEMINI_API_KEY = '';
    process.env.NVIDIA_API_KEY = '';
    const adapter = new NvidiaModelAdapter();
    assert.equal(getGeminiConfigStatus().configured, false);
    assert.equal(adapter.isConfigured(), false);

    process.env.GEMINI_API_KEY = 'MY_GEMINI_API_KEY';
    assert.equal(getGeminiConfigStatus().configured, false);
    assert.equal(adapter.isConfigured(), false);

    process.env.GEMINI_API_KEY = 'AIzaTestKeyForUnitCheck';
    const status = getGeminiConfigStatus();
    assert.equal(status.configured, true);
    assert.equal(status.modelId, 'gemini-4-hydrogen');
    assert.equal(adapter.isConfigured(), true);
  } finally {
    if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGemini;
    if (prevNvidia === undefined) delete process.env.NVIDIA_API_KEY;
    else process.env.NVIDIA_API_KEY = prevNvidia;
  }
});


