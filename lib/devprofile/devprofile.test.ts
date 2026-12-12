import test from 'node:test';
import assert from 'node:assert/strict';
import {
  README_TEMPLATES,
  extractAndValidateGitHubUsername,
  ReadmeCustomizationSchema,
  RawGitHubRepo,
} from './schemas';
import {
  detectTechnologiesFromFiles,
  extractSafeReadmeSummary,
  scoreAndAnalyzeRepository,
} from './repository.intelligence';
import { buildDeveloperIntelligence } from './developer.intelligence';
import { validateAndGroundAiOutput } from './ai/response.parser';
import { compileMarkdownReadme } from './readme.compiler';
import {
  extractMarkdownSections,
  replaceMarkdownSection,
  validateCompiledMarkdown,
} from './readme.validator';
import { buildEvidenceOnlyAiShape } from './ai/readme.generator';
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
    recentEvents: [],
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

test('compileMarkdownReadme builds valid GitHub Markdown across all 15 templates and omits empty sections', () => {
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

test('tech stickers map languages and frameworks to Shields.io icon badges cleanly', () => {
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
    assert.equal(md.includes('<img'), false, `${tpl.id} no img tag`);
  }

  const defaultPixelCustomization = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
  });
  assert.equal(defaultPixelCustomization.pixelDeliveryMode, 'inline-code');

  const legacyPasteCustomization = ReadmeCustomizationSchema.parse({
    templateId: 'pixel-studio',
    pixelDeliveryMode: 'github-paste',
  });
  assert.equal(legacyPasteCustomization.pixelDeliveryMode, 'inline-code');

  const pixelPureCodeMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: defaultPixelCustomization,
  });
  assert.ok(pixelPureCodeMd.includes('```text'));
  assert.ok(pixelPureCodeMd.includes('### > ABOUT'));
  assert.ok(pixelPureCodeMd.includes('### > PROJECTS'));
  assert.ok(pixelPureCodeMd.includes('### > ACTIVITY'));
  assert.equal(pixelPureCodeMd.includes('/api/readme/pixel-card'), false);

  const pixelBundleMd = compileMarkdownReadme({
    profile,
    aiOutput,
    customization: ReadmeCustomizationSchema.parse({
      templateId: 'pixel-studio',
      pixelDeliveryMode: 'svg-bundle',
    }),
  });
  assert.ok(pixelBundleMd.includes('./pixel-studio/room.svg'));
  assert.ok(pixelBundleMd.includes('./pixel-studio/about.svg'));
  assert.ok(pixelBundleMd.includes('### > PROJECTS'));
  assert.ok(pixelBundleMd.includes('./pixel-studio/activity.svg'));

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
    assert.equal(pureCodeMd.includes('<img'), false, `${themeId} no img tag`);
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
    assert.equal(validateCompiledMarkdown(bundleMd, profile).valid, true, `${themeId} bundle valid`);
  }
});
