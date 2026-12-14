'use client';

import { useMemo } from 'react';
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
import { getVisualThemeSpec } from '@/lib/devprofile/visual-themes.catalog';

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
  'pixel-studio',
  'showcase-gradient',
  'wow-ascii',
  'contribution-city',
  'repo-galaxy',
  'commit-matrix',
  'bento-dark',
  'retro-crt',
];

export default function VisualThemeGallery({
  profile,
  selectedTemplateId,
  onSelectTemplate,
  compact = false,
  maxItems = 8,
  showViewMore = true,
  viewMoreHref,
}: VisualThemeGalleryProps) {
  const allVisualTemplates = useMemo(
    () => README_TEMPLATES.filter((tpl) => tpl.category === 'visual'),
    []
  );

  const displayedTemplates = useMemo(() => {
    const featured = FEATURED_VISUAL_IDS.map((id) =>
      allVisualTemplates.find((t) => t.id === id)
    ).filter((t): t is (typeof allVisualTemplates)[number] => Boolean(t));

    const basePool = featured.length >= maxItems ? featured : allVisualTemplates;
    const sliced = basePool.slice(0, maxItems);

    if (
      isVisualShowcaseTemplate(selectedTemplateId) &&
      !sliced.some((t) => t.id === selectedTemplateId)
    ) {
      const selectedMeta = allVisualTemplates.find((t) => t.id === selectedTemplateId);
      if (selectedMeta) {
        return [...sliced.slice(0, Math.max(1, maxItems - 1)), selectedMeta];
      }
    }
    return sliced;
  }, [allVisualTemplates, maxItems, selectedTemplateId]);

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
    <div>
      <div
        className={`grid gap-4 ${
          compact
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        {displayedTemplates.map((tpl) => {
          const active = selectedTemplateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              aria-pressed={active}
              className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                active
                  ? 'border-emerald-600 bg-white ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-400'
              }`}
            >
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-950 p-1.5">
                <Image
                  src={previewUrls[tpl.id]}
                  alt={`${tpl.name} preview for ${profile.profile.login}`}
                  width={840}
                  height={360}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                />
                {active && (
                  <span
                    aria-label="Selected theme"
                    className="absolute right-2.5 bottom-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-950">
                      {tpl.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{tpl.tag}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {tpl.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {showViewMore && allVisualTemplates.length > displayedTemplates.length && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs">
          <span className="text-slate-500">
            Showing {displayedTemplates.length} featured showcase styles · {allVisualTemplates.length} total themes across 7 families
          </span>
          <Link
            href={resolvedViewMoreHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            <span>View More Templates (All {allVisualTemplates.length})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
