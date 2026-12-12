'use client';

import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Circle, Loader2, RotateCcw, X } from 'lucide-react';
import { ANALYSIS_STAGES, AnalysisStageId } from '@/lib/devprofile/schemas';

export interface StageState {
  status: 'pending' | 'running' | 'completed' | 'error';
  detail?: string;
}

interface AnalysisProgressViewProps {
  username: string;
  stages: Record<AnalysisStageId, StageState>;
  errorMessage: string | null;
  onCancel: () => void;
  onRetry: () => void;
  onBack: () => void;
}

export default function AnalysisProgressView({
  username,
  stages,
  errorMessage,
  onCancel,
  onRetry,
  onBack,
}: AnalysisProgressViewProps) {
  const completedCount = ANALYSIS_STAGES.filter(
    (s) => stages[s.id]?.status === 'completed'
  ).length;
  const pct = Math.round((completedCount / ANALYSIS_STAGES.length) * 100);

  return (
    <section className="mx-auto max-w-[680px] px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-blue-600">Live GitHub Analysis</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-950">
            Analyzing <span className="font-mono">@{username}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reading public profile records, repositories, language bytes, and project manifests.
          </p>
        </div>

        <div className="text-right">
          <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">{pct}%</span>
          <p className="text-xs text-slate-500 tabular-nums">
            {completedCount} / {ANALYSIS_STAGES.length} stages
          </p>
        </div>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className={`h-full ${errorMessage ? 'bg-red-500' : 'bg-slate-900'}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <ol className="mt-6 divide-y divide-slate-200/80" aria-label="Analysis progress stages">
        {ANALYSIS_STAGES.map((stage, idx) => {
          const state = stages[stage.id] ?? { status: 'pending' };
          return (
            <li key={stage.id} className="flex items-start gap-3 py-3.5">
              <div className="mt-0.5 shrink-0">
                {state.status === 'running' && (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
                )}
                {state.status === 'completed' && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                )}
                {state.status === 'error' && (
                  <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden="true" />
                )}
                {state.status === 'pending' && (
                  <Circle className="h-4 w-4 text-slate-300" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    {stage.label}
                  </p>
                  <span className="font-mono text-[11px] text-slate-500">{state.status}</span>
                </div>
                {state.detail && (
                  <p className="mt-0.5 text-xs text-slate-500">{state.detail}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {errorMessage && (
        <div role="alert" className="mt-5 border-t border-red-200 pt-4 text-sm text-red-700">
          <p className="font-semibold">GitHub analysis stopped</p>
          <p className="mt-1 text-xs leading-relaxed">{errorMessage}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        {errorMessage ? (
          <>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Change Username
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retry Analysis
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel Analysis
          </button>
        )}
      </div>
    </section>
  );
}
