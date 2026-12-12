'use client';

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
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 id="setup-modal-title" className="font-display text-lg font-bold text-slate-950">
              Integrations &amp; Configuration
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              All API credentials remain strictly server-side.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close integrations modal"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-slate-200 text-xs">
          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-950">
                01. AI README Generation &amp; Arrangement
              </h3>
              {health?.ai.configured ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  API Key Needed
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              {health?.ai.configured
                ? 'Your server-side AI API key is active. README writing and section arrangement are enabled.'
                : 'Add your AI API key in Settings > Secrets to enable full AI README generation and section arrangement. You can also compile an Evidence-Only Draft anytime.'}
            </p>
          </div>

          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-950">
                02. GitHub Public REST API
              </h3>
              <span className="font-medium text-emerald-700">Active</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              {health?.githubApi.hasServerToken
                ? 'Server GitHub token is active (5,000 requests/hour quota).'
                : 'Running public unauthenticated mode (60 requests/hour). Set an optional GITHUB_TOKEN secret to raise the limit to 5,000 requests/hour.'}
            </p>
          </div>

          <div className="py-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-950">
                03. GitHub OAuth Publishing
              </h3>
              {health?.githubOAuth.configured ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Configured
                </span>
              ) : (
                <span className="font-medium text-amber-700">Setup Needed for 1-Tap</span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              Enables direct one-tap publishing (README.md + all generated SVG cards in one atomic commit) to{' '}
              <code className="font-mono">&lt;username&gt;/&lt;username&gt;</code> using server secrets{' '}
              <code className="font-mono">GITHUB_CLIENT_ID</code> and{' '}
              <code className="font-mono">GITHUB_CLIENT_SECRET</code>.
            </p>
            <p className="mt-1.5 break-all font-mono text-[11px] text-slate-500">
              Callback URL: {health?.githubOAuth.redirectUri || '/auth/callback'}
            </p>
          </div>
        </div>

        <div className="mt-2 flex justify-end border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
