'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import {
  DeveloperProfile,
  README_TEMPLATES,
  ReadmeTemplateId,
  VisualShowcaseTemplateId,
} from '@/lib/devprofile/schemas';

import { encodeContributionWeeks } from '@/lib/devprofile/pixel-studio.assets';

interface VisualThemeGalleryProps {
  profile: DeveloperProfile;
  selectedTemplateId: ReadmeTemplateId;
  onSelectTemplate: (templateId: ReadmeTemplateId) => void;
  compact?: boolean;
}

function buildHeroPreviewUrl(
  theme: VisualShowcaseTemplateId,
  profile: DeveloperProfile
): string {
  const user = profile.profile;
  const displayName = user.name || user.login;
  const act = profile.activity_summary;
  const commitLines =
    act.recent_commits && act.recent_commits.length > 0
      ? act.recent_commits.map((c) => c.message).slice(0, 4)
      : profile.featured_projects
          .slice(0, 4)
          .map((p) => `${p.name}: ${p.primary_language || p.category}`);

  const sp = new URLSearchParams();
  if (theme === 'pixel-studio') {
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
        .slice(0, 6)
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

export default function VisualThemeGallery({
  profile,
  selectedTemplateId,
  onSelectTemplate,
  compact = false,
}: VisualThemeGalleryProps) {
  const visualTemplates = useMemo(
    () => README_TEMPLATES.filter((tpl) => tpl.category === 'visual'),
    []
  );

  const previewUrls = useMemo(() => {
    const map: Record<string, string> = {};
    for (const tpl of visualTemplates) {
      map[tpl.id] = buildHeroPreviewUrl(tpl.id as VisualShowcaseTemplateId, profile);
    }
    return map;
  }, [visualTemplates, profile]);

  return (
    <div
      className={`grid gap-4 ${
        compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      }`}
    >
      {visualTemplates.map((tpl) => {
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
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <Image
                src={previewUrls[tpl.id]}
                alt={`${tpl.name} preview for ${profile.profile.login}`}
                width={420}
                height={180}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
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
  );
}
