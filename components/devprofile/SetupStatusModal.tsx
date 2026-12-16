'use client';

import { useEffect } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';

interface HealthStatus {
  ai: {
    configured: boolean;
    hasApiKey: boolean;
  };
  githubApi: {
    hasServerToken: boolean;
  };
  githubOAuth: {
    configured: boolean;
    hasClientId: boolean;
    hasClientSecret: boolean;
    redirectUri: string;
  };
}

interface SetupStatusModalProps {
  open: boolean;
  health: HealthStatus | null;
  onClose: () => void;
}

export default function SetupStatusModal({ open, health, onClose }: SetupStatusModalProps) {
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4 pb-safe shadow-xl sm:rounded-2xl sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--studio-border-strong)] sm:hidden" />
        <div className="flex items-start justify-between gap-4 border-b border-[var(--studio-border-soft)] pb-3.5 sm:pb-4">
          <div>
            <h2 id="setup-modal-title" className="font-display text-base font-bold text-[var(--studio-ink)] sm:text-lg">
              Integrations &amp; Configuration
            </h2>
            <p className="mt-1 text-xs text-[var(--studio-muted)]">
              All API credentials remain strictly server-side.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close integrations modal"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--studio-muted)] hover:bg-[var(--studio-surface-alt)] hover:text-[var(--studio-link)] sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-[var(--studio-border-soft)] text-xs">
          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)]">
                01. AI README Generation &amp; Arrangement
              </h3>
              {health?.ai.configured ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  API Key Needed
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-[var(--studio-muted)]">
              {health?.ai.configured
                ? 'Your server-side AI API key is active. README writing and section arrangement are enabled.'
                : 'Add your AI API key in Settings > Secrets to enable full AI README generation and section arrangement. You can also compile an Evidence-Only Draft anytime.'}
            </p>
          </div>

          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)]">
                02. GitHub Public REST API
              </h3>
              <span className="font-semibold text-emerald-500">Active</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[var(--studio-muted)]">
              {health?.githubApi.hasServerToken
                ? 'Server GitHub token is active (5,000 requests/hour quota).'
                : 'Running public unauthenticated mode (60 requests/hour). Set an optional GITHUB_TOKEN secret to raise the limit to 5,000 requests/hour.'}
            </p>
          </div>

          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)]">
                03. GitHub OAuth Publishing
              </h3>
              {health?.githubOAuth.configured ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Configured
                </span>
              ) : (
                <span className="font-semibold text-amber-500">Setup Needed for 1-Tap</span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-[var(--studio-muted)]">
              Enables direct one-tap publishing (README.md + all generated SVG cards in one atomic commit) to{' '}
              <code className="font-mono">&lt;username&gt;/&lt;username&gt;</code> using server secrets{' '}
              <code className="font-mono">GITHUB_CLIENT_ID</code> and{' '}
              <code className="font-mono">GITHUB_CLIENT_SECRET</code>.
            </p>
            <p className="mt-1.5 break-all font-mono text-[11px] text-[var(--studio-muted)]">
              Callback URL: {health?.githubOAuth.redirectUri || '/auth/callback'}
            </p>
          </div>
        </div>

        <div className="mt-2 flex justify-end border-t border-[var(--studio-border-soft)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-xl border border-[var(--studio-accent)] bg-[var(--studio-accent)] px-5 text-sm font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-colors hover:bg-[var(--studio-accent-hover)] sm:h-9 sm:w-auto sm:rounded-lg sm:text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
