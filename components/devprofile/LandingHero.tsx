'use client';

import { FormEvent, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Code2,
  Film,
  Github,
  LayoutGrid,
  Monitor,
  Search,
} from 'lucide-react';
import {
  DeveloperProfile,
  ReadmeTemplateId,
  VisualShowcaseTemplateId,
  extractAndValidateGitHubUsername,
} from '@/lib/devprofile/schemas';
import {
  VISUAL_THEME_CATALOG,
  getVisualThemeSpec,
} from '@/lib/devprofile/visual-themes.catalog';
import { getThemeUiProfile } from '@/lib/devprofile/ui-theme';
import { buildVisualHeroPreviewUrl } from './VisualThemeGallery';
import type { ReadmeGenerationRecord } from '@/lib/devprofile/db';

interface LandingHeroProps {
  isAnalyzing: boolean;
  onAnalyze: (username: string) => void;
  historyItems: ReadmeGenerationRecord[];
  onRestoreHistory: (record: ReadmeGenerationRecord) => void;
  selectedTemplateId: ReadmeTemplateId;
  onSelectTemplate: (templateId: ReadmeTemplateId) => void;
}

const HERO_PREVIEW_PROFILE: DeveloperProfile = {
  profile: {
    login: 'Reyhanamd',
    id: 1,
    avatar_url: 'https://avatars.githubusercontent.com/Reyhanamd?v=4',
    html_url: 'https://github.com/Reyhanamd',
    name: 'Rehan Ahmad',
    company: null,
    blog: null,
    location: 'New Delhi',
    bio: 'gave it everything I had · 53:39',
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
  ],
  technologies: [],
  developer_interests: [],
  featured_projects: [],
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
    contribution_weeks: [],
    recent_commits: [
      {
        repo: 'Reyhanamd/GitFolio',
        message: 'feat(anime): add Naruto, Obito, Baki & Gojo studio themes',
        created_at: '2026-12-15T00:00:00.000Z',
      },
    ],
    limitation_note: '',
  },
  evidence: [],
  limitations: [],
  collected_at: '2026-12-15T00:00:00.000Z',
  rate_limit: null,
};

const LANDING_SHOWCASE_TABS: Array<{
  id: 'anime-fights' | 'cartoon-studio' | 'marvel-studio' | 'anime-studio';
  label: string;
  ids: ReadonlyArray<VisualShowcaseTemplateId>;
}> = [
  {
    id: 'anime-fights',
    label: 'Anime Fights & Viral',
    ids: [
      'fight-gojo-sukuna',
      'fight-naruto-sasuke',
      'fight-luffy-gear5',
      'fight-goku-jiren',
      'fight-tanjiro-hinokami',
      'fight-ichigo-getsuga',
      'fight-levi-beast',
      'fight-saitama-serious',
      'fight-jinwoo-beru',
    ],
  },
  {
    id: 'cartoon-studio',
    label: 'Cartoons',
    ids: [
      'cartoon-oggy-house',
      'cartoon-tom-jerry',
      'cartoon-ben10-omnitrix',
      'cartoon-spongebob-reef',
      'cartoon-scooby-mystery',
      'cartoon-powerpuff-sky',
      'cartoon-dexter-lab',
      'cartoon-pokemon-stadium',
      'cartoon-doraemon-pocket',
    ],
  },
  {
    id: 'marvel-studio',
    label: 'Marvel Heroes & Fights',
    ids: [
      'marvel-ironman-thanos',
      'marvel-spiderman-swing',
      'marvel-ironman-mark85',
      'marvel-cap-mjolnir',
      'marvel-thor-wakanda',
      'marvel-strange-mirror',
      'marvel-venom-carnage',
      'marvel-deadpool-wolverine',
      'marvel-avengers-portals',
    ],
  },
  {
    id: 'anime-studio',
    label: 'Anime Heroes',
    ids: [
      'anime-naruto-shinobi',
      'anime-obito-moon',
      'anime-baki-arena',
      'anime-gojo-void',
      'anime-flame-slayer',
      'anime-shadow-monarch',
      'anime-saiyan-aura',
      'anime-pirate-horizon',
      'anime-shinkai-sky',
    ],
  },
];

const QUICK_THEME_PILLS: ReadonlyArray<{ id: VisualShowcaseTemplateId; label: string }> = [
  { id: 'anime-naruto-shinobi', label: 'Naruto Shinobi' },
  { id: 'fight-gojo-sukuna', label: 'Gojo vs Sukuna' },
  { id: 'fight-naruto-sasuke', label: 'Naruto vs Sasuke' },
  { id: 'cartoon-oggy-house', label: 'Oggy House' },
  { id: 'cartoon-tom-jerry', label: 'Tom & Jerry' },
  { id: 'marvel-ironman-thanos', label: 'Iron Man vs Thanos' },
  { id: 'marvel-spiderman-swing', label: 'Spider-Man' },
  { id: 'fight-luffy-gear5', label: 'Luffy Gear 5' },
  { id: 'anime-obito-moon', label: 'Obito Eclipse' },
  { id: 'pixel-studio', label: 'Pixel Studio' },
];

const STUDIO_PILLARS = [
  {
    icon: Film,
    title: '30 Anime Worlds & Fight Scenes',
    description:
      'Naruto, Obito, Baki, Gojo vs Sukuna, Final Valley, Luffy Gear 5, Ultra Instinct & Demon Slayer scenes.',
  },
  {
    icon: LayoutGrid,
    title: '32 Cartoon & Marvel Themes',
    description:
      'Oggy, Tom & Jerry, Ben 10, SpongeBob, Pokémon alongside Iron Man, Spider-Man, Thor & Endgame Portals.',
  },
  {
    icon: Monitor,
    title: '22 Pixel Studio Rooms',
    description:
      'Animated retro coding rooms synced with live city weather, git log monitors, and stack bookshelves.',
  },
  {
    icon: Code2,
    title: 'True Vector Stack + 1-Tap Publish',
    description:
      'Crisp SVG icons, uniform 2-column project cards & one-click GitHub README sync with zero external links.',
  },
] as const;

export default function LandingHero({
  isAnalyzing,
  onAnalyze,
  historyItems,
  onRestoreHistory,
  selectedTemplateId,
  onSelectTemplate,
}: LandingHeroProps) {
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showcaseTab, setShowcaseTab] =
    useState<(typeof LANDING_SHOWCASE_TABS)[number]['id']>('anime-fights');

  const uiProfile = useMemo(
    () => getThemeUiProfile(selectedTemplateId),
    [selectedTemplateId]
  );
  const activeVisualSpec = useMemo(
    () =>
      uiProfile.isVisual
        ? getVisualThemeSpec(selectedTemplateId as VisualShowcaseTemplateId)
        : null,
    [uiProfile.isVisual, selectedTemplateId]
  );

  const heroSvgUrl = useMemo(() => {
    if (!uiProfile.isVisual || uiProfile.env.previewImage) return null;
    return buildVisualHeroPreviewUrl(
      selectedTemplateId as VisualShowcaseTemplateId,
      HERO_PREVIEW_PROFILE
    );
  }, [uiProfile.isVisual, uiProfile.env.previewImage, selectedTemplateId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = extractAndValidateGitHubUsername(inputValue);
    if (!res.valid) {
      setValidationError(res.error);
      return;
    }
    setValidationError(null);
    onAnalyze(res.username);
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:py-14">
      {/* Editorial Anime Studio Split Hero */}
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="flex flex-col justify-center lg:col-span-6"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="text-[var(--studio-link)]">{uiProfile.env.worldLabel}</span>
            <span aria-hidden="true" className="text-[var(--studio-muted)] opacity-50">
              ·
            </span>
            <span className="text-[var(--studio-muted)]">{uiProfile.env.heroSubtitle}</span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--studio-ink)] [text-wrap:balance] sm:text-5xl lg:leading-[1.08]">
            Turn Verified GitHub Code Into Real Anime &amp; Pixel READMEs
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--studio-muted)] sm:text-base">
            Inspect public repositories, language bytes, and real package manifests to render
            character-themed anime banners, Pixel Studio rooms, and verified READMEs synced end to end.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 max-w-xl" noValidate>
            <label htmlFor="github-username-input" className="sr-only">
              GitHub Username or Profile URL
            </label>

            <div className="flex flex-col gap-2.5 rounded-xl border-2 border-[var(--studio-border)] bg-[var(--studio-surface)] p-2 shadow-[4px_4px_0_var(--studio-shadow)] sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--studio-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="github-username-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Reyhanamd or https://github.com/Reyhanamd"
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby={validationError ? 'username-error' : undefined}
                  aria-invalid={Boolean(validationError)}
                  className="h-10 w-full rounded-lg bg-[var(--studio-surface)] pl-9 pr-3 font-mono text-sm text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] placeholder:opacity-70 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--studio-accent)] px-5 text-sm font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Analyze Profile</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--studio-muted)]">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setInputValue('Reyhanamd');
                  setValidationError(null);
                  onAnalyze('Reyhanamd');
                }}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--studio-ink)] underline decoration-[var(--studio-accent)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--studio-link)] disabled:opacity-50"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try demo (@Reyhanamd)</span>
              </button>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <Link
                href={`/templates?user=Reyhanamd&template=${encodeURIComponent(selectedTemplateId)}`}
                className="font-semibold text-[var(--studio-ink)] underline decoration-[var(--studio-border-soft)] underline-offset-4 transition-colors hover:text-[var(--studio-link)]"
              >
                Explore all {VISUAL_THEME_CATALOG.length} Anime &amp; Visual Themes
              </Link>
            </div>

            {/* 1-Tap Character Environment Switcher */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {QUICK_THEME_PILLS.map((item) => {
                const active = selectedTemplateId === item.id;
                const spec = getVisualThemeSpec(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTemplate(item.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      active
                        ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-[2px_2px_0_var(--studio-shadow)]'
                        : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-white/40"
                      style={{ backgroundColor: spec.accent }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {validationError && (
              <p
                id="username-error"
                role="alert"
                className="mt-2.5 text-sm font-medium text-red-500"
              >
                {validationError}
              </p>
            )}
          </form>
        </motion.div>

        {/* Right Hero Frame: Synced with Active Template */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.05 }}
          className="lg:col-span-6"
        >
          {heroSvgUrl && activeVisualSpec ? (
            <div
              className="flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[var(--studio-border)] p-4 shadow-[6px_6px_0_var(--studio-shadow)]"
              style={{ backgroundColor: activeVisualSpec.palette.cardBg }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[11px] font-semibold tracking-wider uppercase"
                  style={{ color: activeVisualSpec.palette.accent }}
                >
                  {uiProfile.env.worldLabel}
                </span>
                <Link
                  href={`/templates?user=Reyhanamd&template=${encodeURIComponent(selectedTemplateId)}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[var(--studio-accent)]"
                >
                  <span>Open in Gallery</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="relative my-3 aspect-[21/9] w-full overflow-hidden rounded-xl border border-white/15">
                <Image
                  src={heroSvgUrl}
                  alt={`${uiProfile.name} live preview`}
                  width={840}
                  height={360}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p
                  className="font-mono text-xs font-semibold"
                  style={{ color: activeVisualSpec.palette.accent }}
                >
                  @Reyhanamd · {uiProfile.name}
                </p>
                <p
                  className="mt-0.5 font-display text-base font-bold sm:text-lg"
                  style={{ color: activeVisualSpec.palette.textPrimary }}
                >
                  {uiProfile.env.heroSubtitle}
                </p>
              </div>
            </div>
          ) : (
            <div className="group relative h-full min-h-[260px] overflow-hidden rounded-2xl border-2 border-[var(--studio-border)] bg-[#110e24] shadow-[6px_6px_0_var(--studio-shadow)]">
              <Image
                src={uiProfile.env.previewImage || '/anime/naruto-shinobi.jpg'}
                alt={`${uiProfile.env.worldLabel} Key Visual`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1a]/92 via-[#0d0a1a]/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-white/90 uppercase">
                    {uiProfile.env.worldLabel}
                  </span>
                  <Link
                    href={`/templates?user=Reyhanamd&template=${encodeURIComponent(selectedTemplateId)}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-[#110e24]/80 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[var(--studio-accent)]"
                  >
                    <span>Preview Gallery</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="pt-28 sm:pt-36">
                  <p className="font-mono text-xs font-semibold text-white/80">
                    @Reyhanamd · {uiProfile.name}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                    {uiProfile.env.heroSubtitle} — whole studio &amp; README synced to this world
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Universe Showcase Grid */}
      <div className="mt-12 border-t border-[var(--studio-border-soft)] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--studio-ink)] sm:text-2xl">
              Anime Fights, Cartoons, Marvel &amp; Hero Worlds
            </h2>
            <p className="mt-1 text-sm text-[var(--studio-muted)]">
              Switch universes below and tap any scene—Gojo vs Sukuna, Oggy, Tom &amp; Jerry, Iron Man vs Thanos, or Naruto—to style the entire studio &amp; README.
            </p>
          </div>
          <Link
            href={`/templates?user=Reyhanamd&template=${encodeURIComponent(selectedTemplateId)}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5 text-xs font-semibold text-[var(--studio-ink)] shadow-[2px_2px_0_var(--studio-shadow)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--studio-surface-alt)]"
          >
            <span>Open Full Gallery ({VISUAL_THEME_CATALOG.length})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {LANDING_SHOWCASE_TABS.map((tab) => {
            const isTabActive = showcaseTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseTab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  isTabActive
                    ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-[2px_2px_0_var(--studio-shadow)]'
                    : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            LANDING_SHOWCASE_TABS.find((t) => t.id === showcaseTab) || LANDING_SHOWCASE_TABS[0]
          ).ids.map((id) => {
            const spec = getVisualThemeSpec(id);
            const active = selectedTemplateId === id;
            const previewUrl =
              spec.environment.previewImage ||
              buildVisualHeroPreviewUrl(id, HERO_PREVIEW_PROFILE);
            const isLiveSvg = !spec.environment.previewImage;
            return (
              <div
                key={id}
                className={`group flex flex-col overflow-hidden rounded-xl border-2 bg-[var(--studio-surface)] transition-all duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-[var(--studio-accent)] shadow-[4px_4px_0_var(--studio-accent)]'
                    : 'border-[var(--studio-border)] shadow-[3px_3px_0_var(--studio-shadow)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTemplate(id)}
                  aria-pressed={active}
                  className={`relative w-full overflow-hidden text-left ${
                    isLiveSvg ? 'aspect-[21/9]' : 'aspect-[16/9]'
                  }`}
                  style={{ backgroundColor: spec.palette.cardBg }}
                >
                  {isLiveSvg ? (
                    <Image
                      src={previewUrl}
                      alt={`${spec.name} live preview`}
                      width={840}
                      height={360}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <Image
                      src={previewUrl}
                      alt={`${spec.name} anime key visual`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <span
                    className="absolute bottom-2.5 left-2.5 rounded-md border border-white/25 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm"
                  >
                    {spec.tag}
                  </span>
                  {active && (
                    <span
                      aria-label="Active character theme"
                      className="absolute top-2.5 right-2.5 inline-flex h-6 items-center gap-1 rounded-full bg-[var(--studio-accent)] px-2.5 text-[10px] font-bold text-[var(--studio-accent-fg)] shadow"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Active</span>
                    </span>
                  )}
                </button>
                <div className="flex items-center justify-between gap-3 p-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="truncate font-display text-sm font-bold text-[var(--studio-ink)] group-hover:text-[var(--studio-link)]">
                      {spec.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[var(--studio-muted)]">
                      {spec.environment.heroSubtitle}
                    </p>
                  </button>
                  <Link
                    href={`/templates?user=Reyhanamd&template=${encodeURIComponent(id)}`}
                    className="shrink-0 font-mono text-xs font-semibold text-[var(--studio-link)] hover:underline"
                  >
                    Gallery →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Core Studio Capabilities */}
      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STUDIO_PILLARS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="flex flex-col rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-5"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] text-[var(--studio-link)]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="mt-3.5 font-display text-sm font-bold text-[var(--studio-ink)]">
                {card.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--studio-muted)]">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Compact Workflow & Recent History */}
      <div className="mt-12 grid gap-8 border-t border-[var(--studio-border-soft)] pt-8 lg:grid-cols-12">
        <div className={historyItems.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <h2 className="font-display text-base font-bold text-[var(--studio-ink)]">
            01 — 03. Studio Workflow
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            <li className="rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4">
              <p className="text-xs font-semibold text-[var(--studio-ink)]">
                <span className="mr-1.5 font-mono text-[var(--studio-link)]">01.</span>
                Inspect manifests
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)]">
                Reads repos, language bytes, and verified <code className="font-mono">package.json</code> or{' '}
                <code className="font-mono">requirements.txt</code> files.
              </p>
            </li>
            <li className="rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4">
              <p className="text-xs font-semibold text-[var(--studio-ink)]">
                <span className="mr-1.5 font-mono text-[var(--studio-link)]">02.</span>
                Choose Character or Pixel
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)]">
                Pick from {VISUAL_THEME_CATALOG.length} themes across Anime Heroes, Fight Scenes, Cartoons, Marvel &amp; Pixel Studio rooms.
              </p>
            </li>
            <li className="rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4">
              <p className="text-xs font-semibold text-[var(--studio-ink)]">
                <span className="mr-1.5 font-mono text-[var(--studio-link)]">03.</span>
                Export or publish
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)]">
                Download a complete `.zip` bundle or commit straight to GitHub with 30-min sync.
              </p>
            </li>
          </ol>
        </div>

        {historyItems.length > 0 && (
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--studio-ink)]">Recent READMEs</h3>
              <span className="font-mono text-xs text-[var(--studio-muted)] tabular-nums">
                {historyItems.length}
              </span>
            </div>
            <ul className="mt-4 divide-y divide-[var(--studio-border-soft)] rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-4">
              {historyItems.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onRestoreHistory(item)}
                    className="flex w-full items-center justify-between py-2.5 text-left text-xs transition-colors hover:text-[var(--studio-link)]"
                  >
                    <div>
                      <span className="font-mono font-semibold text-[var(--studio-ink)]">
                        @{item.username}
                      </span>
                      <span className="ml-2 text-[var(--studio-muted)]">{item.template_id}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--studio-muted)] tabular-nums">
                      {item.created_at.slice(0, 10)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

