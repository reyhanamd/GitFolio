'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Github, Search, X } from 'lucide-react';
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
import StudioFooter from './StudioFooter';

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
  initialFamily?: string;
}

export default function TemplatesDirectoryClient({
  initialProfile,
  initialUser,
  initialTemplate,
  initialFamily,
}: TemplatesDirectoryClientProps) {
  const router = useRouter();
  const [activeProfile, setActiveProfile] = useState<DeveloperProfile>(
    initialProfile || FALLBACK_PREVIEW_PROFILE
  );
  const resolvedInitialFamily: 'all' | ThemeFamilyId = THEME_FAMILIES.some(
    (f) => f.id === initialFamily
  )
    ? (initialFamily as ThemeFamilyId)
    : 'all';
  const [selectedFamily, setSelectedFamily] = useState<'all' | ThemeFamilyId>(
    resolvedInitialFamily
  );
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

  const spotlightTheme = useMemo(
    () =>
      VISUAL_THEME_CATALOG.find((t) => t.id === selectedTemplateId) ||
      VISUAL_THEME_CATALOG[0],
    [selectedTemplateId]
  );

  const spotlightPreviewUrl = useMemo(
    () => buildVisualHeroPreviewUrl(spotlightTheme.id, activeProfile),
    [spotlightTheme.id, activeProfile]
  );

  const spotlightFamilyLabel = useMemo(
    () =>
      THEME_FAMILIES.find((f) => f.id === spotlightTheme.family)?.label ||
      spotlightTheme.family,
    [spotlightTheme.family]
  );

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
      className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip bg-[var(--studio-bg)] text-[var(--studio-ink)] transition-colors duration-200"
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--studio-border-soft)] bg-[var(--studio-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between gap-3 px-4 sm:h-auto sm:gap-8 sm:px-6 sm:py-3.5">
          <Link
            href={backHref}
            className="font-display text-base font-bold tracking-tight text-[var(--studio-ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--studio-link)] sm:text-lg"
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

          <div className="flex items-center gap-2 shrink-0 sm:gap-3">
            <Link
              href={backHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2.5 text-xs font-semibold text-[var(--studio-ink)] shadow-xs transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)] sm:px-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Studio</span>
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

      <main className="mx-auto w-full max-w-[1280px] flex-1 anime-screentone px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        {/* Compact Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-[var(--studio-border-soft)] pb-4 sm:gap-4 sm:pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--studio-link)] uppercase sm:text-xs">
              Visual Theme Directory · @{activeProfile.profile.login}
            </p>
            <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--studio-ink)] sm:mt-1.5 sm:text-3xl">
              Anime, Fights, Cartoons &amp; Marvel Themes
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--studio-muted)] sm:mt-1.5 sm:text-sm">
              Preview all {VISUAL_THEME_CATALOG.length} uniform 21:9 themes rendered live from your repository telemetry. Tap any card to preview or apply it.
            </p>
          </div>
          <div className="font-mono text-xs text-[var(--studio-muted)] tabular-nums">
            Showing <span className="font-semibold text-[var(--studio-ink)]">{filteredThemes.length}</span> of{' '}
            {VISUAL_THEME_CATALOG.length}
          </div>
        </div>

        {/* Active Theme Spotlight Preview */}
        <section
          aria-label="Active theme spotlight preview"
          className="mt-4 w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-3.5 shadow-sm sm:mt-6 sm:p-5"
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <div
                className="relative aspect-[21/9] w-full overflow-hidden rounded-xl border border-white/10"
                style={{ backgroundColor: spotlightTheme.palette.cardBg }}
              >
                <Image
                  src={spotlightPreviewUrl}
                  alt={`${spotlightTheme.name} active spotlight banner`}
                  width={840}
                  height={360}
                  priority
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-[var(--studio-link)] uppercase">
                  <span>{spotlightFamilyLabel}</span>
                  <span aria-hidden="true" className="text-[var(--studio-muted)] opacity-50">
                    ·
                  </span>
                  <span className="text-[var(--studio-muted)]">{spotlightTheme.tag}</span>
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[var(--studio-ink)] sm:text-2xl">
                  {spotlightTheme.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--studio-muted)]">
                  {spotlightTheme.description}
                </p>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-medium text-[var(--studio-muted)]">
                    Palette:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      spotlightTheme.heroColors.bg1,
                      spotlightTheme.heroColors.bg2,
                      spotlightTheme.accent,
                      spotlightTheme.heroColors.secondaryAccent,
                    ].map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        title={hex}
                        className="h-4 w-4 rounded-md border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5 sm:pt-2">
                <button
                  type="button"
                  onClick={() => handleUseTheme(spotlightTheme.id)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--studio-accent)] px-5 text-xs font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-colors hover:bg-[var(--studio-accent-hover)] sm:h-10 sm:w-auto"
                >
                  <span>Apply Theme to Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="truncate font-mono text-[11px] text-[var(--studio-muted)]">
                  {spotlightTheme.environment.worldLabel}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Single-Row Filter Strip & Search */}
        <div className="mt-5 flex w-full min-w-0 flex-col gap-3 sm:mt-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex w-full min-w-0 items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedFamily('all')}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-0 ${
                selectedFamily === 'all'
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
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
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-0 ${
                    active
                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                      : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  {fam.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--studio-muted)] sm:top-2.5"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search themes, characters, or styles..."
              aria-label="Search visual showcase themes"
              className="h-11 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] pr-10 pl-9 text-base text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] placeholder:opacity-75 focus:border-[var(--studio-accent)] focus:outline-none sm:h-9 sm:pr-8 sm:text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-ink)] sm:top-1.5 sm:h-6 sm:w-6"
              >
                <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Active Family Subtitle */}
        {selectedFamily !== 'all' && (
          <p className="mt-3 text-xs font-medium text-[var(--studio-muted)]">
            {THEME_FAMILIES.find((f) => f.id === selectedFamily)?.description}
          </p>
        )}

        {/* Clean 3-Column Template Grid */}
        {filteredThemes.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-10 text-center shadow-xs">
            <p className="text-sm font-medium text-[var(--studio-ink)]">
              No showcase themes match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedFamily('all');
              }}
              className="mt-3 rounded-lg bg-[var(--studio-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]"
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
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-[var(--studio-surface)] transition-all duration-150 ${
                    isSelected
                      ? 'border-[var(--studio-accent)] ring-2 ring-[var(--studio-accent)]/25 shadow-sm'
                      : 'border-[var(--studio-border-soft)] shadow-xs hover:-translate-y-0.5 hover:border-[var(--studio-border)] hover:shadow-md'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    title={`Preview ${tpl.name} in Spotlight`}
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
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.015]"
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

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className="text-left"
                        >
                          <h2 className="font-display text-sm font-bold text-[var(--studio-ink)] transition-colors group-hover:text-[var(--studio-link)]">
                            {tpl.name}
                          </h2>
                        </button>
                        <span className="shrink-0 font-mono text-[10px] font-medium text-[var(--studio-muted)]">
                          {tpl.tag}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--studio-muted)]">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[var(--studio-border-soft)] pt-2.5">
                      <span className="truncate font-mono text-[11px] text-[var(--studio-muted)]">
                        {familyLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUseTheme(tpl.id)}
                        className={`inline-flex h-10 shrink-0 items-center justify-center rounded-lg px-4 text-xs font-semibold transition-colors sm:h-8 sm:px-3 ${
                          isSelected
                            ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]'
                            : 'border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-accent)] hover:text-[var(--studio-accent-fg)]'
                        }`}
                      >
                        {isSelected ? 'Apply Active' : 'Use Theme'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <StudioFooter
        worldLabel={uiProfile.env.worldLabel}
        activeUsername={initialUser || activeProfile.profile.login}
        selectedTemplateId={selectedTemplateId}
        currentView="templates"
        onSelectFamily={(fam) => setSelectedFamily(fam)}
      />

      {/* Mobile Sticky Bottom Apply Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--studio-border-soft)] bg-[var(--studio-surface)]/95 px-4 py-2 backdrop-blur-md pb-safe sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-[var(--studio-ink)]">
              {spotlightTheme.name}
            </p>
            <p className="truncate font-mono text-[10px] text-[var(--studio-muted)]">
              {spotlightFamilyLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleUseTheme(spotlightTheme.id)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--studio-accent)] px-4 text-xs font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-colors hover:bg-[var(--studio-accent-hover)]"
          >
            <span>Apply Theme</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
