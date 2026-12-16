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
  isValidReadmeTemplateId,
} from '@/lib/devprofile/schemas';
import {
  THEME_FAMILIES,
  ThemeFamilyId,
  VISUAL_THEME_CATALOG,
} from '@/lib/devprofile/visual-themes.catalog';
import { getThemeUiProfile } from '@/lib/devprofile/ui-theme';
import { buildVisualHeroPreviewUrl } from './VisualThemeGallery';

const FALLBACK_PREVIEW_PROFILE: DeveloperProfile = {
  profile: {
    login: 'Reyhanamd',
    id: 1,
    avatar_url: 'https://avatars.githubusercontent.com/Reyhanamd?v=4',
    html_url: 'https://github.com/Reyhanamd',
    name: 'Rehan Ahmad',
    company: null,
    blog: null,
    location: 'New Delhi',
    bio: 'gave it everything I had · "And man will have nothing except what he strives for" · 53:39',
    public_repos: 71,
    public_gists: 0,
    followers: 81,
    following: 16,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2026-12-15T00:00:00.000Z',
  },
  statistics: {
    total_accessible_repos: 71,
    original_repos_count: 71,
    forked_repos_count: 0,
    archived_repos_count: 0,
    total_stars: 79,
    total_forks: 12,
    total_watchers: 79,
    primary_language: 'TypeScript',
    language_distribution_scope_note: 'Calculated across accessible original repositories.',
  },
  languages: [
    { name: 'TypeScript', bytes: 90700, percentage: 90.7, repo_count: 14 },
    { name: 'HTML', bytes: 6500, percentage: 6.5, repo_count: 6 },
    { name: 'CSS', bytes: 1800, percentage: 1.8, repo_count: 5 },
    { name: 'JavaScript', bytes: 400, percentage: 0.4, repo_count: 3 },
    { name: 'Python', bytes: 400, percentage: 0.4, repo_count: 2 },
  ],
  technologies: [
    {
      name: 'Next.js',
      category: 'framework',
      evidence_type: 'dependency_manifest',
      source_file: 'package.json',
      confidence: 0.96,
      repo_count: 8,
    },
    {
      name: 'React',
      category: 'framework',
      evidence_type: 'dependency_manifest',
      source_file: 'package.json',
      confidence: 0.98,
      repo_count: 10,
    },
    {
      name: 'Node.js',
      category: 'tool',
      evidence_type: 'config_file',
      source_file: 'package.json',
      confidence: 0.95,
      repo_count: 10,
    },
  ],
  developer_interests: [
    {
      domain: 'Full-Stack Web Apps',
      confidence: 'strong',
      evidence_summary: 'Active Next.js, TypeScript, and Node.js repositories.',
      supporting_repos: ['tafseel-al-Quran', 'CodePulse', 'GitFolio'],
    },
  ],
  featured_projects: [
    {
      id: 1,
      name: 'tafseel-al-Quran',
      full_name: 'Reyhanamd/tafseel-al-Quran',
      html_url: 'https://github.com/Reyhanamd/tafseel-al-Quran',
      homepage: null,
      description: "Serene, ad-free Qur'an, Tafsir, Hadith, Recitations, Library & In-Page PDF web app.",
      readme_summary: null,
      category: 'Web Application',
      primary_language: 'TypeScript',
      languages_breakdown: { TypeScript: 82000, CSS: 14000 },
      stargazers_count: 1,
      forks_count: 0,
      watchers_count: 1,
      open_issues_count: 0,
      fork: false,
      archived: false,
      topics: ['typescript', 'nextjs'],
      license: 'MIT',
      pushed_at: '2026-12-15T00:00:00.000Z',
      updated_at: '2026-12-15T00:00:00.000Z',
      created_at: '2025-01-01T00:00:00.000Z',
      inspected_files: ['README.md', 'package.json'],
      detected_technologies: [],
      highlights: ['TypeScript & Next.js'],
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
      name: 'CodePulse',
      full_name: 'Reyhanamd/CodePulse',
      html_url: 'https://github.com/Reyhanamd/CodePulse',
      homepage: null,
      description: 'Leetcode all questions, public questions, premium questions and practice tools.',
      readme_summary: null,
      category: 'Web Application',
      primary_language: 'TypeScript',
      languages_breakdown: { TypeScript: 38000, CSS: 4000 },
      stargazers_count: 1,
      forks_count: 0,
      watchers_count: 1,
      open_issues_count: 0,
      fork: false,
      archived: false,
      topics: ['typescript'],
      license: 'MIT',
      pushed_at: '2026-12-15T00:00:00.000Z',
      updated_at: '2026-12-15T00:00:00.000Z',
      created_at: '2025-01-01T00:00:00.000Z',
      inspected_files: ['README.md', 'package.json'],
      detected_technologies: [],
      highlights: ['TypeScript'],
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
    recent_public_events_count: 99,
    recent_events: [],
    last_public_activity_at: '2026-12-15T00:00:00.000Z',
    total_contributions_last_year: 553,
    current_streak_days: 15,
    best_streak_days: 15,
    pull_requests_count: 1,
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
        repo: 'Reyhanamd/GitFolio',
        message: 'feat(api): add Gemini & 16 Pixel Studio rooms',
        created_at: '2026-12-15T00:00:00.000Z',
      },
      {
        repo: 'Reyhanamd/CodePulse',
        message: 'refactor: optimize performance and mobile UX',
        created_at: '2026-12-15T00:00:00.000Z',
      },
    ],
    limitation_note: 'Demo preview profile (@Reyhanamd) when no analyzed user is active.',
  },
  evidence: [],
  limitations: [],
  collected_at: '2026-12-15T00:00:00.000Z',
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
    initialTemplate || 'anime-naruto-shinobi'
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

  const uiProfile = useMemo(
    () =>
      getThemeUiProfile(
        isValidReadmeTemplateId(selectedTemplateId)
          ? selectedTemplateId
          : 'anime-naruto-shinobi'
      ),
    [selectedTemplateId]
  );

  const backHref = initialUser
    ? `/?user=${encodeURIComponent(initialUser)}&template=${encodeURIComponent(selectedTemplateId)}`
    : `/?template=${encodeURIComponent(selectedTemplateId)}`;

  return (
    <div
      style={uiProfile.uiVars}
      className="min-h-screen flex flex-col bg-[var(--studio-bg)] text-[var(--studio-ink)] transition-colors duration-200"
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--studio-border-soft)] bg-[var(--studio-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link
            href={backHref}
            className="font-display text-lg font-bold tracking-tight text-[var(--studio-ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--studio-link)]"
          >
            GitFolio Studio
          </Link>

          <nav
            aria-label="Templates workflow navigation"
            className="hidden items-center gap-6 text-sm font-medium sm:flex"
          >
            <Link
              href={backHref}
              className="whitespace-nowrap shrink-0 text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-ink)]"
            >
              Studio
            </Link>
            <span className="whitespace-nowrap shrink-0 text-[var(--studio-ink)] underline decoration-[var(--studio-accent)] decoration-2 underline-offset-8">
              Anime &amp; Visuals ({VISUAL_THEME_CATALOG.length})
            </span>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={backHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 text-xs font-semibold text-[var(--studio-ink)] shadow-[2px_2px_0_var(--studio-shadow)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--studio-surface-alt)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Studio</span>
            </Link>
            <a
              href="https://github.com/Reyhanamd"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 anime-screentone px-4 py-8 sm:px-6">
        {/* Centered Title & Compact Search */}
        <div className="text-center">
          <p className="font-mono text-xs font-semibold tracking-wider text-[var(--studio-link)] uppercase">
            {uiProfile.env.worldLabel} · {uiProfile.env.heroSubtitle}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--studio-ink)] sm:text-4xl">
            Anime, Fights, Cartoons &amp; Marvel Themes
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--studio-muted)]">
            {VISUAL_THEME_CATALOG.length} uniform 21:9 live SVG themes rendered for{' '}
            <span className="font-mono font-semibold text-[var(--studio-ink)]">
              @{activeProfile.profile.login}
            </span>{' '}
            across Anime Heroes, Iconic Anime Fights, Cartoons (Oggy, Tom &amp; Jerry, Ben 10, SpongeBob), Marvel Heroes &amp; Battles, and Pixel Studio rooms.
          </p>
        </div>

        {/* Family Tabs & Search */}
        <div className="mt-7 flex flex-col gap-3 border-b border-[var(--studio-border-soft)] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <button
              type="button"
              onClick={() => setSelectedFamily('all')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedFamily === 'all'
                  ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-[2px_2px_0_var(--studio-shadow)]'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)]'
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
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-[2px_2px_0_var(--studio-shadow)]'
                      : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  {fam.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--studio-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Naruto, Gojo, Oggy, Tom & Jerry, Iron Man, Spider-Man..."
              aria-label="Search visual showcase themes"
              className="h-9 w-full rounded-lg border-2 border-[var(--studio-border)] bg-[var(--studio-surface)] pr-3 pl-9 text-xs text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] placeholder:opacity-75 focus:border-[var(--studio-accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Active Family Subtitle */}
        {selectedFamily !== 'all' && (
          <p className="mt-4 text-xs font-medium text-[var(--studio-muted)]">
            {THEME_FAMILIES.find((f) => f.id === selectedFamily)?.description}
          </p>
        )}

        {/* Live 3-Column Template Grid */}
        {filteredThemes.length === 0 ? (
          <div className="mt-10 rounded-xl border-2 border-[var(--studio-border)] bg-[var(--studio-surface)] p-10 text-center shadow-[4px_4px_0_var(--studio-shadow)]">
            <p className="text-sm font-medium text-[var(--studio-ink)]">
              No showcase themes match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedFamily('all');
              }}
              className="mt-3 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredThemes.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              const previewUrl = buildVisualHeroPreviewUrl(tpl.id, activeProfile);
              const familyLabel =
                THEME_FAMILIES.find((f) => f.id === tpl.family)?.label || tpl.family;

              return (
                <article
                  key={tpl.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border-2 bg-[var(--studio-surface)] transition-all ${
                    isSelected
                      ? 'border-[var(--studio-accent)] shadow-[4px_4px_0_var(--studio-accent)]'
                      : 'border-[var(--studio-border)] shadow-[3px_3px_0_var(--studio-shadow)] hover:-translate-y-0.5'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    title={`Preview ${tpl.name} theme environment`}
                    className="relative aspect-[21/9] w-full overflow-hidden text-left"
                    style={{ backgroundColor: tpl.palette.cardBg }}
                  >
                    <Image
                      src={previewUrl}
                      alt={`${tpl.name} SVG preview`}
                      width={840}
                      height={360}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                    />
                    {isSelected && (
                      <span
                        aria-label="Current active theme"
                        className="absolute top-2.5 right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 items-center justify-between gap-3 p-3.5 sm:p-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: tpl.accent }}
                          aria-hidden="true"
                        />
                        <h2 className="truncate font-display text-sm font-bold text-[var(--studio-ink)]">
                          {tpl.name}
                        </h2>
                      </div>
                      <p className="mt-1 truncate text-[11px] font-medium text-[var(--studio-muted)]">
                        {familyLabel} · {tpl.tag}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUseTheme(tpl.id)}
                      className={`inline-flex h-8 shrink-0 items-center justify-center rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]'
                          : 'border border-[var(--studio-border)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)] hover:bg-[var(--studio-accent)] hover:text-[var(--studio-accent-fg)]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Use Theme'}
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
