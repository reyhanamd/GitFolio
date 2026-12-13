'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Github } from 'lucide-react';
import LandingHero from './LandingHero';
import AnalysisProgressView, { StageState } from './AnalysisProgressView';
import IntelligenceDashboard from './IntelligenceDashboard';
import ReadmeWorkspace from './ReadmeWorkspace';
import SetupStatusModal from './SetupStatusModal';
import {
  ANALYSIS_STAGES,
  AiReadmeOutput,
  AnalysisStageId,
  DeveloperProfile,
  ReadmeCustomization,
  ReadmeCustomizationSchema,
  ReadmeTemplateId,
} from '@/lib/devprofile/schemas';
import type { ReadmeGenerationRecord } from '@/lib/devprofile/db';
import { upgradeLegacyVisualAboutMarkdown } from '@/lib/devprofile/pixel-studio.assets';

type AppView = 'landing' | 'analyzing' | 'dashboard' | 'workspace';

interface HealthStatus {
  appUrl?: string;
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

function createInitialStages(): Record<AnalysisStageId, StageState> {
  const map = {} as Record<AnalysisStageId, StageState>;
  for (const s of ANALYSIS_STAGES) {
    map[s.id] = { status: 'pending' };
  }
  return map;
}

export default function DevProfileApp() {
  const [view, setView] = useState<AppView>('landing');
  const [activeUsername, setActiveUsername] = useState<string>('');
  const [stages, setStages] = useState<Record<AnalysisStageId, StageState>>(createInitialStages);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [profile, setProfile] = useState<DeveloperProfile | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generationErrorCode, setGenerationErrorCode] = useState<string | null>(null);

  const [markdown, setMarkdown] = useState<string>('');
  const [aiOutput, setAiOutput] = useState<AiReadmeOutput | null>(null);
  const [customization, setCustomization] = useState<ReadmeCustomization>(() =>
    ReadmeCustomizationSchema.parse({})
  );
  const [sourceMode, setSourceMode] = useState<'nvidia-ai' | 'evidence-draft'>('nvidia-ai');
  const [aiWarnings, setAiWarnings] = useState<string[]>([]);

  const [historyItems, setHistoryItems] = useState<ReadmeGenerationRecord[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const loadHealthAndHistory = useCallback(async (username?: string) => {
    try {
      const [healthRes, histRes] = await Promise.all([
        fetch('/api/health'),
        fetch(`/api/history${username ? `?username=${encodeURIComponent(username)}` : ''}`),
      ]);
      if (healthRes.ok) {
        setHealth(await healthRes.json());
      }
      if (histRes.ok) {
        const histData = (await histRes.json()) as { items?: ReadmeGenerationRecord[] };
        setHistoryItems(histData.items ?? []);
      }
    } catch {
      // Ignore background fetch errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [healthRes, histRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/history'),
        ]);
        if (cancelled) return;
        if (healthRes.ok) {
          setHealth(await healthRes.json());
        }
        if (histRes.ok) {
          const histData = (await histRes.json()) as { items?: ReadmeGenerationRecord[] };
          setHistoryItems(histData.items ?? []);
        }
      } catch {
        // Ignore background fetch errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startAnalysis = async (username: string) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setActiveUsername(username);
    setStages(createInitialStages());
    setAnalysisError(null);
    setGenerationError(null);
    setGenerationErrorCode(null);
    setView('analyzing');

    try {
      const response = await fetch(
        `/api/analyze/stream?username=${encodeURIComponent(username)}`,
        {
          method: 'GET',
          signal: controller.signal,
          cache: 'no-store',
        }
      );

      if (!response.ok || !response.body) {
        let msg = `GitHub analysis failed (HTTP ${response.status}).`;
        try {
          const errJson = await response.json();
          if (errJson?.error) msg = errJson.error;
        } catch {
          // Keep default error
        }
        setAnalysisError(msg);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          if (!frame.trim()) continue;
          let eventName = 'message';
          const dataLines: string[] = [];

          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length === 0) continue;
          const payload = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;

          if (eventName === 'stage') {
            const stageId = payload.stage as AnalysisStageId;
            const status = payload.status as 'running' | 'completed';
            const detail = String(payload.detail ?? '');
            setStages((prev) => ({
              ...prev,
              [stageId]: { status, detail },
            }));
          } else if (eventName === 'error') {
            const errMsg = String(payload.message || 'GitHub analysis failed.');
            setStages((prev) => {
              const next = { ...prev };
              for (const s of ANALYSIS_STAGES) {
                if (next[s.id]?.status === 'running') {
                  next[s.id] = { status: 'error', detail: errMsg };
                }
              }
              return next;
            });
            setAnalysisError(errMsg);
            return;
          } else if (eventName === 'complete') {
            const loadedProfile = payload.profile as DeveloperProfile;
            setProfile(loadedProfile);
            setView('dashboard');
            loadHealthAndHistory(loadedProfile.profile.login);
            return;
          }
        }
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      setAnalysisError(
        err instanceof Error ? err.message : 'Network error during GitHub analysis.'
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handleCancelAnalysis = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setView('landing');
  };

  const runReadmeGeneration = async (
    mode: 'nvidia-ai' | 'evidence-draft',
    instruction?: string
  ) => {
    if (!profile) return;
    if (mode === 'nvidia-ai' && health && !health.ai.configured) {
      setGenerationError(
        'AI generation is not configured yet. Add your API key in Settings > Secrets, or compile a Quick Draft.'
      );
      setGenerationErrorCode('AI_NOT_CONFIGURED');
      return;
    }
    setIsGenerating(true);
    setGenerationError(null);
    setGenerationErrorCode(null);

    try {
      const res = await fetch('/api/readme/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          customization,
          mode,
          instruction,
        }),
      });
      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        data = { error: `README generation failed (HTTP ${res.status}).` };
      }

      if (!res.ok) {
        setGenerationError(
          typeof data.error === 'string' && data.error
            ? data.error
            : `README generation failed (HTTP ${res.status}).`
        );
        setGenerationErrorCode(typeof data.code === 'string' ? data.code : null);
        return;
      }

      setMarkdown(String(data.markdown ?? ''));
      setAiOutput(data.aiOutput as AiReadmeOutput);
      setSourceMode((data.sourceMode as 'nvidia-ai' | 'evidence-draft') ?? mode);
      const report = data.validationReport as { aiWarnings?: string[] } | undefined;
      setAiWarnings(report?.aiWarnings ?? []);
      setView('workspace');
      await loadHealthAndHistory(profile.profile.login);
    } catch (err) {
      setGenerationError(
        err instanceof Error && err.message
          ? `Could not reach README generation endpoint: ${err.message}`
          : 'Network error communicating with README generation endpoint.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCustomizationChange = async (nextConfig: ReadmeCustomization) => {
    setCustomization(nextConfig);
    if (!profile || !aiOutput) return;

    const res = await fetch('/api/readme/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile,
        aiOutput,
        customization: nextConfig,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMarkdown(data.markdown);
    }
  };

  const handleRestoreHistory = async (record: ReadmeGenerationRecord) => {
    const activeForRecord =
      profile && profile.profile.login.toLowerCase() === record.username.toLowerCase()
        ? profile
        : null;
    const upgradedMarkdown = upgradeLegacyVisualAboutMarkdown({
      markdown: record.markdown,
      login: activeForRecord?.profile.login || record.username,
      displayName: activeForRecord?.profile.name || record.username,
      htmlUrl:
        activeForRecord?.profile.html_url ||
        `https://github.com/${encodeURIComponent(record.username)}`,
      avatarUrl:
        activeForRecord?.profile.avatar_url ||
        `https://avatars.githubusercontent.com/${encodeURIComponent(record.username)}?s=240`,
    });
    setMarkdown(upgradedMarkdown);
    setAiOutput(record.ai_output);
    setCustomization(ReadmeCustomizationSchema.parse(record.customization));
    setSourceMode(record.source_mode);
    setAiWarnings([]);

    if (!profile || profile.profile.login.toLowerCase() !== record.username.toLowerCase()) {
      setActiveUsername(record.username);
      setView('workspace');
      if (!profile) {
        try {
          const res = await fetch(
            `/api/analyze/stream?username=${encodeURIComponent(record.username)}`
          );
          if (res.ok && res.body) {
            const text = await res.text();
            const completeMatch = text.match(/event:\s*complete\ndata:\s*(.+)\n\n/);
            if (completeMatch?.[1]) {
              const parsed = JSON.parse(completeMatch[1]) as { profile: DeveloperProfile };
              setProfile(parsed.profile);
              setMarkdown((prev) =>
                upgradeLegacyVisualAboutMarkdown({
                  markdown: prev,
                  login: parsed.profile.profile.login,
                  displayName:
                    parsed.profile.profile.name || parsed.profile.profile.login,
                  htmlUrl: parsed.profile.profile.html_url,
                  avatarUrl: parsed.profile.profile.avatar_url,
                })
              );
            }
          }
        } catch {
          // Non-blocking
        }
      }
    } else {
      setView('workspace');
    }
  };

  const handleDeleteHistory = async (id: string) => {
    const res = await fetch(`/api/history?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const activeWorkspaceProfile: DeveloperProfile | null = profile
    ? profile
    : aiOutput
    ? {
        profile: {
          login: activeUsername || 'developer',
          id: 0,
          avatar_url: `https://avatars.githubusercontent.com/${encodeURIComponent(
            activeUsername || 'ghost'
          )}`,
          html_url: `https://github.com/${encodeURIComponent(activeUsername || 'ghost')}`,
          name: activeUsername || null,
          company: null,
          blog: null,
          location: null,
          bio: null,
          public_repos: 0,
          public_gists: 0,
          followers: 0,
          following: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        statistics: {
          total_accessible_repos: 0,
          original_repos_count: 0,
          forked_repos_count: 0,
          archived_repos_count: 0,
          total_stars: 0,
          total_forks: 0,
          total_watchers: 0,
          primary_language: null,
          language_distribution_scope_note: 'Loading full GitHub statistics...',
        },
        languages: [],
        technologies: [],
        developer_interests: [],
        featured_projects: [],
        all_repositories_summary: [],
        organizations: [],
        activity_summary: {
          recent_public_events_count: 0,
          recent_events: [],
          last_public_activity_at: null,
          limitation_note: '',
        },
        evidence: [],
        limitations: [],
        collected_at: new Date().toISOString(),
        rate_limit: null,
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            GitFolio README Studio
          </button>

          <nav
            aria-label="Primary workflow navigation"
            className="hidden items-center gap-6 text-sm font-medium sm:flex"
          >
            <button
              type="button"
              onClick={() => setView('landing')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                view === 'landing' || view === 'analyzing'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Analyze
            </button>
            <button
              type="button"
              disabled={!profile}
              onClick={() => profile && setView('dashboard')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${
                view === 'dashboard'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Intelligence
            </button>
            <button
              type="button"
              disabled={!aiOutput}
              onClick={() => aiOutput && setView('workspace')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${
                view === 'workspace'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Workspace
            </button>
          </nav>

          <div className="shrink-0">
            <a
              href="https://github.com/Reyhanamd"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {(profile || aiOutput) && (
          <nav
            aria-label="Mobile workflow navigation"
            className="flex items-center gap-5 border-t border-slate-100 px-4 py-2 text-xs font-medium sm:hidden"
          >
            <button
              type="button"
              onClick={() => setView('landing')}
              className={`whitespace-nowrap transition-colors ${
                view === 'landing' || view === 'analyzing'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-4'
                  : 'text-slate-600'
              }`}
            >
              Analyze
            </button>
            <button
              type="button"
              disabled={!profile}
              onClick={() => profile && setView('dashboard')}
              className={`whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${
                view === 'dashboard'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-4'
                  : 'text-slate-600'
              }`}
            >
              Intelligence
            </button>
            <button
              type="button"
              disabled={!aiOutput}
              onClick={() => aiOutput && setView('workspace')}
              className={`whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${
                view === 'workspace'
                  ? 'text-slate-950 underline decoration-slate-900 underline-offset-4'
                  : 'text-slate-600'
              }`}
            >
              Workspace
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {view === 'landing' && (
          <LandingHero
            isAnalyzing={false}
            onAnalyze={startAnalysis}
            historyItems={historyItems}
            onRestoreHistory={handleRestoreHistory}
          />
        )}

        {view === 'analyzing' && (
          <AnalysisProgressView
            username={activeUsername}
            stages={stages}
            errorMessage={analysisError}
            onCancel={handleCancelAnalysis}
            onRetry={() => startAnalysis(activeUsername)}
            onBack={() => setView('landing')}
          />
        )}

        {view === 'dashboard' && profile && (
          <IntelligenceDashboard
            profile={profile}
            aiConfigured={Boolean(health?.ai.configured)}
            selectedTemplateId={customization.templateId}
            onSelectTemplate={(templateId: ReadmeTemplateId) =>
              setCustomization((prev) => ({ ...prev, templateId }))
            }
            selectedProjectNames={customization.selectedProjectNames ?? []}
            onChangeSelectedProjects={(selectedProjectNames: string[]) =>
              setCustomization((prev) => ({ ...prev, selectedProjectNames }))
            }
            isGenerating={isGenerating}
            generationError={generationError}
            generationErrorCode={generationErrorCode}
            onGenerateAiReadme={(instruction) => runReadmeGeneration('nvidia-ai', instruction)}
            onCompileEvidenceDraft={() => runReadmeGeneration('evidence-draft')}
            onOpenSetup={() => setSetupOpen(true)}
          />
        )}

        {view === 'workspace' && activeWorkspaceProfile && aiOutput && (
          <ReadmeWorkspace
            profile={activeWorkspaceProfile}
            markdown={markdown}
            aiOutput={aiOutput}
            customization={customization}
            sourceMode={sourceMode}
            aiWarnings={aiWarnings}
            historyItems={historyItems}
            githubOAuthConfigured={Boolean(health?.githubOAuth.configured)}
            aiConfigured={Boolean(health?.ai.configured)}
            onMarkdownChange={setMarkdown}
            onCustomizationChange={handleCustomizationChange}
            onRegenerateFull={() =>
              runReadmeGeneration(
                health?.ai.configured ? 'nvidia-ai' : 'evidence-draft'
              )
            }
            onRestoreRecord={handleRestoreHistory}
            onDeleteRecord={handleDeleteHistory}
            onOpenSetup={() => setSetupOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image
              src="/app-logo.jpg"
              alt="GitFolio README Studio logo"
              width={28}
              height={28}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-md object-cover"
            />
            <span>
              GitFolio README Studio ·{' '}
              <a
                href="https://github.com/Reyhanamd"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
              >
                github.com/Reyhanamd
              </a>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="text-left underline decoration-slate-300 underline-offset-4 hover:text-slate-800 sm:text-right"
          >
            Setup
          </button>
        </div>
      </footer>

      <SetupStatusModal open={setupOpen} health={health} onClose={() => setSetupOpen(false)} />
    </div>
  );
}
