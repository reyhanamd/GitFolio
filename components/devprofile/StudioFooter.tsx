'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Github, SlidersHorizontal } from 'lucide-react';
import {
  THEME_FAMILIES,
  ThemeFamilyId,
  VISUAL_THEME_CATALOG,
} from '@/lib/devprofile/visual-themes.catalog';

interface StudioFooterProps {
  worldLabel: string;
  activeUsername?: string;
  selectedTemplateId: string;
  currentView?: 'landing' | 'analyzing' | 'dashboard' | 'workspace' | 'templates';
  canOpenInsights?: boolean;
  canOpenWorkspace?: boolean;
  onNavigateView?: (view: 'landing' | 'dashboard' | 'workspace') => void;
  onSelectFamily?: (family: ThemeFamilyId) => void;
  onOpenSetup?: () => void;
}

const FEATURED_FOOTER_UNIVERSES: ReadonlyArray<{ id: ThemeFamilyId; shortLabel: string }> = [
  { id: 'anime-fights', shortLabel: 'Anime Fights' },
  { id: 'anime-studio', shortLabel: 'Anime Heroes' },
  { id: 'cartoon-studio', shortLabel: 'Cartoons' },
  { id: 'marvel-studio', shortLabel: 'Marvel Heroes' },
  { id: 'pixel-arcade', shortLabel: 'Pixel Studio' },
  { id: 'spatial-3d', shortLabel: '3D & Spatial' },
];

export default function StudioFooter({
  worldLabel,
  activeUsername,
  selectedTemplateId,
  currentView = 'landing',
  canOpenInsights = false,
  canOpenWorkspace = false,
  onNavigateView,
  onSelectFamily,
  onOpenSetup,
}: StudioFooterProps) {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const baseParams = new URLSearchParams();
  if (activeUsername) baseParams.set('user', activeUsername);
  if (selectedTemplateId) baseParams.set('template', selectedTemplateId);
  const templatesHref = `/templates${baseParams.toString() ? `?${baseParams.toString()}` : ''}`;

  const homeHref = `/${baseParams.toString() ? `?${baseParams.toString()}` : ''}`;

  const buildFamilyHref = (familyId: ThemeFamilyId) => {
    const sp = new URLSearchParams(baseParams);
    sp.set('family', familyId);
    return `/templates?${sp.toString()}`;
  };

  return (
    <footer className="w-full min-w-0 overflow-x-clip border-t border-[var(--studio-border-soft)] bg-[var(--studio-surface)] pb-20 sm:pb-0">
      <div className="mx-auto w-full min-w-0 max-w-[1280px] px-4 py-7 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-8">
          {/* Brand & Direct Actions */}
          <div className="min-w-0 md:col-span-5">
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src="/app-logo.jpg"
                alt="GitFolio Studio logo"
                width={36}
                height={36}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-lg border border-[var(--studio-border-soft)] object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold tracking-tight text-[var(--studio-ink)] sm:text-base">
                  GitFolio Studio
                </p>
                <p className="truncate font-mono text-[11px] font-medium text-[var(--studio-link)]">
                  {worldLabel}
                </p>
              </div>
            </div>

            <p className="mt-3 max-w-md text-xs leading-relaxed text-[var(--studio-muted)]">
              Turn verified GitHub codebases, dependency manifests, and contribution history into
              anime, cartoon, Marvel, and Pixel Studio profile READMEs.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="https://github.com/Reyhanamd"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] hover:text-[var(--studio-link)] sm:h-8"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-70" aria-hidden="true" />
              </a>

              {onOpenSetup && (
                <button
                  type="button"
                  onClick={onOpenSetup}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] hover:text-[var(--studio-link)] sm:h-8"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Setup</span>
                </button>
              )}

              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)] sm:h-8"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to top</span>
              </button>
            </div>
          </div>

          {/* Studio Workflow & Theme Universes */}
          <div className="grid min-w-0 grid-cols-2 gap-6 md:col-span-7 md:grid-cols-12">
            <div className="min-w-0 md:col-span-5">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-[var(--studio-muted)] uppercase">
                Studio
              </h2>
              <ul className="mt-2.5 space-y-1 text-xs">
                <li>
                  {onNavigateView ? (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateView('landing');
                        scrollToTop();
                      }}
                      className={`flex min-h-[38px] w-full items-center text-left font-medium transition-colors sm:min-h-[28px] ${
                        currentView === 'landing' || currentView === 'analyzing'
                          ? 'text-[var(--studio-link)]'
                          : 'text-[var(--studio-ink)] hover:text-[var(--studio-link)]'
                      }`}
                    >
                      Analyze Profile
                    </button>
                  ) : (
                    <Link
                      href={homeHref}
                      className="flex min-h-[38px] items-center font-medium text-[var(--studio-ink)] transition-colors hover:text-[var(--studio-link)] sm:min-h-[28px]"
                    >
                      Analyze Profile
                    </Link>
                  )}
                </li>

                {onNavigateView && canOpenInsights && (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateView('dashboard');
                        scrollToTop();
                      }}
                      className={`flex min-h-[38px] w-full items-center text-left font-medium transition-colors sm:min-h-[28px] ${
                        currentView === 'dashboard'
                          ? 'text-[var(--studio-link)]'
                          : 'text-[var(--studio-ink)] hover:text-[var(--studio-link)]'
                      }`}
                    >
                      Insights
                    </button>
                  </li>
                )}

                {onNavigateView && canOpenWorkspace && (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateView('workspace');
                        scrollToTop();
                      }}
                      className={`flex min-h-[38px] w-full items-center text-left font-medium transition-colors sm:min-h-[28px] ${
                        currentView === 'workspace'
                          ? 'text-[var(--studio-link)]'
                          : 'text-[var(--studio-ink)] hover:text-[var(--studio-link)]'
                      }`}
                    >
                      README Editor
                    </button>
                  </li>
                )}

                <li>
                  <Link
                    href={templatesHref}
                    className={`flex min-h-[38px] items-center font-medium transition-colors sm:min-h-[28px] ${
                      currentView === 'templates'
                        ? 'text-[var(--studio-link)]'
                        : 'text-[var(--studio-ink)] hover:text-[var(--studio-link)]'
                    }`}
                  >
                    Theme Gallery ({VISUAL_THEME_CATALOG.length})
                  </Link>
                </li>
              </ul>
            </div>

            <div className="min-w-0 md:col-span-7">
              <h2 className="font-mono text-[11px] font-semibold tracking-wider text-[var(--studio-muted)] uppercase">
                Universes ({THEME_FAMILIES.length})
              </h2>
              <ul className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
                {FEATURED_FOOTER_UNIVERSES.map((item) => (
                  <li key={item.id} className="min-w-0">
                    {onSelectFamily ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectFamily(item.id);
                          scrollToTop();
                        }}
                        className="flex min-h-[38px] w-full items-center truncate text-left font-medium text-[var(--studio-ink)] transition-colors hover:text-[var(--studio-link)] sm:min-h-[28px]"
                      >
                        {item.shortLabel}
                      </button>
                    ) : (
                      <Link
                        href={buildFamilyHref(item.id)}
                        className="flex min-h-[38px] items-center truncate font-medium text-[var(--studio-ink)] transition-colors hover:text-[var(--studio-link)] sm:min-h-[28px]"
                      >
                        {item.shortLabel}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-2 border-t border-[var(--studio-border-soft)] pt-5 text-[11px] text-[var(--studio-muted)] sm:mt-8 sm:flex-row sm:items-center">
          <p className="truncate">
            GitFolio Studio · {VISUAL_THEME_CATALOG.length} interactive themes across{' '}
            {THEME_FAMILIES.length} universes
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Public GitHub API &amp; verified manifests</span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <a
              href="https://github.com/Reyhanamd"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--studio-ink)] underline decoration-[var(--studio-border-soft)] underline-offset-4 hover:text-[var(--studio-link)]"
            >
              @Reyhanamd
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
