'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileText,
  GitFork,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  DeveloperProfile,
  README_TEMPLATES,
  ReadmeTemplateId,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from '@/lib/devprofile/schemas';
import { getTechStickerSpec } from '@/lib/devprofile/tech.stickers';
import {
  THEME_FAMILIES,
  VISUAL_THEME_CATALOG,
  getVisualThemeSpec,
} from '@/lib/devprofile/visual-themes.catalog';
import { getThemeUiProfile } from '@/lib/devprofile/ui-theme';
import VisualThemeGallery from './VisualThemeGallery';

interface IntelligenceDashboardProps {
  profile: DeveloperProfile;
  aiConfigured: boolean;
  selectedTemplateId: ReadmeTemplateId;
  onSelectTemplate: (templateId: ReadmeTemplateId) => void;
  selectedProjectNames?: string[];
  onChangeSelectedProjects?: (names: string[]) => void;
  isGenerating: boolean;
  generationStageLabel?: string | null;
  streamChars?: number;
  generationError: string | null;
  generationErrorCode: string | null;
  onGenerateAiReadme: (instruction?: string) => void;
  onCompileEvidenceDraft: () => void;
  onOpenSetup: () => void;
  onBack?: () => void;
}

export default function IntelligenceDashboard({
  profile,
  aiConfigured,
  selectedTemplateId,
  onSelectTemplate,
  selectedProjectNames = [],
  onChangeSelectedProjects,
  isGenerating,
  generationStageLabel,
  streamChars = 0,
  generationError,
  generationErrorCode,
  onGenerateAiReadme,
  onCompileEvidenceDraft,
  onOpenSetup,
  onBack,
}: IntelligenceDashboardProps) {
  const [customInstruction, setCustomInstruction] = useState('');
  const [showAllRepos, setShowAllRepos] = useState(false);
  const [repoSearch, setRepoSearch] = useState('');
  const [copiedStickers, setCopiedStickers] = useState(false);
  const [proxyAvatarFailed, setProxyAvatarFailed] = useState(false);
  const [mobileTab, setMobileTab] = useState<'all' | 'themes' | 'stack' | 'activity' | 'projects'>('all');
  const [showAllLangs, setShowAllLangs] = useState(false);
  const [showAllTech, setShowAllTech] = useState(false);
  const [showScopeNotes, setShowScopeNotes] = useState(false);

  const selectedLowerSet = new Set(selectedProjectNames.map((n) => n.toLowerCase()));
  const toggleSelectedProject = (repoName: string) => {
    if (!onChangeSelectedProjects) return;
    const key = repoName.toLowerCase();
    if (selectedLowerSet.has(key)) {
      onChangeSelectedProjects(selectedProjectNames.filter((n) => n.toLowerCase() !== key));
      return;
    }
    if (selectedProjectNames.length >= 6) return;
    onChangeSelectedProjects([...selectedProjectNames, repoName]);
  };
  const filteredSummaryRepos = profile.all_repositories_summary.filter((r) => {
    const q = repoSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      (r.language || '').toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q)
    );
  });

  const user = profile.profile;
  const proxiedAvatarSrc = `/api/readme/avatar?user=${encodeURIComponent(
    user.login
  )}&url=${encodeURIComponent(user.avatar_url)}`;
  const effectiveAvatarSrc = proxyAvatarFailed ? user.avatar_url : proxiedAvatarSrc;
  const stats = profile.statistics;

  const act = profile.activity_summary;

  const stickerNames = Array.from(
    new Set([
      ...profile.languages.slice(0, 12).map((l) => l.name),
      ...profile.technologies.slice(0, 24).map((t) => t.name),
    ])
  );

  const stackPreviewUrl = (() => {
    const sp = new URLSearchParams({
      type: 'stack',
      theme: isVisualShowcaseTemplate(selectedTemplateId)
        ? selectedTemplateId
        : 'anime-naruto-shinobi',
      user: user.login,
      langs: profile.languages
        .slice(0, 12)
        .map((l) => `${l.name}:${l.percentage}`)
        .join(','),
      items: stickerNames.slice(0, 20).join('|'),
      focus: profile.developer_interests
        .slice(0, 3)
        .map((i) => i.domain)
        .join('|'),
    });
    return `/api/readme/pixel-card?${sp.toString()}`;
  })();

  const handleCopyStickerPack = async () => {
    if (stickerNames.length === 0) return;
    try {
      const codeChips = stickerNames
        .map((name) => `\`${getTechStickerSpec(name).name}\``)
        .join(' ');
      await navigator.clipboard.writeText(codeChips);
      setCopiedStickers(true);
      setTimeout(() => setCopiedStickers(false), 2000);
    } catch {
      // Ignore clipboard rejection
    }
  };

  const uiProfile = getThemeUiProfile(selectedTemplateId);
  const activeVisualSpec = uiProfile.isVisual
    ? getVisualThemeSpec(selectedTemplateId as VisualShowcaseTemplateId)
    : null;

  const showThemesSection = mobileTab === 'all' || mobileTab === 'themes';
  const showStackSection = mobileTab === 'all' || mobileTab === 'stack';
  const showActivitySection = mobileTab === 'all' || mobileTab === 'activity';
  const showProjectsSection = mobileTab === 'all' || mobileTab === 'projects';
  const showLeftColumn = showStackSection || showActivitySection;

  return (
    <section className="mx-auto w-full min-w-0 max-w-[1200px] overflow-x-clip px-4 py-5 pb-24 sm:px-6 sm:py-10">
      {/* Anime Studio Developer Header Card */}
      <div className="w-full min-w-0 rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4 shadow-sm sm:p-6">
        {onBack && (
          <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3.5 text-xs font-medium text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] active:scale-[0.98] sm:h-8 sm:px-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Search</span>
            </button>
            <span className="max-w-[58%] truncate font-mono text-[11px] font-semibold text-[var(--studio-link)] sm:max-w-full">
              {uiProfile.env.worldLabel}
            </span>
          </div>
        )}
        <div className="flex min-w-0 flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-6">
          <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
            <Image
              src={effectiveAvatarSrc}
              alt={`${user.login} avatar`}
              width={64}
              height={64}
              referrerPolicy="no-referrer"
              onError={() => {
                if (!proxyAvatarFailed) {
                  setProxyAvatarFailed(true);
                }
              }}
              className="h-14 w-14 shrink-0 rounded-xl border border-[var(--studio-border-soft)] object-cover sm:h-16 sm:w-16"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="break-words font-display text-xl font-bold text-[var(--studio-ink)] sm:text-2xl">
                  {user.name || user.login}
                </h1>
                <a
                  href={user.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-[var(--studio-link)] hover:underline"
                >
                  @{user.login}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              {user.bio && (
                <p className="mt-1 max-w-2xl break-words text-sm text-[var(--studio-muted)]">{user.bio}</p>
              )}
              {(() => {
                const metaItems = [
                  user.location,
                  user.company,
                  user.blog,
                  `${user.followers.toLocaleString()} followers`,
                ].filter((item): item is string => Boolean(item));
                return (
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--studio-muted)] tabular-nums">
                    {metaItems.map((item, idx) => (
                      <span key={`${idx}-${item}`} className="inline-flex max-w-full items-center gap-2.5 break-all">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span className="break-words">{item}</span>
                      </span>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2 sm:items-end">
            <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => onGenerateAiReadme(customInstruction.trim() || undefined)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[var(--studio-accent)] bg-[var(--studio-accent)] px-5 text-sm font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-colors hover:bg-[var(--studio-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-auto"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Generate AI README</span>
              </button>

              <button
                type="button"
                disabled={isGenerating}
                onClick={onCompileEvidenceDraft}
                className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-alt)] px-4 text-sm font-medium text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface)] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-auto"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Quick Draft</span>
              </button>
            </div>

            <div className="text-xs text-[var(--studio-muted)]">
              {isGenerating ? (
                <span className="font-mono text-[var(--studio-link)]">
                  {generationStageLabel || 'Generating AI README...'}
                  {streamChars > 0 ? ` (${streamChars} chars)` : ''}
                </span>
              ) : aiConfigured ? (
                <span>AI writer &amp; auto-arrangement ready</span>
              ) : (
                <span>
                  AI key not configured.{' '}
                  <button
                    type="button"
                    onClick={onOpenSetup}
                    className="font-medium text-[var(--studio-link)] underline underline-offset-2"
                  >
                    Setup details
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="min-w-0 sm:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="dashboard-style-select"
                className="block text-xs font-medium text-[var(--studio-muted)]"
              >
                README Style ({README_TEMPLATES.length} total)
              </label>
              <Link
                href={`/templates?user=${encodeURIComponent(user.login)}&template=${encodeURIComponent(
                  selectedTemplateId
                )}`}
                className="shrink-0 font-mono text-[11px] font-semibold text-[var(--studio-link)] hover:underline sm:hidden"
              >
                Browse Visuals →
              </Link>
            </div>
            <select
              id="dashboard-style-select"
              value={selectedTemplateId}
              onChange={(e) => onSelectTemplate(e.target.value as ReadmeTemplateId)}
              className="mt-1.5 h-11 w-full min-w-0 truncate rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-base text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none sm:h-10 sm:text-sm"
            >
              {THEME_FAMILIES.map((fam) => (
                <optgroup key={fam.id} label={`Visual — ${fam.label}`}>
                  {VISUAL_THEME_CATALOG.filter((t) => t.family === fam.id).map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.tag})
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label="Classic Markdown Layouts">
                {README_TEMPLATES.filter((t) => t.category === 'markdown').map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          <div className="min-w-0 sm:col-span-8">
            <label
              htmlFor="ai-guidance-input"
              className="block text-xs font-medium text-[var(--studio-muted)]"
            >
              Optional AI guidance for tone or layout focus
            </label>
            <div className="relative mt-1.5 min-w-0">
              <input
                id="ai-guidance-input"
                type="text"
                size={1}
                value={customInstruction}
                onChange={(e) => setCustomInstruction(e.target.value)}
                placeholder="e.g. Highlight full-stack projects"
                className="h-11 w-full min-w-0 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] pl-3 pr-10 text-base text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] placeholder:opacity-70 focus:border-[var(--studio-accent)] focus:outline-none sm:h-10 sm:text-sm"
              />
              {customInstruction && (
                <button
                  type="button"
                  aria-label="Clear AI guidance"
                  onClick={() => setCustomInstruction('')}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--studio-muted)] hover:bg-[var(--studio-surface)] hover:text-[var(--studio-ink)] sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {generationError && (
          <div
            role="alert"
            className="mt-4 flex flex-col gap-3 border-t border-amber-500/30 pt-4 text-sm text-amber-500 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {generationErrorCode === 'AI_NOT_CONFIGURED'
                    ? 'AI service requires an API key'
                    : 'AI generation could not complete'}
                </p>
                <p className="mt-0.5 text-xs opacity-90">{generationError}</p>
              </div>
            </div>
            <div className="flex w-full shrink-0 gap-2 sm:w-auto">
              <button
                type="button"
                onClick={onOpenSetup}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-amber-500/40 bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-ink)] sm:h-auto sm:flex-none sm:py-1.5"
              >
                Setup Guide
              </button>
              <button
                type="button"
                onClick={onCompileEvidenceDraft}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[var(--studio-accent)] px-3 text-xs font-semibold text-[var(--studio-accent-fg)] sm:h-auto sm:flex-none sm:py-1.5"
              >
                Use Quick Draft
              </button>
            </div>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="mt-4 grid w-full min-w-0 grid-cols-2 gap-2.5 rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-3 sm:mt-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[var(--studio-border-soft)] sm:px-6 sm:py-5">
        <div className="min-w-0 rounded-xl bg-[var(--studio-surface-alt)]/55 p-3 sm:rounded-none sm:bg-transparent sm:p-0 sm:pr-6">
          <p className="truncate text-[11px] text-[var(--studio-muted)] sm:text-xs">Contributions (1Y)</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--studio-ink)] tabular-nums sm:text-2xl">
            {typeof act.total_contributions_last_year === 'number'
              ? act.total_contributions_last_year.toLocaleString()
              : act.recent_public_events_count.toLocaleString()}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)] tabular-nums sm:text-xs">
            {typeof act.best_streak_days === 'number'
              ? `Current ${act.current_streak_days ?? 0}d · Best ${act.best_streak_days}d`
              : `${act.recent_public_events_count} public events`}
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[var(--studio-surface-alt)]/55 p-3 sm:rounded-none sm:bg-transparent sm:p-0 sm:px-6">
          <p className="truncate text-[11px] text-[var(--studio-muted)] sm:text-xs">Repositories</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--studio-ink)] tabular-nums sm:text-2xl">
            {stats.total_accessible_repos}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)] tabular-nums sm:text-xs">
            {stats.original_repos_count} original · {stats.forked_repos_count} forks
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[var(--studio-surface-alt)]/55 p-3 sm:rounded-none sm:bg-transparent sm:p-0 sm:px-6">
          <p className="truncate text-[11px] text-[var(--studio-muted)] sm:text-xs">Stars &amp; Forks</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--studio-ink)] tabular-nums sm:text-2xl">
            {stats.total_stars.toLocaleString()}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)] tabular-nums sm:text-xs">
            {stats.total_forks.toLocaleString()} forks · {stats.primary_language || 'Mixed'}
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[var(--studio-surface-alt)]/55 p-3 sm:rounded-none sm:bg-transparent sm:p-0 sm:pl-6">
          <p className="truncate text-[11px] text-[var(--studio-muted)] sm:text-xs">Verified Stack Items</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--studio-ink)] tabular-nums sm:text-2xl">
            {profile.technologies.length + profile.languages.length}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)] sm:text-xs">
            {profile.languages.length} langs · {profile.technologies.length} manifests
          </p>
        </div>
      </div>

      {/* Mobile Section Filter Tabs (Instant focus without multi-thousand-px scrolling) */}
      <div
        role="tablist"
        aria-label="Insights sections"
        className="no-scrollbar mt-4 flex w-full min-w-0 items-center gap-1.5 overflow-x-auto pb-1 lg:hidden"
      >
        {(
          [
            { id: 'all', label: 'All Insights' },
            { id: 'themes', label: 'Themes' },
            { id: 'stack', label: `Stack (${stickerNames.length})` },
            { id: 'activity', label: 'Activity' },
            { id: 'projects', label: `Projects (${profile.featured_projects.length})` },
          ] as const
        ).map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobileTab(tab.id)}
              className={`inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                active
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Anime & Visual Showcase Style Gallery */}
      <div
        id="analysis-themes"
        className={`mt-5 w-full min-w-0 scroll-mt-16 border-b border-[var(--studio-border-soft)] pb-6 sm:mt-6 sm:pb-7 ${
          showThemesSection ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="mb-3.5 flex min-w-0 flex-wrap items-center justify-between gap-3 sm:mb-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-[var(--studio-ink)]">
              Anime, Fights, Cartoons &amp; Marvel Themes
            </h2>
            <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
              Live 21:9 previews generated from @{user.login}&apos;s public GitHub profile. Switch universes to transform the entire UI &amp; README.
            </p>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 sm:w-auto sm:gap-3">
            <span className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--studio-muted)] sm:flex-none">
              Selected: {README_TEMPLATES.find((t) => t.id === selectedTemplateId)?.name || 'Naruto — Leaf Shinobi'}
            </span>
            <Link
              href={`/templates?user=${encodeURIComponent(user.login)}&template=${encodeURIComponent(
                selectedTemplateId
              )}`}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3.5 text-xs font-semibold text-[var(--studio-ink)] shadow-xs transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)] sm:h-auto sm:px-2.5 sm:py-1"
            >
              <span>All {VISUAL_THEME_CATALOG.length} Themes</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <VisualThemeGallery
          profile={profile}
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={onSelectTemplate}
          maxItems={8}
          showViewMore
          viewMoreHref={`/templates?user=${encodeURIComponent(
            user.login
          )}&template=${encodeURIComponent(selectedTemplateId)}`}
        />
      </div>

      {/* Main Content Split */}
      <div className="mt-6 grid grid-cols-1 gap-7 sm:mt-8 sm:gap-10 lg:grid-cols-12">
        <div
          className={`min-w-0 w-full space-y-7 sm:space-y-10 lg:col-span-5 ${
            showLeftColumn ? 'block' : 'hidden lg:block'
          }`}
        >
          {stickerNames.length > 0 && (
            <div
              id="analysis-stack"
              className={`w-full min-w-0 scroll-mt-16 ${showStackSection ? 'block' : 'hidden lg:block'}`}
            >
              <div className="flex min-w-0 items-center justify-between gap-2">
                <h2 className="min-w-0 truncate font-display text-base font-semibold text-[var(--studio-ink)]">
                  {uiProfile.env.stackLabel}
                </h2>
                <button
                  type="button"
                  onClick={handleCopyStickerPack}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 px-1 text-xs font-medium text-[var(--studio-muted)] hover:text-[var(--studio-ink)] sm:min-h-0 sm:px-0"
                >
                  {copiedStickers ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedStickers ? 'Copied' : 'Copy Markdown'}</span>
                </button>
              </div>
              {profile.languages.length > 0 && (
                <div
                  className="mt-3 w-full min-w-0 overflow-hidden rounded-xl border border-[var(--studio-border-soft)]"
                  style={{ backgroundColor: activeVisualSpec?.palette.cardBg || '#0d1117' }}
                >
                  <Image
                    src={stackPreviewUrl}
                    alt={`Tech stack with language icons for ${user.login}`}
                    width={840}
                    height={220}
                    referrerPolicy="no-referrer"
                    className="block h-auto w-full"
                  />
                </div>
              )}
              <div className="mt-3 flex w-full min-w-0 flex-wrap gap-1.5 sm:gap-2">
                {stickerNames.map((name) => {
                  const spec = getTechStickerSpec(name);
                  return (
                    <span
                      key={name}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs font-medium sm:py-1"
                      style={{
                        backgroundColor: `#${spec.hex}`,
                        color: spec.logoColor === 'black' ? '#0f172a' : '#ffffff',
                      }}
                    >
                      <Image
                        src={`/api/readme/tech-icon?name=${encodeURIComponent(name)}&size=16`}
                        alt=""
                        width={16}
                        height={16}
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 shrink-0 rounded-[3px]"
                      />
                      <span className="truncate">{spec.name}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Language Distribution */}
          <div
            id="analysis-languages"
            className={`w-full min-w-0 scroll-mt-16 border-t border-[var(--studio-border-soft)] pt-6 ${
              showStackSection ? 'block' : 'hidden lg:block'
            }`}
          >
            <h2 className="font-display text-base font-semibold text-[var(--studio-ink)]">
              Language Distribution
            </h2>
            <p className="mt-1 text-xs text-[var(--studio-muted)]">
              {stats.language_distribution_scope_note}
            </p>

            {profile.languages.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--studio-muted)]">
                No language telemetry returned for accessible repositories.
              </p>
            ) : (
              <>
                <div className="mt-4 w-full min-w-0 space-y-3">
                  {profile.languages.slice(0, 12).map((lang, idx) => {
                    const spec = getTechStickerSpec(lang.name);
                    const hideOnMobile =
                      !showAllLangs && mobileTab !== 'stack' && idx >= 5;
                    return (
                      <div key={lang.name} className={`min-w-0 ${hideOnMobile ? 'hidden sm:block' : 'block'}`}>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex min-w-0 items-center gap-2 font-medium text-[var(--studio-ink)]">
                            <Image
                              src={`/api/readme/tech-icon?name=${encodeURIComponent(lang.name)}&size=18`}
                              alt={`${lang.name} icon`}
                              width={18}
                              height={18}
                              referrerPolicy="no-referrer"
                              className="h-[18px] w-[18px] shrink-0 rounded-[4px]"
                            />
                            <span className="truncate">{lang.name}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[var(--studio-muted)] tabular-nums">
                            {lang.percentage}% · {lang.repo_count}{' '}
                            {lang.repo_count === 1 ? 'repo' : 'repos'}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-surface-alt)]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(2, Math.min(100, lang.percentage))}%`,
                              backgroundColor: `#${spec.hex}`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {profile.languages.length > 5 && mobileTab !== 'stack' && (
                  <button
                    type="button"
                    onClick={() => setShowAllLangs((v) => !v)}
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-xs font-semibold text-[var(--studio-ink)] sm:hidden"
                  >
                    <span>
                      {showAllLangs
                        ? 'Show top 5 languages'
                        : `Show all ${Math.min(12, profile.languages.length)} languages`}
                    </span>
                    {showAllLangs ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Live Activity & Latest Commits */}
          <div
            id="analysis-activity"
            className={`w-full min-w-0 scroll-mt-16 border-t border-[var(--studio-border-soft)] pt-6 ${
              showActivitySection ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[var(--studio-ink)]">
                {uiProfile.env.activityLabel}
              </h2>
              <span className="font-mono text-xs text-[var(--studio-muted)] tabular-nums">
                {typeof act.total_contributions_last_year === 'number'
                  ? `${act.total_contributions_last_year.toLocaleString()} contributions (1Y)`
                  : `${act.recent_public_events_count} recent events`}
              </span>
            </div>

            {act.contribution_weeks && act.contribution_weeks.length > 0 && (
              <div
                className="mt-3 w-full min-w-0 overflow-hidden rounded-xl border border-[var(--studio-border-soft)] p-3"
                style={{ backgroundColor: activeVisualSpec?.palette.cardBg || '#0d1117' }}
              >
                <div className="w-full overflow-x-auto pb-1">
                  <div className="inline-flex gap-[3px] sm:gap-1">
                    {act.contribution_weeks.slice(-17).map((week, wi) => (
                      <div key={wi} className="flex flex-col gap-[3px] sm:gap-1">
                        {week.map((lvl, di) => {
                          const cellBg =
                            lvl >= 4
                              ? 'bg-emerald-400'
                              : lvl === 3
                              ? 'bg-emerald-500'
                              : lvl === 2
                              ? 'bg-emerald-700'
                              : lvl === 1
                              ? 'bg-emerald-900'
                              : 'bg-slate-800';
                          return <span key={di} className={`h-2.5 w-2.5 rounded-[2px] ${cellBg}`} />;
                        })}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-slate-300 tabular-nums">
                  <span>Current: {act.current_streak_days ?? 0}d</span>
                  <span>Best: {act.best_streak_days ?? 0}d</span>
                  <span>Events: {act.recent_public_events_count}</span>
                  {(act.pull_requests_count ?? 0) > 0 && (
                    <span>PRs: {act.pull_requests_count}</span>
                  )}
                </div>
              </div>
            )}

            {act.recent_commits && act.recent_commits.length > 0 && (
              <div className="mt-3.5 min-w-0 space-y-1.5">
                <p className="text-xs font-medium text-[var(--studio-ink)]">Latest Public Commits</p>
                <ul className="min-w-0 divide-y divide-[var(--studio-border-soft)] text-xs">
                  {act.recent_commits.slice(0, 4).map((c, idx) => (
                    <li key={`${c.repo}-${idx}`} className="min-w-0 break-words py-2 sm:py-1.5">
                      <span className="font-mono font-semibold text-[var(--studio-ink)]">
                        {c.repo.includes('/') ? c.repo.split('/').slice(1).join('/') : c.repo}
                      </span>
                      <span className="mx-1.5 text-[var(--studio-muted)]">·</span>
                      <span className="break-words text-[var(--studio-muted)]">{c.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Verified Technologies Table / Mobile Cards */}
          <div
            className={`w-full min-w-0 border-t border-[var(--studio-border-soft)] pt-6 ${
              showStackSection ? 'block' : 'hidden lg:block'
            }`}
          >
            <h2 className="font-display text-base font-semibold text-[var(--studio-ink)]">
              Verified Technology Evidence
            </h2>
            <p className="mt-1 text-xs text-[var(--studio-muted)]">
              Extracted from dependency manifests and configuration files.
            </p>

            {profile.technologies.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--studio-muted)]">
                No dependency manifests found in inspected root directories.
              </p>
            ) : (
              <>
                {/* Phone-optimized clean list rows */}
                <ul className="mt-3 w-full min-w-0 divide-y divide-[var(--studio-border-soft)] sm:hidden">
                  {profile.technologies
                    .slice(0, showAllTech || mobileTab === 'stack' ? 24 : 8)
                    .map((tech) => (
                      <li
                        key={tech.name}
                        className="flex min-w-0 items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <Image
                            src={`/api/readme/tech-icon?name=${encodeURIComponent(tech.name)}&size=18`}
                            alt=""
                            width={18}
                            height={18}
                            referrerPolicy="no-referrer"
                            className="h-[18px] w-[18px] shrink-0 rounded-[4px]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-[var(--studio-ink)]">
                              {tech.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-[var(--studio-muted)]">
                              {tech.category} · {tech.source_file}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--studio-ink)] tabular-nums">
                          {tech.repo_count ?? 1}{' '}
                          {(tech.repo_count ?? 1) === 1 ? 'repo' : 'repos'}
                        </span>
                      </li>
                    ))}
                </ul>

                {profile.technologies.length > 8 && mobileTab !== 'stack' && (
                  <button
                    type="button"
                    onClick={() => setShowAllTech((v) => !v)}
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-xs font-semibold text-[var(--studio-ink)] sm:hidden"
                  >
                    <span>
                      {showAllTech
                        ? 'Show top 8 technologies'
                        : `Show all ${Math.min(24, profile.technologies.length)} technologies`}
                    </span>
                    {showAllTech ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}

                {/* Desktop & Tablet compact table */}
                <div className="mt-4 hidden overflow-x-auto sm:block">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--studio-border-soft)] text-[var(--studio-muted)]">
                        <th className="pb-2 font-medium">Technology</th>
                        <th className="pb-2 font-medium">Category</th>
                        <th className="pb-2 font-medium">Source</th>
                        <th className="pb-2 text-right font-medium">Repos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--studio-border-soft)]">
                      {profile.technologies.slice(0, 24).map((tech) => (
                        <tr key={tech.name}>
                          <td className="py-2 pr-2 font-medium text-[var(--studio-ink)]">
                            <div className="flex items-center gap-2">
                              <Image
                                src={`/api/readme/tech-icon?name=${encodeURIComponent(tech.name)}&size=16`}
                                alt=""
                                width={16}
                                height={16}
                                referrerPolicy="no-referrer"
                                className="h-4 w-4 shrink-0 rounded-[3px]"
                              />
                              <span>{tech.name}</span>
                            </div>
                          </td>
                          <td className="py-2 capitalize text-[var(--studio-muted)]">{tech.category}</td>
                          <td className="py-2 pr-2 font-mono text-[var(--studio-muted)]">{tech.source_file}</td>
                          <td className="py-2 text-right font-mono text-[var(--studio-ink)] tabular-nums">
                            {tech.repo_count ?? 1}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Inferred Focus & Limitations */}
          <div
            className={`w-full min-w-0 border-t border-[var(--studio-border-soft)] pt-6 ${
              showActivitySection ? 'block' : 'hidden lg:block'
            }`}
          >
            <h2 className="font-display text-base font-semibold text-[var(--studio-ink)]">
              {uiProfile.env.focusLabel}
            </h2>

            {profile.developer_interests.length > 0 && (
              <ul className="mt-3 min-w-0 divide-y divide-[var(--studio-border-soft)]">
                {profile.developer_interests.map((interest) => (
                  <li key={interest.domain} className="min-w-0 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-semibold text-[var(--studio-ink)]">{interest.domain}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[var(--studio-muted)]">
                        {interest.confidence}
                      </span>
                    </div>
                    <p className="mt-1 break-words text-[var(--studio-muted)]">{interest.evidence_summary}</p>
                  </li>
                ))}
              </ul>
            )}

            {profile.limitations.length > 0 && (
              <div className="mt-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowScopeNotes((v) => !v)}
                  className="inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[var(--studio-link)] sm:hidden"
                >
                  <span>
                    {showScopeNotes
                      ? 'Hide data scope notes'
                      : `Show data scope notes (${profile.limitations.length})`}
                  </span>
                  {showScopeNotes ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <ul
                  className={`mt-2 list-disc space-y-1 break-words pl-4 text-xs text-[var(--studio-muted)] ${
                    showScopeNotes ? 'block' : 'hidden sm:block'
                  }`}
                >
                  {profile.limitations.map((lim, i) => (
                    <li key={i} className="break-words">{lim}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Top Ranked Repositories */}
        <div
          id="analysis-projects"
          className={`min-w-0 w-full scroll-mt-16 space-y-8 sm:space-y-10 lg:col-span-7 ${
            showProjectsSection ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="min-w-0 w-full">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--studio-border-soft)] pb-3">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[var(--studio-ink)]">
                  {uiProfile.env.projectsLabel}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
                  {selectedProjectNames.length > 0
                    ? `Showing ${selectedProjectNames.length}/6 manually picked projects in your README.`
                    : 'Auto-picking highest-scored repositories. Pick specific repos below to override.'}
                </p>
              </div>
              <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
                {selectedProjectNames.length > 0 && onChangeSelectedProjects && (
                  <button
                    type="button"
                    onClick={() => onChangeSelectedProjects([])}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)] sm:h-auto sm:flex-none sm:rounded-md sm:px-2.5 sm:py-1"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset to Auto-Top</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAllRepos(true)}
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)] sm:h-auto sm:flex-none sm:rounded-md sm:px-2.5 sm:py-1"
                >
                  Choose from all ({profile.all_repositories_summary.length})
                </button>
              </div>
            </div>

            {selectedProjectNames.length > 0 && (
              <div className="mt-3 flex min-w-0 flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--studio-muted)]">Selected:</span>
                {selectedProjectNames.map((name, idx) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSelectedProject(name)}
                    title="Click to remove"
                    className="inline-flex h-9 max-w-full items-center gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-accent)] px-3 font-mono text-[11px] font-medium text-[var(--studio-accent-fg)] sm:h-auto sm:rounded-md sm:px-2 sm:py-0.5"
                  >
                    <span>#{idx + 1}</span>
                    <span className="max-w-[140px] truncate">{name}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}

            <div className="min-w-0 divide-y divide-[var(--studio-border-soft)]">
              {profile.featured_projects.map((repo) => {
                const isSelected = selectedLowerSet.has(repo.name.toLowerCase());
                const disableAdd = !isSelected && selectedProjectNames.length >= 6;
                return (
                  <article key={repo.id} className="min-w-0 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--studio-muted)]">
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noreferrer"
                            className="break-all font-mono text-sm font-semibold text-[var(--studio-ink)] hover:text-[var(--studio-link)] hover:underline"
                          >
                            {repo.name}
                          </a>
                          <span aria-hidden="true">·</span>
                          <span>{repo.category}</span>
                          {repo.fork && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-500">Fork</span>
                            </>
                          )}
                          {repo.archived && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Archived</span>
                            </>
                          )}
                        </div>
                        {/* Desktop full description beside score/pick */}
                        <p className="mt-1 hidden text-sm text-[var(--studio-muted)] sm:block">
                          {repo.description || repo.readme_summary || 'No repository description provided.'}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                        {onChangeSelectedProjects && (
                          <button
                            type="button"
                            disabled={disableAdd}
                            onClick={() => toggleSelectedProject(repo.name)}
                            className={`hidden h-auto items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors sm:inline-flex ${
                              isSelected
                                ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                                : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] disabled:opacity-40'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                            <span>{isSelected ? 'Selected' : 'Pick'}</span>
                          </button>
                        )}
                        <div className="text-right">
                          <span className="font-mono text-base font-bold text-[var(--studio-ink)] tabular-nums sm:text-lg">
                            {repo.ranking.total_score}
                          </span>
                          <span className="block text-[10px] text-[var(--studio-muted)] sm:text-[11px]">/ 100</span>
                        </div>
                      </div>
                    </div>

                    {/* Full-width mobile description so it never squishes next to Pick button */}
                    <p className="mt-1.5 break-words text-sm leading-relaxed text-[var(--studio-muted)] sm:hidden">
                      {repo.description || repo.readme_summary || 'No repository description provided.'}
                    </p>

                    <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-[var(--studio-muted)] sm:mt-2.5">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1">
                        {repo.primary_language && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--studio-ink)]">
                            <Image
                              src={`/api/readme/tech-icon?name=${encodeURIComponent(
                                repo.primary_language
                              )}&size=14`}
                              alt=""
                              width={14}
                              height={14}
                              referrerPolicy="no-referrer"
                              className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                            />
                            <span>{repo.primary_language}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                          {repo.forks_count}
                        </span>
                        {repo.license && <span>{repo.license}</span>}
                        {repo.detected_technologies.length > 0 && (
                          <span className="min-w-0 break-words font-mono text-[11px] text-[var(--studio-muted)]">
                            {repo.detected_technologies
                              .slice(0, 5)
                              .map((t) => t.name)
                              .join(' · ')}
                          </span>
                        )}
                      </div>

                      {onChangeSelectedProjects && (
                        <button
                          type="button"
                          disabled={disableAdd}
                          onClick={() => toggleSelectedProject(repo.name)}
                          className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] sm:hidden ${
                            isSelected
                              ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                              : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] disabled:opacity-40'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{isSelected ? 'Selected' : 'Pick for README'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {profile.all_repositories_summary.length > 0 && (
            <div className="min-w-0 w-full border-t border-[var(--studio-border-soft)] pt-6">
              <div className="flex min-w-0 items-center justify-between gap-2">
                <h2 className="min-w-0 truncate font-display text-base font-semibold text-[var(--studio-ink)]">
                  All Analyzed Repositories ({profile.all_repositories_summary.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllRepos((v) => !v)}
                  className="inline-flex h-10 shrink-0 items-center rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-link)] hover:underline sm:h-auto sm:border-0 sm:bg-transparent sm:px-0"
                >
                  {showAllRepos ? 'Hide list' : 'Show all & select'}
                </button>
              </div>

              {showAllRepos && (
                <div className="mt-4 min-w-0 space-y-3">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <div className="relative min-w-0 w-full flex-1">
                      <Search
                        className="pointer-events-none absolute top-3.5 left-3 h-3.5 w-3.5 text-[var(--studio-muted)] sm:top-2.5 sm:left-2.5"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        size={1}
                        value={repoSearch}
                        onChange={(e) => setRepoSearch(e.target.value)}
                        placeholder="Search repositories..."
                        className="h-11 w-full min-w-0 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] pl-9 pr-10 text-base text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] placeholder:opacity-70 focus:border-[var(--studio-accent)] focus:outline-none sm:h-8 sm:rounded-md sm:pl-8 sm:pr-8 sm:text-xs"
                      />
                      {repoSearch && (
                        <button
                          type="button"
                          aria-label="Clear repository search"
                          onClick={() => setRepoSearch('')}
                          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--studio-muted)] hover:bg-[var(--studio-surface-alt)] sm:h-7 sm:w-7"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--studio-muted)]">
                      Pick up to 6 repositories ({selectedProjectNames.length}/6 chosen)
                    </span>
                  </div>

                  {/* Mobile Full-Row Tap List */}
                  <ul className="w-full min-w-0 divide-y divide-[var(--studio-border-soft)] overflow-hidden rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] sm:hidden">
                    {filteredSummaryRepos.map((r) => {
                      const isChecked = selectedLowerSet.has(r.name.toLowerCase());
                      const disableCheck = !isChecked && selectedProjectNames.length >= 6;
                      return (
                        <li key={r.full_name} className="min-w-0">
                          <button
                            type="button"
                            disabled={!onChangeSelectedProjects || disableCheck}
                            onClick={() => toggleSelectedProject(r.name)}
                            className="flex min-h-[56px] w-full min-w-0 items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--studio-surface-alt)] disabled:opacity-45"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              {onChangeSelectedProjects && (
                                <span
                                  aria-hidden="true"
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                    isChecked
                                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-alt)]'
                                  }`}
                                >
                                  {isChecked && <Check className="h-3.5 w-3.5" />}
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-mono text-xs font-semibold text-[var(--studio-ink)]">
                                  {r.name}
                                </p>
                                <p className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--studio-muted)]">
                                  <span>{r.language || (r.fork ? 'Fork' : 'Original')}</span>
                                  <span>·</span>
                                  <span className="tabular-nums">★ {r.stars}</span>
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-bold text-[var(--studio-ink)] tabular-nums">
                              {r.total_score}/100
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--studio-border-soft)] text-[var(--studio-muted)]">
                          {onChangeSelectedProjects && (
                            <th className="w-10 pb-2 font-medium">Pick</th>
                          )}
                          <th className="pb-2 font-medium">Repository</th>
                          <th className="pb-2 font-medium">Type</th>
                          <th className="pb-2 font-medium">Lang</th>
                          <th className="pb-2 text-right font-medium">Stars</th>
                          <th className="pb-2 text-right font-medium">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--studio-border-soft)]">
                        {filteredSummaryRepos.map((r) => {
                          const isChecked = selectedLowerSet.has(r.name.toLowerCase());
                          const disableCheck = !isChecked && selectedProjectNames.length >= 6;
                          return (
                            <tr key={r.full_name}>
                              {onChangeSelectedProjects && (
                                <td className="py-2">
                                  <input
                                    type="checkbox"
                                    aria-label={`Include ${r.name} in README`}
                                    checked={isChecked}
                                    disabled={disableCheck}
                                    onChange={() => toggleSelectedProject(r.name)}
                                    className="h-3.5 w-3.5 rounded accent-[var(--studio-accent)]"
                                  />
                                </td>
                              )}
                              <td className="py-2 font-mono font-medium text-[var(--studio-ink)]">
                                <a
                                  href={r.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:underline"
                                >
                                  {r.name}
                                </a>
                              </td>
                              <td className="py-2 text-[var(--studio-muted)]">
                                {r.fork ? 'Fork' : r.archived ? 'Archived' : 'Original'}
                              </td>
                              <td className="py-2 text-[var(--studio-muted)]">
                                {r.language ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <Image
                                      src={`/api/readme/tech-icon?name=${encodeURIComponent(
                                        r.language
                                      )}&size=14`}
                                      alt=""
                                      width={14}
                                      height={14}
                                      referrerPolicy="no-referrer"
                                      className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                                    />
                                    <span>{r.language}</span>
                                  </span>
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td className="py-2 text-right font-mono tabular-nums">{r.stars}</td>
                              <td className="py-2 text-right font-mono font-semibold text-[var(--studio-ink)] tabular-nums">
                                {r.total_score}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Mobile Action Card so phone users don't have to scroll back to top */}
      <div className="mt-8 w-full min-w-0 rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4 shadow-sm lg:hidden">
        <p className="font-display text-sm font-bold text-[var(--studio-ink)]">
          Ready to compile @{user.login}&apos;s README?
        </p>
        <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
          Generate with AI layout arrangement or compile an instant Evidence Draft.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => onGenerateAiReadme(customInstruction.trim() || undefined)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--studio-accent)] px-4 text-sm font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)] active:scale-[0.98] disabled:opacity-60"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Generate AI README</span>
          </button>
          <button
            type="button"
            disabled={isGenerating}
            onClick={onCompileEvidenceDraft}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-alt)] px-4 text-sm font-medium text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface)] active:scale-[0.98] disabled:opacity-60"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Quick Draft</span>
          </button>
        </div>
      </div>
    </section>
  );
}
