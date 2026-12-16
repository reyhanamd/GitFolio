'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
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
  const [showMobileChecklist, setShowMobileChecklist] = useState(false);

  const completedCount = ANALYSIS_STAGES.filter(
    (s) => stages[s.id]?.status === 'completed'
  ).length;
  const pct = Math.round((completedCount / ANALYSIS_STAGES.length) * 100);
  const activeStageIndex = ANALYSIS_STAGES.findIndex((s) => {
    const st = stages[s.id]?.status;
    return st === 'running' || st === 'error';
  });
  const currentStage =
    activeStageIndex >= 0
      ? ANALYSIS_STAGES[activeStageIndex]
      : ANALYSIS_STAGES[Math.min(completedCount, ANALYSIS_STAGES.length - 1)];
  const currentStageNumber =
    (activeStageIndex >= 0
      ? activeStageIndex
      : Math.min(completedCount, ANALYSIS_STAGES.length - 1)) + 1;
  const currentState = stages[currentStage.id] ?? { status: 'pending' };
  const checklistVisible = showMobileChecklist || Boolean(errorMessage);

  return (
    <section className="mx-auto max-w-[700px] px-4 py-4 pb-24 sm:px-6 sm:py-12">
      <div className="rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-4 shadow-md sm:p-8">
        <div className="border-b border-[var(--studio-border-soft)] pb-3.5 sm:pb-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[11px] font-semibold text-[var(--studio-link)] uppercase sm:text-xs">
              Studio Analysis Pipeline
            </p>
            <span className="shrink-0 font-mono text-sm font-bold text-[var(--studio-ink)] tabular-nums sm:text-base">
              {pct}% · {completedCount}/{ANALYSIS_STAGES.length}
            </span>
          </div>

          <h1 className="mt-1 truncate font-display text-xl font-bold text-[var(--studio-ink)] sm:mt-1.5 sm:text-2xl">
            Analyzing <span className="font-mono">@{username}</span>
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)] sm:text-sm">
            Reading public profile records, repositories, language bytes, and project manifests.
          </p>
        </div>

        {/* Continuous Progress Bar + 8-Stage Micro Segmented Strip */}
        <div className="mt-3.5 space-y-2 sm:mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)]">
            <motion.div
              className="h-full"
              style={{ backgroundColor: errorMessage ? '#dc2626' : 'var(--studio-accent)' }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
          <div className="grid grid-cols-8 gap-1 sm:hidden" aria-hidden="true">
            {ANALYSIS_STAGES.map((stage) => {
              const st = stages[stage.id]?.status ?? 'pending';
              return (
                <span
                  key={stage.id}
                  className={`h-1 rounded-full transition-colors ${
                    st === 'completed'
                      ? 'bg-emerald-500'
                      : st === 'error'
                      ? 'bg-red-500'
                      : st === 'running'
                      ? 'bg-[var(--studio-accent)]'
                      : 'bg-[var(--studio-border-soft)]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Live Current Stage Callout — always visible above the fold on phones */}
        <div className="mt-3.5 flex items-start gap-3 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3.5 py-3 sm:mt-4">
          <div className="mt-0.5 shrink-0">
            {currentState.status === 'error' || errorMessage ? (
              <AlertTriangle className="h-5 w-5 text-red-500 sm:h-4 sm:w-4" aria-hidden="true" />
            ) : currentState.status === 'completed' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500 sm:h-4 sm:w-4" aria-hidden="true" />
            ) : (
              <Loader2
                className="h-5 w-5 animate-spin text-[var(--studio-link)] sm:h-4 sm:w-4"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-[var(--studio-ink)] sm:text-sm">
                <span className="mr-1.5 font-mono text-[11px] text-[var(--studio-link)] tabular-nums">
                  0{currentStageNumber}.
                </span>
                {errorMessage ? `Stopped at: ${currentStage.label}` : currentStage.label}
              </p>
              <span className="shrink-0 font-mono text-[11px] font-medium text-[var(--studio-link)]">
                {errorMessage
                  ? 'Stopped'
                  : currentState.status === 'completed'
                  ? 'Complete'
                  : 'Running'}
              </span>
            </div>
            <p className="mt-1 break-words text-xs leading-relaxed text-[var(--studio-muted)]">
              {currentState.detail || 'Inspecting public GitHub records...'}
            </p>
          </div>
        </div>

        {/* Mobile Expandable Toggle so Cancel/Retry Action stays visible without scrolling */}
        {!errorMessage && (
          <button
            type="button"
            onClick={() => setShowMobileChecklist((v) => !v)}
            aria-expanded={checklistVisible}
            className="mt-3 flex h-10 w-full items-center justify-between rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3.5 text-xs font-semibold text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface-alt)] sm:hidden"
          >
            <span>
              Pipeline stages ({completedCount} of {ANALYSIS_STAGES.length} completed)
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--studio-link)]">
              <span>{checklistVisible ? 'Hide' : 'Details'}</span>
              {checklistVisible ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
          </button>
        )}

        <ol
          className={`mt-3 divide-y divide-[var(--studio-border-soft)] sm:mt-6 sm:block ${
            checklistVisible ? 'block' : 'hidden'
          }`}
          aria-label="Analysis progress stages"
        >
          {ANALYSIS_STAGES.map((stage, idx) => {
            const state = stages[stage.id] ?? { status: 'pending' };
            const statusText =
              state.status === 'completed'
                ? 'Done'
                : state.status === 'running'
                ? 'Live'
                : state.status === 'error'
                ? 'Error'
                : 'Queue';
            return (
              <li key={stage.id} className="flex items-start gap-2.5 py-2.5 sm:gap-3 sm:py-3.5">
                <div className="mt-0.5 shrink-0">
                  {state.status === 'running' && (
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--studio-link)]" aria-hidden="true" />
                  )}
                  {state.status === 'completed' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  )}
                  {state.status === 'error' && (
                    <AlertTriangle className="h-4 w-4 text-red-500" aria-hidden="true" />
                  )}
                  {state.status === 'pending' && (
                    <Circle className="h-4 w-4 text-[var(--studio-border-soft)]" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-xs font-medium text-[var(--studio-ink)] sm:text-sm">
                      <span className="mr-1.5 font-mono text-[11px] text-[var(--studio-link)] tabular-nums sm:mr-2 sm:text-xs">
                        0{idx + 1}.
                      </span>
                      {stage.label}
                    </p>
                    <span
                      className={`shrink-0 font-mono text-[11px] ${
                        state.status === 'completed'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : state.status === 'running'
                          ? 'font-semibold text-[var(--studio-link)]'
                          : state.status === 'error'
                          ? 'font-semibold text-red-500'
                          : 'text-[var(--studio-muted)]'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>
                  {state.detail && (
                    <p className="mt-0.5 break-words text-[11px] text-[var(--studio-muted)] sm:text-xs">
                      {state.detail}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {errorMessage && (
          <div role="alert" className="mt-4 border-t border-red-500/30 pt-4 text-sm text-red-500">
            <p className="font-semibold">GitHub analysis stopped</p>
            <p className="mt-1 break-words text-xs leading-relaxed">{errorMessage}</p>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--studio-border-soft)] pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:pt-5">
          {errorMessage ? (
            <>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--studio-accent)] px-5 text-sm font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)] active:scale-[0.98] sm:order-2 sm:h-10 sm:w-auto sm:rounded-lg"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Analysis</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-4 text-sm font-medium text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] active:scale-[0.98] sm:order-1 sm:h-10 sm:w-auto sm:rounded-lg"
              >
                <span>Change Username</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-4 text-sm font-medium text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] active:scale-[0.98] sm:h-10 sm:w-auto sm:rounded-lg"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel Analysis</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
