'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  GitFork,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  DeveloperProfile,
  README_TEMPLATES,
  ReadmeTemplateId,
  isVisualShowcaseTemplate,
} from '@/lib/devprofile/schemas';
import { getTechStickerSpec } from '@/lib/devprofile/tech.stickers';
import { THEME_FAMILIES, VISUAL_THEME_CATALOG } from '@/lib/devprofile/visual-themes.catalog';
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
      theme: isVisualShowcaseTemplate(selectedTemplateId) ? selectedTemplateId : 'pixel-studio',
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

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      {/* Unboxed Developer Header */}
      <div className="border-b border-slate-200 pb-6">
        {onBack && (
          <div className="mb-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Search</span>
            </button>
          </div>
        )}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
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
              className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display text-2xl font-bold text-slate-950">
                  {user.name || user.login}
                </h1>
                <a
                  href={user.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-sm text-blue-600 hover:underline"
                >
                  @{user.login}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              {user.bio && <p className="mt-1 max-w-2xl text-sm text-slate-600">{user.bio}</p>}
              {(() => {
                const metaItems = [
                  user.location,
                  user.company,
                  user.blog,
                  `${user.followers.toLocaleString()} followers`,
                ].filter((item): item is string => Boolean(item));
                return (
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 tabular-nums">
                    {metaItems.map((item, idx) => (
                      <span key={`${idx}-${item}`} className="inline-flex items-center gap-2.5">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => onGenerateAiReadme(customInstruction.trim() || undefined)}
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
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
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Quick Draft</span>
              </button>
            </div>

            <div className="text-xs text-slate-500">
              {isGenerating ? (
                <span className="font-mono text-emerald-700">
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
                    className="font-medium text-blue-600 underline underline-offset-2"
                  >
                    Setup details
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="dashboard-style-select" className="block text-xs font-medium text-slate-600">
              README Style ({README_TEMPLATES.length} total)
            </label>
            <select
              id="dashboard-style-select"
              value={selectedTemplateId}
              onChange={(e) => onSelectTemplate(e.target.value as ReadmeTemplateId)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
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
          <div className="sm:col-span-8">
            <label htmlFor="ai-guidance-input" className="block text-xs font-medium text-slate-600">
              Optional AI guidance for tone or layout focus
            </label>
            <input
              id="ai-guidance-input"
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="e.g. Highlight full-stack projects first and keep the bio concise"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {generationError && (
          <div
            role="alert"
            className="mt-4 flex flex-col gap-3 border-t border-amber-200 pt-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {generationErrorCode === 'AI_NOT_CONFIGURED'
                    ? 'AI service requires an API key'
                    : 'AI generation could not complete'}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">{generationError}</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={onOpenSetup}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50"
              >
                Setup Guide
              </button>
              <button
                type="button"
                onClick={onCompileEvidenceDraft}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Use Quick Draft
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Unboxed KPI Strip */}
      <div className="grid grid-cols-2 gap-6 border-b border-slate-200 py-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-200">
        <div className="sm:pr-6">
          <p className="text-xs text-slate-500">Contributions (1Y)</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {typeof act.total_contributions_last_year === 'number'
              ? act.total_contributions_last_year.toLocaleString()
              : act.recent_public_events_count.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {typeof act.best_streak_days === 'number'
              ? `Current ${act.current_streak_days ?? 0}d · Best ${act.best_streak_days}d streak`
              : `${act.recent_public_events_count} recent public events`}
          </p>
        </div>

        <div className="sm:px-6">
          <p className="text-xs text-slate-500">Repositories</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {stats.total_accessible_repos}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {stats.original_repos_count} original · {stats.forked_repos_count} forks
          </p>
        </div>

        <div className="sm:px-6">
          <p className="text-xs text-slate-500">Stars &amp; Forks</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {stats.total_stars.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {stats.total_forks.toLocaleString()} forks · {stats.primary_language || 'Mixed'}
          </p>
        </div>

        <div className="sm:pl-6">
          <p className="text-xs text-slate-500">Verified Stack Items</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {profile.technologies.length + profile.languages.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {profile.languages.length} languages · {profile.technologies.length} manifests
          </p>
        </div>
      </div>

      {/* Visual Showcase Style Gallery */}
      <div className="border-b border-slate-200 py-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950">
              Visual Showcase Styles
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live previews generated from @{user.login}&apos;s public GitHub profile. Click any style or explore all {VISUAL_THEME_CATALOG.length} themes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-slate-500">
              Selected: {README_TEMPLATES.find((t) => t.id === selectedTemplateId)?.name || 'Pixel Studio'}
            </span>
            <Link
              href={`/templates?user=${encodeURIComponent(user.login)}&template=${encodeURIComponent(
                selectedTemplateId
              )}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50"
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

      {/* Main Content Split (Whitespace & Hairlines instead of nested boxes) */}
      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-5">
          {stickerNames.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-950">
                  Stack Badges
                </h2>
                <button
                  type="button"
                  onClick={handleCopyStickerPack}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950"
                >
                  {copiedStickers ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedStickers ? 'Copied' : 'Copy Markdown'}</span>
                </button>
              </div>
              {profile.languages.length > 0 && (
                <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
                  <Image
                    src={stackPreviewUrl}
                    alt={`Tech stack with language icons for ${user.login}`}
                    width={840}
                    height={220}
                    referrerPolicy="no-referrer"
                    className="h-auto w-full"
                  />
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {stickerNames.map((name) => {
                  const spec = getTechStickerSpec(name);
                  return (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium"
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
                      <span>{spec.name}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Language Distribution */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Language Distribution
            </h2>
            <p className="mt-1 text-xs text-slate-500">{stats.language_distribution_scope_note}</p>

            {profile.languages.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No language telemetry returned for accessible repositories.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {profile.languages.slice(0, 12).map((lang) => {
                  const spec = getTechStickerSpec(lang.name);
                  return (
                    <div key={lang.name}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                          <Image
                            src={`/api/readme/tech-icon?name=${encodeURIComponent(lang.name)}&size=18`}
                            alt={`${lang.name} icon`}
                            width={18}
                            height={18}
                            referrerPolicy="no-referrer"
                            className="h-[18px] w-[18px] shrink-0 rounded-[4px]"
                          />
                          <span>{lang.name}</span>
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {lang.percentage}% · {lang.repo_count}{' '}
                          {lang.repo_count === 1 ? 'repo' : 'repos'}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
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
            )}
          </div>

          {/* Live Activity & Latest Commits */}
          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-950">
                Real GitHub Activity
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {typeof act.total_contributions_last_year === 'number'
                  ? `${act.total_contributions_last_year.toLocaleString()} contributions (1Y)`
                  : `${act.recent_public_events_count} recent events`}
              </span>
            </div>

            {act.contribution_weeks && act.contribution_weeks.length > 0 && (
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3">
                <div className="inline-flex gap-1">
                  {act.contribution_weeks.slice(-17).map((week, wi) => (
                    <div key={wi} className="flex flex-col gap-1">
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
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-slate-300 tabular-nums">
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
              <div className="mt-3 space-y-1.5">
                <p className="text-xs font-medium text-slate-700">Latest Public Commits</p>
                <ul className="divide-y divide-slate-100 text-xs">
                  {act.recent_commits.slice(0, 4).map((c, idx) => (
                    <li key={`${c.repo}-${idx}`} className="py-1.5">
                      <span className="font-mono font-semibold text-slate-800">
                        {c.repo.includes('/') ? c.repo.split('/').slice(1).join('/') : c.repo}
                      </span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="text-slate-600">{c.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Verified Technologies Table */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Verified Technology Evidence
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Extracted from dependency manifests and configuration files.
            </p>

            {profile.technologies.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No dependency manifests found in inspected root directories.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2 font-medium">Technology</th>
                      <th className="pb-2 font-medium">Category</th>
                      <th className="pb-2 font-medium">Source</th>
                      <th className="pb-2 text-right font-medium">Repos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profile.technologies.slice(0, 24).map((tech) => (
                      <tr key={tech.name}>
                        <td className="py-2 font-medium text-slate-900">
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
                        <td className="py-2 capitalize text-slate-600">{tech.category}</td>
                        <td className="py-2 font-mono text-slate-500">{tech.source_file}</td>
                        <td className="py-2 text-right font-mono text-slate-700 tabular-nums">
                          {tech.repo_count ?? 1}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Inferred Focus & Limitations */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Focus Areas &amp; Scope
            </h2>

            {profile.developer_interests.length > 0 && (
              <ul className="mt-3 divide-y divide-slate-100">
                {profile.developer_interests.map((interest) => (
                  <li key={interest.domain} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{interest.domain}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {interest.confidence}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{interest.evidence_summary}</p>
                  </li>
                ))}
              </ul>
            )}

            <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-500">
              {profile.limitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Top Ranked Repositories */}
        <div className="space-y-10 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-950">
                  Top Ranked Repositories
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedProjectNames.length > 0
                    ? `Showing ${selectedProjectNames.length}/6 manually picked projects in your README.`
                    : 'Auto-picking highest-scored repositories. Pick specific repos below to override.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedProjectNames.length > 0 && onChangeSelectedProjects && (
                  <button
                    type="button"
                    onClick={() => onChangeSelectedProjects([])}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset to Auto-Top</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAllRepos(true)}
                  className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Choose from all ({profile.all_repositories_summary.length})
                </button>
              </div>
            </div>

            {selectedProjectNames.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500">Selected:</span>
                {selectedProjectNames.map((name, idx) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSelectedProject(name)}
                    title="Click to remove"
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-900 hover:bg-emerald-100"
                  >
                    <span>#{idx + 1}</span>
                    <span>{name}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}

            <div className="divide-y divide-slate-200">
              {profile.featured_projects.map((repo) => {
                const isSelected = selectedLowerSet.has(repo.name.toLowerCase());
                const disableAdd = !isSelected && selectedProjectNames.length >= 6;
                return (
                  <article key={repo.id} className="py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-sm font-semibold text-slate-950 hover:text-blue-600 hover:underline"
                          >
                            {repo.name}
                          </a>
                          <span aria-hidden="true">·</span>
                          <span>{repo.category}</span>
                          {repo.fork && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700">Fork</span>
                            </>
                          )}
                          {repo.archived && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Archived</span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                          {repo.description || repo.readme_summary || 'No repository description provided.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {onChangeSelectedProjects && (
                          <button
                            type="button"
                            disabled={disableAdd}
                            onClick={() => toggleSelectedProject(repo.name)}
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                              isSelected
                                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                            <span>{isSelected ? 'Selected' : 'Pick'}</span>
                          </button>
                        )}
                        <div className="text-right">
                          <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                            {repo.ranking.total_score}
                          </span>
                          <span className="block text-[11px] text-slate-400">/ 100</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      {repo.primary_language && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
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
                        <GitFork className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {repo.forks_count}
                      </span>
                      {repo.license && <span>{repo.license}</span>}
                      {repo.detected_technologies.length > 0 && (
                        <span className="font-mono text-[11px] text-slate-500">
                          {repo.detected_technologies
                            .slice(0, 5)
                            .map((t) => t.name)
                            .join(' · ')}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {profile.all_repositories_summary.length > 0 && (
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-950">
                  All Analyzed Repositories ({profile.all_repositories_summary.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllRepos((v) => !v)}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  {showAllRepos ? 'Hide list' : 'Show all & select'}
                </button>
              </div>

              {showAllRepos && (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search
                        className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={repoSearch}
                        onChange={(e) => setRepoSearch(e.target.value)}
                        placeholder="Search repositories by name or language..."
                        className="h-8 w-full rounded-md border border-slate-300 bg-white pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Pick up to 6 repositories ({selectedProjectNames.length}/6 chosen)
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          {onChangeSelectedProjects && (
                            <th className="w-10 pb-2 font-medium">Pick</th>
                          )}
                          <th className="pb-2 font-medium">Repository</th>
                          <th className="pb-2 font-medium">Type</th>
                          <th className="pb-2 font-medium">Language</th>
                          <th className="pb-2 text-right font-medium">Stars</th>
                          <th className="pb-2 text-right font-medium">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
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
                                    className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600"
                                  />
                                </td>
                              )}
                              <td className="py-2 font-mono font-medium text-slate-900">
                                <a
                                  href={r.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:underline"
                                >
                                  {r.name}
                                </a>
                              </td>
                              <td className="py-2 text-slate-600">
                                {r.fork ? 'Fork' : r.archived ? 'Archived' : 'Original'}
                              </td>
                              <td className="py-2 text-slate-600">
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
                              <td className="py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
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
    </section>
  );
}
