'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Github, Search } from 'lucide-react';
import {
  DeveloperProfile,
  ReadmeTemplateId,
  VisualShowcaseTemplateId,
} from '@/lib/devprofile/schemas';
import {
  THEME_FAMILIES,
  ThemeFamilyId,
  VISUAL_THEME_CATALOG,
} from '@/lib/devprofile/visual-themes.catalog';
import { buildVisualHeroPreviewUrl } from './VisualThemeGallery';

const FALLBACK_PREVIEW_PROFILE: DeveloperProfile = {
  profile: {
    login: 'octocat',
    id: 583231,
    avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
    html_url: 'https://github.com/octocat',
    name: 'The Octocat',
    company: 'GitHub',
    blog: null,
    location: 'San Francisco',
    bio: 'Building full-stack software, developer tooling, and open-source projects.',
    public_repos: 18,
    public_gists: 0,
    followers: 42,
    following: 16,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  },
  statistics: {
    total_accessible_repos: 18,
    original_repos_count: 16,
    forked_repos_count: 2,
    archived_repos_count: 0,
    total_stars: 64,
    total_forks: 12,
    total_watchers: 64,
    primary_language: 'TypeScript',
    language_distribution_scope_note: 'Calculated across accessible original repositories.',
  },
  languages: [
    { name: 'TypeScript', bytes: 82000, percentage: 52, repo_count: 8 },
    { name: 'Python', bytes: 38000, percentage: 24, repo_count: 5 },
    { name: 'JavaScript', bytes: 24000, percentage: 15, repo_count: 4 },
    { name: 'CSS', bytes: 14000, percentage: 9, repo_count: 4 },
  ],
  technologies: [
    {
      name: 'Next.js',
      category: 'framework',
      evidence_type: 'dependency_manifest',
      source_file: 'package.json',
      confidence: 0.96,
      repo_count: 5,
    },
    {
      name: 'React',
      category: 'framework',
      evidence_type: 'dependency_manifest',
      source_file: 'package.json',
      confidence: 0.98,
      repo_count: 6,
    },
    {
      name: 'Node.js',
      category: 'tool',
      evidence_type: 'config_file',
      source_file: 'package.json',
      confidence: 0.95,
      repo_count: 7,
    },
  ],
  developer_interests: [
    {
      domain: 'Full-Stack Web Apps',
      confidence: 'strong',
      evidence_summary: 'Active Next.js, TypeScript, and Node.js repositories.',
      supporting_repos: ['gitfolio-studio', 'neural-notes'],
    },
  ],
  featured_projects: [
    {
      id: 1,
      name: 'gitfolio-studio',
      full_name: 'octocat/gitfolio-studio',
      html_url: 'https://github.com/octocat',
      homepage: null,
      description: 'Automated GitHub README studio with SVG visual themes and GraphQL sync.',
      readme_summary: null,
      category: 'Developer Tool',
      primary_language: 'TypeScript',
      languages_breakdown: { TypeScript: 82000, CSS: 14000 },
      stargazers_count: 38,
      forks_count: 6,
      watchers_count: 38,
      open_issues_count: 0,
      fork: false,
      archived: false,
      topics: ['typescript', 'github'],
      license: 'MIT',
      pushed_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      created_at: '2025-01-01T00:00:00.000Z',
      inspected_files: ['README.md', 'package.json'],
      detected_technologies: [],
      highlights: ['70 visual themes', 'GraphQL auto-update'],
      ranking: {
        documentation_quality: 23,
        completeness: 19,
        technical_evidence: 19,
        activity_maintenance: 14,
        community_engagement: 9,
        tech_diversity: 10,
        total_score: 94,
      },
    },
    {
      id: 2,
      name: 'neural-notes',
      full_name: 'octocat/neural-notes',
      html_url: 'https://github.com/octocat',
      homepage: null,
      description: 'Fast markdown knowledge workspace built in TypeScript & Python.',
      readme_summary: null,
      category: 'Web Application',
      primary_language: 'Python',
      languages_breakdown: { Python: 38000, JavaScript: 24000 },
      stargazers_count: 26,
      forks_count: 4,
      watchers_count: 26,
      open_issues_count: 0,
      fork: false,
      archived: false,
      topics: ['python'],
      license: 'MIT',
      pushed_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      created_at: '2025-01-01T00:00:00.000Z',
      inspected_files: ['README.md', 'requirements.txt'],
      detected_technologies: [],
      highlights: ['Fast markdown indexing'],
      ranking: {
        documentation_quality: 21,
        completeness: 18,
        technical_evidence: 18,
        activity_maintenance: 13,
        community_engagement: 8,
        tech_diversity: 10,
        total_score: 88,
      },
    },
  ],
  all_repositories_summary: [],
  organizations: [],
  activity_summary: {
    recent_public_events_count: 24,
    recent_events: [],
    last_public_activity_at: '2026-01-01T00:00:00.000Z',
    total_contributions_last_year: 540,
    current_streak_days: 9,
    best_streak_days: 28,
    pull_requests_count: 14,
    contribution_weeks: [
      [1, 2, 0, 3, 2, 1, 0],
      [0, 1, 3, 4, 2, 1, 1],
      [2, 3, 2, 1, 3, 0, 1],
      [1, 2, 4, 3, 2, 2, 0],
      [0, 2, 1, 3, 4, 2, 1],
      [2, 1, 2, 4, 3, 1, 0],
      [1, 3, 2, 2, 4, 3, 1],
      [2, 2, 1, 3, 3, 2, 1],
      [1, 0, 2, 4, 3, 1, 2],
      [2, 3, 4, 3, 2, 1, 1],
      [1, 2, 2, 3, 4, 2, 0],
      [3, 2, 1, 2, 3, 3, 1],
      [2, 4, 3, 2, 1, 2, 1],
      [1, 2, 3, 4, 3, 2, 2],
      [2, 3, 2, 3, 4, 1, 1],
      [3, 2, 4, 3, 2, 2, 1],
      [2, 3, 4, 4, 3, 2, 1],
    ],
    recent_commits: [
      {
        repo: 'octocat/gitfolio-studio',
        message: 'feat: add 70 visual templates & GraphQL auto-updater',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      {
        repo: 'octocat/neural-notes',
        message: 'perf: stream markdown index updates',
        created_at: '2026-01-01T00:00:00.000Z',
      },
    ],
    limitation_note: 'Sample preview profile when no analyzed user is active.',
  },
  evidence: [],
  limitations: [],
  collected_at: '2026-01-01T00:00:00.000Z',
  rate_limit: null,
};

interface TemplatesDirectoryClientProps {
  initialProfile: DeveloperProfile | null;
  initialUser: string;
  initialTemplate: string;
}

export default function TemplatesDirectoryClient({
  initialProfile,
  initialUser,
  initialTemplate,
}: TemplatesDirectoryClientProps) {
  const router = useRouter();
  const [activeProfile, setActiveProfile] = useState<DeveloperProfile>(
    initialProfile || FALLBACK_PREVIEW_PROFILE
  );
  const [selectedFamily, setSelectedFamily] = useState<'all' | ThemeFamilyId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    initialTemplate || 'pixel-studio'
  );

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = sessionStorage.getItem('gitfolio_active_session_v1');
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          profile?: DeveloperProfile | null;
          customization?: { templateId?: ReadmeTemplateId };
        };
        if (parsed.profile && (!initialProfile || parsed.profile.profile.login)) {
          setActiveProfile(parsed.profile);
        }
        if (!initialTemplate && parsed.customization?.templateId) {
          setSelectedTemplateId(parsed.customization.templateId);
        }
      } catch {
        // Ignore sessionStorage parse failures
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialProfile, initialTemplate]);

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VISUAL_THEME_CATALOG.filter((item) => {
      if (selectedFamily !== 'all' && item.family !== selectedFamily) return false;
      if (!q) return true;
      const famLabel = THEME_FAMILIES.find((f) => f.id === item.family)?.label || '';
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        famLabel.toLowerCase().includes(q)
      );
    });
  }, [selectedFamily, searchQuery]);

  const handleUseTheme = (themeId: VisualShowcaseTemplateId) => {
    try {
      const raw = sessionStorage.getItem('gitfolio_active_session_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const prevCust = (parsed.customization as Record<string, unknown> | undefined) || {};
        sessionStorage.setItem(
          'gitfolio_active_session_v1',
          JSON.stringify({
            ...parsed,
            customization: {
              ...prevCust,
              templateId: themeId,
            },
          })
        );
      }
    } catch {
      // Ignore sessionStorage write errors
    }

    const userLogin = initialUser || activeProfile.profile.login;
    router.push(
      `/?user=${encodeURIComponent(userLogin)}&template=${encodeURIComponent(themeId)}`
    );
  };

  const backHref = initialUser
    ? `/?user=${encodeURIComponent(initialUser)}`
    : '/';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            GitFolio README Studio
          </Link>

          <nav
            aria-label="Templates workflow navigation"
            className="hidden items-center gap-6 text-sm font-medium sm:flex"
          >
            <Link
              href={backHref}
              className="whitespace-nowrap shrink-0 text-slate-600 transition-colors hover:text-slate-900"
            >
              Studio
            </Link>
            <span className="whitespace-nowrap shrink-0 text-slate-950 underline decoration-slate-900 underline-offset-8">
              Templates ({VISUAL_THEME_CATALOG.length})
            </span>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={backHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Studio</span>
            </Link>
            <a
              href="https://github.com/Reyhanamd"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6">
        {/* Header & Search */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 sm:text-3xl">
              {VISUAL_THEME_CATALOG.length} Visual README Showcase Themes
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Live SVG previews rendered for{' '}
              <span className="font-mono font-semibold text-slate-900">
                @{activeProfile.profile.login}
              </span>{' '}
              across 7 design families. Select any theme to apply it in the Studio.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search themes, families, or styles..."
              aria-label="Search visual showcase themes"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Family Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setSelectedFamily('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedFamily === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({VISUAL_THEME_CATALOG.length})
          </button>
          {THEME_FAMILIES.map((fam) => {
            const count = VISUAL_THEME_CATALOG.filter((t) => t.family === fam.id).length;
            const active = selectedFamily === fam.id;
            return (
              <button
                key={fam.id}
                type="button"
                onClick={() => setSelectedFamily(fam.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {fam.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Active Family Subtitle */}
        {selectedFamily !== 'all' && (
          <p className="mt-4 text-xs text-slate-500">
            {THEME_FAMILIES.find((f) => f.id === selectedFamily)?.description}
          </p>
        )}

        {/* Live Template Grid */}
        {filteredThemes.length === 0 ? (
          <div className="mt-10 border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No showcase themes match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedFamily('all');
              }}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredThemes.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              const previewUrl = buildVisualHeroPreviewUrl(tpl.id, activeProfile);
              const familyLabel =
                THEME_FAMILIES.find((f) => f.id === tpl.family)?.label || tpl.family;

              return (
                <article
                  key={tpl.id}
                  className={`flex flex-col overflow-hidden rounded-xl border bg-white transition-all ${
                    isSelected
                      ? 'border-emerald-600 ring-1 ring-emerald-600'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-950 p-1.5">
                    <Image
                      src={previewUrl}
                      alt={`${tpl.name} SVG preview`}
                      width={840}
                      height={360}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded object-contain"
                    />
                    {isSelected && (
                      <span
                        aria-label="Current active theme"
                        className="absolute right-2.5 bottom-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: tpl.accent }}
                            aria-hidden="true"
                          />
                          <h2 className="truncate font-display text-sm font-bold text-slate-950">
                            {tpl.name}
                          </h2>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {tpl.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-slate-400">{familyLabel}</p>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {tpl.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUseTheme(tpl.id)}
                      className={`mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isSelected ? 'Continue with Theme' : 'Use This Theme'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
