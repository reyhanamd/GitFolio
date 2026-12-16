'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BarChart3, FileCode2, Github, Palette, Search } from 'lucide-react';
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
  isValidReadmeTemplateId,
} from '@/lib/devprofile/schemas';
import { VISUAL_THEME_CATALOG } from '@/lib/devprofile/visual-themes.catalog';
import { getThemeUiProfile } from '@/lib/devprofile/ui-theme';
import type { ReadmeGenerationRecord } from '@/lib/devprofile/db';
import { upgradeLegacyVisualAboutMarkdown } from '@/lib/devprofile/pixel-studio.assets';

type AppView = 'landing' | 'analyzing' | 'dashboard' | 'workspace';
const SESSION_STORAGE_KEY = 'gitfolio_active_session_v1';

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
  const [generationStageLabel, setGenerationStageLabel] = useState<string | null>(null);
  const [streamChars, setStreamChars] = useState(0);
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
  const hydratedRef = useRef(false);
  const viewRef = useRef<AppView>(view);
  const profileRef = useRef<DeveloperProfile | null>(profile);
  const aiOutputRef = useRef<AiReadmeOutput | null>(aiOutput);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    aiOutputRef.current = aiOutput;
  }, [aiOutput]);

  const navigateView = useCallback((nextView: AppView, mode: 'push' | 'replace' = 'push') => {
    setView(nextView);
    viewRef.current = nextView;
    if (typeof window === 'undefined') return;
    const currentState = (window.history.state || {}) as { appView?: AppView; subpage?: string };
    const nextState = { appView: nextView };
    if (mode === 'replace' || (currentState.appView === nextView && !currentState.subpage)) {
      window.history.replaceState(nextState, '');
    } else {
      window.history.pushState(nextState, '');
    }
  }, []);

  const handleOpenSetup = useCallback(() => {
    setSetupOpen(true);
    if (typeof window !== 'undefined') {
      const currentState = (window.history.state || {}) as { appView?: AppView; subpage?: string };
      if (currentState.subpage !== 'setup') {
        window.history.pushState({ appView: viewRef.current, subpage: 'setup' }, '');
      }
    }
  }, []);

  const handleCloseSetup = useCallback(() => {
    setSetupOpen(false);
    if (typeof window !== 'undefined') {
      const currentState = (window.history.state || {}) as { subpage?: string };
      if (currentState.subpage === 'setup') {
        window.history.back();
      }
    }
  }, []);

  const handleBackFromWorkspace = useCallback(() => {
    if (typeof window !== 'undefined') {
      const currentState = (window.history.state || {}) as { appView?: AppView };
      if (currentState.appView === 'workspace' && window.history.length > 1) {
        window.history.back();
        return;
      }
    }
    navigateView(profileRef.current ? 'dashboard' : 'landing', 'replace');
  }, [navigateView]);

  const handleBackFromDashboard = useCallback(() => {
    if (typeof window !== 'undefined') {
      const currentState = (window.history.state || {}) as { appView?: AppView };
      if (currentState.appView === 'dashboard' && window.history.length > 1) {
        window.history.back();
        return;
      }
    }
    navigateView('landing', 'replace');
  }, [navigateView]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = (event: PopStateEvent) => {
      const st = (event.state || {}) as { appView?: AppView; subpage?: string };
      setSetupOpen(st.subpage === 'setup');
      const target = st.appView;
      if (target === 'workspace' && aiOutputRef.current) {
        setView('workspace');
      } else if (target === 'dashboard' && profileRef.current) {
        setView('dashboard');
      } else if (target === 'analyzing' || target === 'landing') {
        setView('landing');
      } else if (!target) {
        if (viewRef.current === 'workspace') {
          setView(profileRef.current ? 'dashboard' : 'landing');
        } else if (viewRef.current === 'dashboard' || viewRef.current === 'analyzing') {
          setView('landing');
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  // Hydrate active session and URL ?user=...&template=... return state from /templates
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const sp = new URLSearchParams(window.location.search);
        const qUser = (sp.get('user') || '').trim();
        const qTemplate = (sp.get('template') || '').trim();
        const validQTemplate = isValidReadmeTemplateId(qTemplate) ? qTemplate : null;

        const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as {
            view?: AppView;
            activeUsername?: string;
            profile?: DeveloperProfile | null;
            aiOutput?: AiReadmeOutput | null;
            markdown?: string;
            customization?: ReadmeCustomization;
            sourceMode?: 'nvidia-ai' | 'evidence-draft';
          };
          const baseCust = ReadmeCustomizationSchema.parse(saved.customization || {});
          const nextCust = validQTemplate ? { ...baseCust, templateId: validQTemplate } : baseCust;
          setCustomization(nextCust);

          if (saved.profile) {
            setProfile(saved.profile);
            setActiveUsername(saved.profile.profile.login);
            if (saved.aiOutput) {
              setAiOutput(saved.aiOutput);
              setSourceMode(saved.sourceMode || 'nvidia-ai');
              const hasMismatchedPixelMarkdown =
                nextCust.templateId !== 'pixel-studio' &&
                (saved.markdown || '').includes('./pixel-studio/');
              if (validQTemplate || hasMismatchedPixelMarkdown) {
                setView('workspace');
                window.history.replaceState({ appView: 'workspace' }, '');
                fetch('/api/readme/compile', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    profile: saved.profile,
                    aiOutput: saved.aiOutput,
                    customization: nextCust,
                  }),
                })
                  .then((r) => (r.ok ? r.json() : null))
                  .then((d) => {
                    if (!cancelled && d?.markdown) setMarkdown(d.markdown);
                  })
                  .catch(() => {});
              } else {
                const targetView = saved.view === 'workspace' ? 'workspace' : 'dashboard';
                setMarkdown(saved.markdown || '');
                setView(targetView);
                window.history.replaceState({ appView: targetView }, '');
              }
            } else {
              setView('dashboard');
              window.history.replaceState({ appView: 'dashboard' }, '');
            }
            return;
          }
        }

        window.history.replaceState({ appView: 'landing' }, '');

        if (validQTemplate) {
          setCustomization((prev) => ({ ...prev, templateId: validQTemplate }));
        }
        if (qUser) {
          setActiveUsername(qUser);
        }
      } catch {
        // Ignore sessionStorage hydration failure
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist active state in sessionStorage so /templates navigation preserves profile + generated README
  useEffect(() => {
    if (!profile && !aiOutput) return;
    try {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          view: view === 'analyzing' ? 'dashboard' : view,
          activeUsername,
          profile,
          aiOutput,
          markdown,
          customization,
          sourceMode,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [view, activeUsername, profile, aiOutput, markdown, customization, sourceMode]);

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
    navigateView('analyzing', 'push');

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
            navigateView('dashboard', 'replace');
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
    if (typeof window !== 'undefined' && (window.history.state as { appView?: string } | null)?.appView === 'analyzing') {
      window.history.back();
      return;
    }
    navigateView('landing', 'replace');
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
    setGenerationStageLabel(
      mode === 'nvidia-ai' ? 'Preparing instant draft & streaming AI...' : 'Compiling grounded draft...'
    );
    setStreamChars(0);
    setGenerationError(null);
    setGenerationErrorCode(null);

    let receivedDraft = false;

    try {
      const res = await fetch('/api/readme/generate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          customization,
          mode,
          instruction,
        }),
      });

      if (!res.ok || !res.body) {
        const rawText = await res.text().catch(() => '');
        let msg = `README generation failed (HTTP ${res.status}).`;
        let code: string | null = null;
        try {
          const errJson = rawText ? (JSON.parse(rawText) as { error?: string; code?: string }) : {};
          if (errJson.error) msg = errJson.error;
          if (errJson.code) code = errJson.code;
        } catch {
          // Keep HTTP message
        }
        setGenerationError(msg);
        setGenerationErrorCode(code);
        return;
      }

      const reader = res.body.getReader();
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
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (dataLines.length === 0) continue;
          const payload = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;

          if (eventName === 'draft') {
            receivedDraft = true;
            setMarkdown(String(payload.markdown ?? ''));
            setAiOutput(payload.aiOutput as AiReadmeOutput);
            setSourceMode('evidence-draft');
            setAiWarnings([]);
            navigateView('workspace', viewRef.current === 'workspace' ? 'replace' : 'push');
          } else if (eventName === 'stage') {
            setGenerationStageLabel(String(payload.message || 'Streaming AI narrative...'));
          } else if (eventName === 'token') {
            const chars = Number(payload.chars || 0);
            const modelId = typeof payload.modelId === 'string' ? payload.modelId : '';
            setStreamChars(chars);
            if (modelId) {
              setGenerationStageLabel(`Streaming from ${modelId.split('/').pop()}...`);
            }
          } else if (eventName === 'error') {
            const msg = String(payload.error || 'AI generation failed.');
            const code = typeof payload.code === 'string' ? payload.code : null;
            if (receivedDraft && code !== 'AI_NOT_CONFIGURED') {
              setAiWarnings([`AI enhancement unavailable (${msg}); showing instant verified draft.`]);
            } else {
              setGenerationError(msg);
              setGenerationErrorCode(code);
            }
            return;
          } else if (eventName === 'complete') {
            setMarkdown(String(payload.markdown ?? ''));
            setAiOutput(payload.aiOutput as AiReadmeOutput);
            setSourceMode((payload.sourceMode as 'nvidia-ai' | 'evidence-draft') ?? mode);
            const report = payload.validationReport as { aiWarnings?: string[] } | undefined;
            setAiWarnings(report?.aiWarnings ?? []);
            navigateView('workspace', viewRef.current === 'workspace' ? 'replace' : 'push');
            await loadHealthAndHistory(profile.profile.login);
            return;
          }
        }
      }
    } catch (err) {
      if (!receivedDraft) {
        setGenerationError(
          err instanceof Error && err.message
            ? `Could not reach README generation endpoint: ${err.message}`
            : 'Network error communicating with README generation endpoint.'
        );
      }
    } finally {
      setIsGenerating(false);
      setGenerationStageLabel(null);
      setStreamChars(0);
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
      navigateView('workspace', viewRef.current === 'workspace' ? 'replace' : 'push');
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
      navigateView('workspace', viewRef.current === 'workspace' ? 'replace' : 'push');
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

  const uiProfile = getThemeUiProfile(customization.templateId);

  return (
    <div
      style={uiProfile.uiVars}
      className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip bg-[var(--studio-bg)] text-[var(--studio-ink)] transition-colors duration-200"
    >
      {/* Strict 3-Zone Single-Row Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--studio-border-soft)] bg-[var(--studio-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between gap-4 px-4 sm:h-auto sm:gap-8 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => navigateView('landing', 'push')}
            className="font-display text-base font-bold tracking-tight text-[var(--studio-ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--studio-link)] sm:text-lg"
          >
            GitFolio Studio
          </button>

          <nav
            aria-label="Primary workflow navigation"
            className="hidden items-center gap-6 text-sm font-medium sm:flex"
          >
            <button
              type="button"
              onClick={() => navigateView('landing', 'push')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                view === 'landing' || view === 'analyzing'
                  ? 'text-[var(--studio-ink)] underline decoration-[var(--studio-accent)] decoration-2 underline-offset-8'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              Analyze
            </button>
            <button
              type="button"
              disabled={!profile}
              onClick={() => profile && navigateView('dashboard', 'push')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                view === 'dashboard'
                  ? 'text-[var(--studio-ink)] underline decoration-[var(--studio-accent)] decoration-2 underline-offset-8'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              Intelligence
            </button>
            <button
              type="button"
              disabled={!aiOutput}
              onClick={() => aiOutput && navigateView('workspace', 'push')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                view === 'workspace'
                  ? 'text-[var(--studio-ink)] underline decoration-[var(--studio-accent)] decoration-2 underline-offset-8'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              Workspace
            </button>
            <Link
              href={`/templates${
                activeUsername
                  ? `?user=${encodeURIComponent(activeUsername)}&template=${encodeURIComponent(
                      customization.templateId
                    )}`
                  : `?template=${encodeURIComponent(customization.templateId)}`
              }`}
              className="whitespace-nowrap shrink-0 text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-link)]"
            >
              {VISUAL_THEME_CATALOG.length} Anime &amp; Visuals
            </Link>
          </nav>

          <div className="shrink-0">
            <a
              href="https://github.com/Reyhanamd"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              title="GitHub (@Reyhanamd)"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2.5 text-xs font-semibold text-[var(--studio-ink)] shadow-xs transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)] sm:px-3"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">@Reyhanamd</span>
            </a>
          </div>
        </div>
      </header>

      <main className="w-full min-w-0 flex-1 overflow-x-clip anime-screentone">
        {view === 'landing' && (
          <LandingHero
            isAnalyzing={false}
            onAnalyze={startAnalysis}
            historyItems={historyItems}
            onRestoreHistory={handleRestoreHistory}
            selectedTemplateId={customization.templateId}
            onSelectTemplate={(templateId: ReadmeTemplateId) =>
              setCustomization((prev) => ({ ...prev, templateId }))
            }
            activeProfileLogin={profile?.profile.login || null}
            onResumeInsights={profile ? () => navigateView('dashboard', 'push') : undefined}
          />
        )}

        {view === 'analyzing' && (
          <AnalysisProgressView
            username={activeUsername}
            stages={stages}
            errorMessage={analysisError}
            onCancel={handleCancelAnalysis}
            onRetry={() => startAnalysis(activeUsername)}
            onBack={() => navigateView('landing', 'replace')}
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
            generationStageLabel={generationStageLabel}
            streamChars={streamChars}
            generationError={generationError}
            generationErrorCode={generationErrorCode}
            onGenerateAiReadme={(instruction) => runReadmeGeneration('nvidia-ai', instruction)}
            onCompileEvidenceDraft={() => runReadmeGeneration('evidence-draft')}
            onOpenSetup={handleOpenSetup}
            onBack={handleBackFromDashboard}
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
            isStreamingAi={isGenerating}
            streamingStageLabel={generationStageLabel}
            streamChars={streamChars}
            onMarkdownChange={setMarkdown}
            onCustomizationChange={handleCustomizationChange}
            onRegenerateFull={() =>
              runReadmeGeneration(
                health?.ai.configured ? 'nvidia-ai' : 'evidence-draft'
              )
            }
            onRestoreRecord={handleRestoreHistory}
            onDeleteRecord={handleDeleteHistory}
            onOpenSetup={handleOpenSetup}
            onBack={handleBackFromWorkspace}
          />
        )}
      </main>

      <footer className="border-t border-[var(--studio-border-soft)] bg-[var(--studio-surface)] pb-20 sm:pb-0">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-3 px-4 py-4 text-xs text-[var(--studio-muted)] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image
              src="/app-logo.jpg"
              alt="GitFolio Studio logo"
              width={28}
              height={28}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-md border border-[var(--studio-border-soft)] object-cover"
            />
            <span>
              GitFolio Studio · {uiProfile.env.worldLabel} ·{' '}
              <a
                href="https://github.com/Reyhanamd"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--studio-ink)] underline decoration-[var(--studio-border-soft)] underline-offset-4 hover:text-[var(--studio-link)]"
              >
                github.com/Reyhanamd
              </a>
            </span>
          </div>
          <button
            type="button"
            onClick={handleOpenSetup}
            className="inline-flex min-h-[40px] items-center text-left underline decoration-[var(--studio-border-soft)] underline-offset-4 hover:text-[var(--studio-ink)] sm:min-h-0 sm:text-right"
          >
            Setup
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--studio-border-soft)] bg-[var(--studio-surface)]/95 backdrop-blur-md pb-safe sm:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => navigateView('landing', 'push')}
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight transition-colors ${
              view === 'landing' || view === 'analyzing'
                ? 'text-[var(--studio-accent)]'
                : 'text-[var(--studio-muted)]'
            }`}
          >
            <Search className="h-5 w-5" aria-hidden="true" />
            <span>Analyze</span>
          </button>

          <button
            type="button"
            disabled={!profile}
            onClick={() => profile && navigateView('dashboard', 'push')}
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight transition-colors disabled:opacity-35 ${
              view === 'dashboard'
                ? 'text-[var(--studio-accent)]'
                : 'text-[var(--studio-muted)]'
            }`}
          >
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
            <span>Insights</span>
          </button>

          <button
            type="button"
            disabled={!aiOutput}
            onClick={() => aiOutput && navigateView('workspace', 'push')}
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight transition-colors disabled:opacity-35 ${
              view === 'workspace'
                ? 'text-[var(--studio-accent)]'
                : 'text-[var(--studio-muted)]'
            }`}
          >
            <FileCode2 className="h-5 w-5" aria-hidden="true" />
            <span>Editor</span>
          </button>

          <Link
            href={`/templates${
              activeUsername
                ? `?user=${encodeURIComponent(activeUsername)}&template=${encodeURIComponent(
                    customization.templateId
                  )}`
                : `?template=${encodeURIComponent(customization.templateId)}`
            }`}
            className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-ink)]"
          >
            <Palette className="h-5 w-5" aria-hidden="true" />
            <span>Themes</span>
          </Link>
        </div>
      </nav>

      <SetupStatusModal open={setupOpen} health={health} onClose={handleCloseSetup} />
    </div>
  );
}
