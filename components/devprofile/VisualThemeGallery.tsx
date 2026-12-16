'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import {
  DeveloperProfile,
  README_TEMPLATES,
  ReadmeTemplateId,
  VisualShowcaseTemplateId,
  isVisualShowcaseTemplate,
} from '@/lib/devprofile/schemas';
import { encodeContributionWeeks } from '@/lib/devprofile/pixel-studio.assets';
import { THEME_FAMILIES, getVisualThemeSpec } from '@/lib/devprofile/visual-themes.catalog';

interface VisualThemeGalleryProps {
  profile: DeveloperProfile;
  selectedTemplateId: ReadmeTemplateId;
  onSelectTemplate: (templateId: ReadmeTemplateId) => void;
  compact?: boolean;
  maxItems?: number;
  showViewMore?: boolean;
  viewMoreHref?: string;
}

export function buildVisualHeroPreviewUrl(
  theme: VisualShowcaseTemplateId,
  profile: DeveloperProfile
): string {
  const user = profile.profile;
  const displayName = user.name || user.login;
  const act = profile.activity_summary;
  const spec = getVisualThemeSpec(theme);
  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.map((c) => c.message).slice(0, 4)
      : profile.featured_projects
          .slice(0, 4)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const sp = new URLSearchParams();
  if (spec.engine === 'pixel-room') {
    sp.set('type', 'room');
    sp.set('theme', theme);
    sp.set('user', user.login);
    sp.set('name', displayName);
    if (user.location) sp.set('loc', user.location);
    if (commitLines.length > 0) sp.set('commits', commitLines.join('|'));
    sp.set(
      'langs',
      profile.languages
        .slice(0, 8)
        .map((l) => l.name)
        .join(',')
    );
  } else {
    sp.set('type', 'hero');
    sp.set('theme', theme);
    sp.set('user', user.login);
    if (user.avatar_url) sp.set('avatar', user.avatar_url);
    sp.set('name', displayName);
    if (user.bio) sp.set('bio', user.bio);
    if (user.location) sp.set('loc', user.location);
    sp.set('repos', String(profile.statistics.original_repos_count));
    sp.set('stars', String(profile.statistics.total_stars));
    sp.set('events', String(act.recent_public_events_count));
    sp.set('followers', String(user.followers));
    if (typeof act.total_contributions_last_year === 'number') {
      sp.set('contribs', String(act.total_contributions_last_year));
    }
    if (typeof act.current_streak_days === 'number') {
      sp.set('streak', String(act.current_streak_days));
    }
    if (typeof act.best_streak_days === 'number') {
      sp.set('bstreak', String(act.best_streak_days));
    }
    const weeksEncoded = encodeContributionWeeks(act.contribution_weeks);
    if (weeksEncoded) sp.set('weeks', weeksEncoded);
    sp.set(
      'langs',
      profile.languages
        .slice(0, 10)
        .map((l) => `${l.name}:${l.percentage}`)
        .join(',')
    );
    if (commitLines.length > 0) sp.set('commits', commitLines.join('|'));
    sp.set(
      'projs',
      profile.featured_projects
        .slice(0, 6)
        .map((p) => `${p.name}:${p.stargazers_count}:${p.primary_language || 'Code'}`)
        .join('|')
    );
  }
  return `/api/readme/pixel-card?${sp.toString()}`;
}

const FEATURED_VISUAL_IDS: ReadonlyArray<VisualShowcaseTemplateId> = [
  'fight-gojo-sukuna',
  'fight-naruto-sasuke',
  'cartoon-oggy-house',
  'cartoon-tom-jerry',
  'marvel-ironman-thanos',
  'marvel-spiderman-swing',
  'anime-naruto-shinobi',
  'anime-obito-moon',
];

const GALLERY_FILTER_TABS = [
  { id: 'featured', label: 'Featured Mix' },
  { id: 'anime-fights', label: 'Anime Fights & Viral' },
  { id: 'cartoon-studio', label: 'Cartoons' },
  { id: 'marvel-studio', label: 'Marvel Heroes & Fights' },
  { id: 'anime-studio', label: 'Anime Heroes' },
  { id: 'pixel-arcade', label: 'Pixel Studio' },
] as const;

export default function VisualThemeGallery({
  profile,
  selectedTemplateId,
  onSelectTemplate,
  compact = false,
  maxItems = 8,
  showViewMore = true,
  viewMoreHref,
}: VisualThemeGalleryProps) {
  const [activeTab, setActiveTab] = useState<(typeof GALLERY_FILTER_TABS)[number]['id']>('featured');

  const allVisualTemplates = useMemo(
    () => README_TEMPLATES.filter((tpl) => tpl.category === 'visual'),
    []
  );

  const displayedTemplates = useMemo(() => {
    let basePool: typeof allVisualTemplates;
    if (activeTab === 'featured') {
      const featured = FEATURED_VISUAL_IDS.map((id) =>
        allVisualTemplates.find((t) => t.id === id)
      ).filter((t): t is (typeof allVisualTemplates)[number] => Boolean(t));
      basePool = featured.length >= maxItems ? featured : allVisualTemplates;
    } else {
      basePool = allVisualTemplates.filter((t) => t.family === activeTab);
    }

    const sliced = basePool.slice(0, maxItems);

    if (
      activeTab === 'featured' &&
      isVisualShowcaseTemplate(selectedTemplateId) &&
      !sliced.some((t) => t.id === selectedTemplateId)
    ) {
      const selectedMeta = allVisualTemplates.find((t) => t.id === selectedTemplateId);
      if (selectedMeta) {
        return [...sliced.slice(0, Math.max(1, maxItems - 1)), selectedMeta];
      }
    }
    return sliced;
  }, [activeTab, allVisualTemplates, maxItems, selectedTemplateId]);

  const previewUrls = useMemo(() => {
    const map: Record<string, string> = {};
    for (const tpl of displayedTemplates) {
      map[tpl.id] = buildVisualHeroPreviewUrl(tpl.id as VisualShowcaseTemplateId, profile);
    }
    return map;
  }, [displayedTemplates, profile]);

  const resolvedViewMoreHref =
    viewMoreHref ||
    `/templates?user=${encodeURIComponent(profile.profile.login)}&template=${encodeURIComponent(
      selectedTemplateId
    )}`;

  return (
    <div className="w-full min-w-0">
      <div className="no-scrollbar mb-3.5 flex w-full min-w-0 items-center gap-1.5 overflow-x-auto pb-1">
        {GALLERY_FILTER_TABS.map((tab) => {
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-0 sm:px-3 sm:py-1.5 ${
                isCurrent
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        className={`no-scrollbar flex w-full min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:gap-4 sm:overflow-visible sm:pb-0 ${
          compact
            ? 'sm:grid-cols-2 lg:grid-cols-4'
            : 'sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        {displayedTemplates.map((tpl) => {
          const active = selectedTemplateId === tpl.id;
          const spec = getVisualThemeSpec(tpl.id as VisualShowcaseTemplateId);
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              aria-pressed={active}
              className={`group relative flex w-[80vw] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.99] sm:w-auto sm:max-w-none ${
                active
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-surface)] ring-2 ring-[var(--studio-accent)]/25 shadow-md'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] hover:border-[var(--studio-border)] hover:shadow-md'
              }`}
            >
              <div
                className="relative aspect-[21/9] w-full overflow-hidden"
                style={{ backgroundColor: spec.palette.cardBg }}
              >
                <Image
                  src={previewUrls[tpl.id]}
                  alt={`${tpl.name} preview for ${profile.profile.login}`}
                  width={840}
                  height={360}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                />
                {active && (
                  <span
                    aria-label="Selected theme"
                    className="absolute right-2.5 bottom-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-bold text-[var(--studio-ink)]">
                      {tpl.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--studio-muted)]">
                      {tpl.tag}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--studio-muted)]">
                    {tpl.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {showViewMore && allVisualTemplates.length > displayedTemplates.length && (
        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--studio-border-soft)] pt-3.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span className="text-[var(--studio-muted)]">
            Showing {displayedTemplates.length} previews · {allVisualTemplates.length} total themes across {THEME_FAMILIES.length} universes
          </span>
          <Link
            href={resolvedViewMoreHref}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3.5 font-semibold text-[var(--studio-ink)] shadow-xs transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)] active:scale-[0.98] sm:h-8 sm:w-auto sm:rounded-lg sm:px-3"
          >
            <span>View More Templates (All {allVisualTemplates.length})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
