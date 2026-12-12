'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { markdown as markdownLang } from '@codemirror/lang-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderArchive,
  Github,
  History,
  LayoutGrid,
  Loader2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  AiReadmeOutput,
  DeveloperProfile,
  README_TEMPLATES,
  ReadmeCustomization,
  ReadmeSectionKey,
  ReadmeTemplateId,
  isVisualShowcaseTemplate,
} from '@/lib/devprofile/schemas';
import {
  extractMarkdownSections,
  replaceMarkdownSection,
  validateCompiledMarkdown,
} from '@/lib/devprofile/readme.validator';
import {
  buildPixelStudioPreviewUrlMap,
  getVisualAssetDir,
  upgradeLegacyVisualAboutMarkdown,
} from '@/lib/devprofile/pixel-studio.assets';
import type { StickerStyle } from '@/lib/devprofile/tech.stickers';
import type { ReadmeGenerationRecord } from '@/lib/devprofile/db';
import VisualThemeGallery from './VisualThemeGallery';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below when iframe blocks navigator.clipboard
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

const TEMPLATE_SWATCH_CLASS: Record<ReadmeTemplateId, string> = {
  'pixel-studio': 'bg-emerald-500',
  'showcase-gradient': 'bg-teal-500',
  'wow-ascii': 'bg-sky-400',
  'contribution-city': 'bg-emerald-400',
  'repo-galaxy': 'bg-indigo-400',
  'commit-matrix': 'bg-green-500',
  'bento-dark': 'bg-purple-500',
  'retro-crt': 'bg-amber-400',
  'minimal-professional': 'bg-slate-600',
  'modern-developer': 'bg-blue-600',
  'creative-developer': 'bg-pink-600',
  'terminal-inspired': 'bg-emerald-600',
  'data-driven': 'bg-sky-600',
  'open-source-developer': 'bg-orange-600',
  'genz-creative': 'bg-violet-600',
};

const GITHUB_SANITIZE_SCHEMA = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'sub',
    'strong',
    'br',
    'img',
    'a',
    'code',
    'div',
    'p',
  ],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'align'],
    td: ['width', 'align', 'valign', 'colSpan', 'rowSpan'],
    th: ['width', 'align', 'valign', 'colSpan', 'rowSpan'],
    img: ['src', 'alt', 'width', 'height', 'title'],
    a: ['href', 'title', 'target', 'rel'],
    div: ['align'],
    p: ['align'],
  },
};

function resolveVerticalAlignClass(value?: string): string {
  switch ((value || '').toLowerCase()) {
    case 'top':
      return 'align-top';
    case 'middle':
      return 'align-middle';
    case 'bottom':
      return 'align-bottom';
    case 'baseline':
      return 'align-baseline';
    default:
      return '';
  }
}

interface ReadmeWorkspaceProps {
  profile: DeveloperProfile;
  markdown: string;
  aiOutput: AiReadmeOutput;
  customization: ReadmeCustomization;
  sourceMode: 'nvidia-ai' | 'evidence-draft';
  aiWarnings: string[];
  historyItems: ReadmeGenerationRecord[];
  githubOAuthConfigured: boolean;
  aiConfigured: boolean;
  onMarkdownChange: (next: string) => void;
  onCustomizationChange: (next: ReadmeCustomization) => Promise<void>;
  onRegenerateFull: () => Promise<void>;
  onRestoreRecord: (record: ReadmeGenerationRecord) => void;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenSetup: () => void;
}

export default function ReadmeWorkspace({
  profile,
  markdown,
  aiOutput,
  customization,
  sourceMode,
  aiWarnings,
  historyItems,
  githubOAuthConfigured,
  aiConfigured,
  onMarkdownChange,
  onCustomizationChange,
  onRegenerateFull,
  onRestoreRecord,
  onDeleteRecord,
  onOpenSetup,
}: ReadmeWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('preview');
  const [previewThemeOverride, setPreviewThemeOverride] = useState<'light' | 'dark' | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [isRecompiling, setIsRecompiling] = useState(false);
  const [isRegeneratingAll, setIsRegeneratingAll] = useState(false);

  const isVisualShowcase = isVisualShowcaseTemplate(customization.templateId);
  const activeTemplateMeta =
    README_TEMPLATES.find((t) => t.id === customization.templateId) || README_TEMPLATES[0];

  const effectivePreviewTheme: 'light' | 'dark' =
    previewThemeOverride ?? (isVisualShowcase ? 'dark' : 'light');

  const showSvgTabs = isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle';
  const [generatedSvgFiles, setGeneratedSvgFiles] = useState<
    Array<{ path: string; content: string }>
  >([]);
  const [loadingSvgFiles, setLoadingSvgFiles] = useState(false);
  const [activeCodeFile, setActiveCodeFile] = useState<string>('README.md');
  const [copiedActiveFile, setCopiedActiveFile] = useState(false);

  const svgBundlePayload = showSvgTabs
    ? JSON.stringify({ profile, aiOutput, customization })
    : '';

  useEffect(() => {
    if (!svgBundlePayload) return;
    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      setLoadingSvgFiles(true);
      try {
        const res = await fetch('/api/readme/pixel-bundle?format=json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: svgBundlePayload,
          signal: controller.signal,
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          assets?: Array<{ path: string; content: string }>;
        };
        if (!cancelled && Array.isArray(data.assets)) {
          setGeneratedSvgFiles(data.assets);
        }
      } catch {
        // Ignore aborted or transient SVG preview code fetch
      } finally {
        if (!cancelled) setLoadingSvgFiles(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [svgBundlePayload]);

  const visibleSvgFiles = useMemo(
    () => (showSvgTabs ? generatedSvgFiles : []),
    [showSvgTabs, generatedSvgFiles]
  );
  const resolvedActiveCodeFile =
    activeCodeFile !== 'README.md' && visibleSvgFiles.some((f) => f.path === activeCodeFile)
      ? activeCodeFile
      : 'README.md';
  const activeSvgAsset =
    resolvedActiveCodeFile === 'README.md'
      ? null
      : visibleSvgFiles.find((f) => f.path === resolvedActiveCodeFile) || null;

  const pixelPreviewMap = useMemo(
    () => buildPixelStudioPreviewUrlMap({ profile, aiOutput, customization }),
    [profile, aiOutput, customization]
  );

  const previewMarkdown = useMemo(() => {
    let rendered = markdown;
    for (const [relPath, apiUrl] of Object.entries(pixelPreviewMap)) {
      rendered = rendered.replaceAll(relPath, apiUrl);
    }
    return rendered;
  }, [markdown, pixelPreviewMap]);

  // Section regeneration state
  const sections = useMemo(() => extractMarkdownSections(markdown), [markdown]);
  const [selectedSectionIdx, setSelectedSectionIdx] = useState<number>(0);
  const [sectionInstruction, setSectionInstruction] = useState('');
  const [isRegeneratingSection, setIsRegeneratingSection] = useState(false);
  const [sectionStatus, setSectionStatus] = useState<string | null>(null);

  // GitHub OAuth & publish state
  const [oauthConnected, setOauthConnected] = useState(false);
  const [oauthLogin, setOauthLogin] = useState<string | null>(null);
  const [connectingOAuth, setConnectingOAuth] = useState(false);
  const [oauthUrl, setOauthUrl] = useState<string | null>(null);
  const [publicRepoInfo, setPublicRepoInfo] = useState<{
    repoName: string;
    repoExists: boolean;
    readmeExists: boolean;
    defaultBranch: string;
    repoUrl: string;
    editUrl: string;
    liveReadmeHasAvatar?: boolean;
    liveReadmeUsesOldAbout?: boolean;
    existingAssetPaths?: string[];
  } | null>(null);
  const [loadingRepoInfo, setLoadingRepoInfo] = useState(false);
  const [copiedForPublish, setCopiedForPublish] = useState(false);
  const [copiedReadmeBundle, setCopiedReadmeBundle] = useState(false);
  const [copiedPublishFilePath, setCopiedPublishFilePath] = useState<string | null>(null);
  const [publishCheck, setPublishCheck] = useState<{
    repoName: string;
    repoExists: boolean;
    readmeExists: boolean;
    existingPreview: string | null;
    htmlUrl: string;
  } | null>(null);
  const [checkingPublish, setCheckingPublish] = useState(false);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);
  const [createRepoIfMissing, setCreateRepoIfMissing] = useState(true);
  const [commitMessage, setCommitMessage] = useState('Update GitHub profile README via GitFolio README Studio');
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    fileUrl: string;
    filesCommitted?: number;
  } | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const popupRef = useRef<Window | null>(null);

  const validation = useMemo(
    () => validateCompiledMarkdown(markdown, profile),
    [markdown, profile]
  );

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    popupRef.current = null;
  };

  const refreshOAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as { connected: boolean; login: string | null };
      setOauthConnected(data.connected);
      setOauthLogin(data.login);
    } catch {
      // Ignore transient auth check error
    }
  }, []);

  const checkProfileRepoStatus = useCallback(async () => {
    setCheckingPublish(true);
    setPublishError(null);
    try {
      const res = await fetch('/api/github/publish/check', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || 'Could not inspect your GitHub profile repository.');
      } else {
        setPublishCheck(data);
        setConfirmOverwrite(false);
      }
    } catch {
      setPublishError('Network error checking GitHub profile repository.');
    } finally {
      setCheckingPublish(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { connected: boolean; login: string | null };
        setOauthConnected(data.connected);
        setOauthLogin(data.login);
      } catch {
        // Ignore transient auth check error
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (popupRef.current && event.source !== popupRef.current) return;
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        setConnectingOAuth(false);
        setPublishError(null);
        refreshOAuthStatus().then(() => checkProfileRepoStatus());
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        setConnectingOAuth(false);
        setPublishError(event.data.error || 'GitHub authentication failed.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [refreshOAuthStatus, checkProfileRepoStatus]);

  useEffect(() => {
    if (!showSvgTabs) return;
    if (
      /!\[About [^\]]*\]\(\.\/(pixel-studio|studio-assets)\/about\.svg\)/.test(markdown) &&
      !/avatars\.githubusercontent\.com/i.test(markdown)
    ) {
      const upgraded = upgradeLegacyVisualAboutMarkdown({
        markdown,
        login: profile.profile.login,
        displayName: profile.profile.name || profile.profile.login,
        htmlUrl: profile.profile.html_url,
        avatarUrl: profile.profile.avatar_url,
      });
      if (upgraded !== markdown) {
        onMarkdownChange(upgraded);
      }
    }
  }, [
    showSvgTabs,
    markdown,
    profile.profile.login,
    profile.profile.name,
    profile.profile.html_url,
    profile.profile.avatar_url,
    onMarkdownChange,
  ]);

  const handleCopyMarkdown = async () => {
    const ok = await copyTextSafely(markdown);
    if (ok) {
      setCopied(true);
      if (showSvgTabs) {
        const dir =
          customization.templateId === 'pixel-studio' ? 'pixel-studio/' : 'studio-assets/';
        setSectionStatus(
          `Copied README.md — also upload or add ${dir}*.svg (via Publish or Download .zip) so images display on GitHub.`
        );
      }
      setTimeout(() => setCopied(false), 2000);
    } else {
      setSectionStatus('Clipboard write failed — copy directly from the editor.');
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZipBundle = async () => {
    setDownloadingZip(true);
    setPublishError(null);
    try {
      const res = await fetch('/api/readme/pixel-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          aiOutput,
          customization,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = err.error || 'Could not generate Pixel Studio bundle.';
        setPublishError(msg);
        setSectionStatus(msg);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${profile.profile.login}-${customization.templateId}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      const msg = 'Network error generating Visual Showcase ZIP bundle.';
      setPublishError(msg);
      setSectionStatus(msg);
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleCopyActiveFile = async () => {
    const content = activeSvgAsset ? activeSvgAsset.content : markdown;
    const ok = await copyTextSafely(content);
    if (ok) {
      setCopiedActiveFile(true);
      setTimeout(() => setCopiedActiveFile(false), 2000);
    } else {
      setSectionStatus('Clipboard write failed — copy directly from the editor.');
    }
  };

  const handleDownloadActiveFile = () => {
    const content = activeSvgAsset ? activeSvgAsset.content : markdown;
    const fileName = activeSvgAsset
      ? activeSvgAsset.path.split('/').pop() || 'asset.svg'
      : 'README.md';
    const mimeType = activeSvgAsset
      ? 'image/svg+xml;charset=utf-8'
      : 'text/markdown;charset=utf-8';
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleTemplateSelect = async (templateId: ReadmeTemplateId) => {
    setIsRecompiling(true);
    setPreviewThemeOverride(null);
    setActiveCodeFile('README.md');
    try {
      await onCustomizationChange({ ...customization, templateId });
    } finally {
      setIsRecompiling(false);
    }
  };

  const handlePixelDeliveryChange = async (mode: 'svg-bundle' | 'inline-code') => {
    setIsRecompiling(true);
    setActiveCodeFile('README.md');
    try {
      await onCustomizationChange({ ...customization, pixelDeliveryMode: mode });
    } finally {
      setIsRecompiling(false);
    }
  };

  const handleRegenerateSection = async () => {
    const target = sections[selectedSectionIdx];
    if (!target) return;
    if (!aiConfigured) {
      setSectionStatus(
        'AI generation requires an API key in server secrets. Open Setup for details.'
      );
      return;
    }
    setIsRegeneratingSection(true);
    setSectionStatus(null);
    try {
      const res = await fetch('/api/readme/regenerate-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          section: target.key as ReadmeSectionKey,
          currentMarkdown: markdown,
          instruction: sectionInstruction.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSectionStatus(data.error || 'Section regeneration failed.');
        return;
      }
      if (data.markdown) {
        onMarkdownChange(data.markdown);
        setSectionStatus(`Updated "${target.heading}".`);
      } else if (data.sectionMarkdown) {
        const updated = replaceMarkdownSection({
          fullMarkdown: markdown,
          targetLineNumber: target.lineNumber,
          newSectionMarkdown: data.sectionMarkdown,
        });
        onMarkdownChange(updated);
        setSectionStatus(`Updated "${target.heading}".`);
      }
    } catch {
      setSectionStatus('Network error regenerating section.');
    } finally {
      setIsRegeneratingSection(false);
    }
  };

  const handleOpenPublishModal = async () => {
    setShowPublishModal(true);
    setPublishResult(null);
    setPublishError(null);
    setCopiedForPublish(false);
    setCopiedReadmeBundle(false);
    setLoadingRepoInfo(true);

    const activeAssetDir = isVisualShowcaseTemplate(customization.templateId)
      ? getVisualAssetDir(customization.templateId)
      : 'pixel-studio';

    try {
      const repoRes = await fetch(
        `/api/github/publish/repo-info?username=${encodeURIComponent(
          profile.profile.login
        )}&assetDir=${encodeURIComponent(activeAssetDir)}`
      );
      if (repoRes.ok) {
        setPublicRepoInfo(await repoRes.json());
      }
    } catch {
      // Fallback to direct URLs
      const login = profile.profile.login;
      setPublicRepoInfo({
        repoName: `${login}/${login}`,
        repoExists: true,
        readmeExists: true,
        defaultBranch: 'main',
        repoUrl: `https://github.com/${login}/${login}`,
        editUrl: `https://github.com/${login}/${login}/edit/main/README.md`,
      });
    } finally {
      setLoadingRepoInfo(false);
    }

    if (oauthConnected) {
      await checkProfileRepoStatus();
    } else if (githubOAuthConfigured) {
      try {
        const res = await fetch('/api/auth/url', { credentials: 'include' });
        const data = await res.json();
        if (res.ok && data.url) {
          setOauthUrl(data.url);
        }
      } catch {
        // Non-blocking
      }
    }
  };

  const startOAuthPolling = () => {
    setConnectingOAuth(true);
    setPublishError(null);
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    pollTimerRef.current = window.setInterval(async () => {
      try {
        const statusRes = await fetch('/api/auth/status', { credentials: 'include' });
        if (statusRes.ok) {
          const status = (await statusRes.json()) as { connected: boolean; login: string | null };
          if (status.connected) {
            stopPolling();
            setOauthConnected(true);
            setOauthLogin(status.login);
            setConnectingOAuth(false);
            await checkProfileRepoStatus();
            return;
          }
        }
        if (popupRef.current && popupRef.current.closed) {
          stopPolling();
          setConnectingOAuth(false);
        }
      } catch {
        // Ignore polling error
      }
    }, 800);
  };

  const handleConnectGitHubPopup = async () => {
    setPublishError(null);
    let url = oauthUrl;
    if (!url) {
      try {
        const res = await fetch('/api/auth/url', { credentials: 'include' });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setPublishError(data.error || 'Could not start GitHub authorization.');
          return;
        }
        url = data.url;
        setOauthUrl(url);
      } catch {
        setPublishError('Network error preparing GitHub authorization.');
        return;
      }
    }

    const popup = window.open(url, 'oauth_popup', 'width=600,height=700');
    if (!popup) {
      setPublishError(
        'Popup blocked by your browser. Allow popups for this site or use the direct authorization link below.'
      );
      return;
    }
    popupRef.current = popup;
    startOAuthPolling();
  };

  const handleCopyPublishAsset = async (path: string, content: string) => {
    const ok = await copyTextSafely(content);
    if (ok) {
      setCopiedPublishFilePath(path);
      if (path === 'README.md') {
        setCopiedReadmeBundle(true);
        setTimeout(() => setCopiedReadmeBundle(false), 3500);
      }
      setTimeout(() => setCopiedPublishFilePath(null), 2500);
    } else {
      setPublishError(`Clipboard access blocked while copying ${path}. Use Download instead.`);
    }
  };

  const handleCopyForPublish = async () => {
    let textToCopy = markdown;
    if (isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle') {
      try {
        const res = await fetch('/api/readme/compile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile,
            aiOutput,
            customization: { ...customization, pixelDeliveryMode: 'inline-code' },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.markdown) textToCopy = data.markdown;
        }
      } catch {
        // Fall back to current markdown
      }
    }
    const ok = await copyTextSafely(textToCopy);
    if (ok) {
      setCopiedForPublish(true);
      setTimeout(() => setCopiedForPublish(false), 3500);
    } else {
      setPublishError('Clipboard access blocked — use Download below instead.');
    }
  };

  const handleDisconnectGitHub = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setOauthConnected(false);
    setOauthLogin(null);
    setPublishCheck(null);
    setPublishResult(null);
  };

  const handlePublishReadme = async () => {
    if (publishCheck?.readmeExists && !confirmOverwrite) {
      setPublishError('Confirm that you want to overwrite your existing GitHub profile README.md.');
      return;
    }
    setPublishing(true);
    setPublishError(null);
    try {
      let assets: Array<{ path: string; content: string }> | undefined;
      if (isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle') {
        const assetRes = await fetch('/api/readme/pixel-bundle?format=json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile, aiOutput, customization }),
        });
        if (assetRes.ok) {
          const assetData = (await assetRes.json()) as {
            assets?: Array<{ path: string; content: string }>;
          };
          assets = assetData.assets;
        }
      }

      const res = await fetch('/api/github/publish', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          markdown,
          commitMessage,
          confirmOverwrite,
          createRepoIfMissing,
          assets,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || 'Publishing failed.');
        return;
      }
      setPublishResult({ fileUrl: data.fileUrl, filesCommitted: data.filesCommitted });
      await checkProfileRepoStatus();
    } catch {
      setPublishError('Network error publishing README to GitHub.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      {/* Unboxed Studio Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="font-display text-xl font-bold text-slate-950">
                README Studio — <span className="font-mono">@{profile.profile.login}</span>
              </h1>
              <span className="text-xs text-slate-500">
                {sourceMode === 'nvidia-ai' ? 'AI Generated & Arranged' : 'Quick Draft'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Edit Markdown, switch layouts, regenerate sections, or export your README.md.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              aria-expanded={showCustomize}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Customize</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              aria-expanded={showHistory}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">History ({historyItems.length})</span>
            </button>

            <button
              type="button"
              disabled={isRegeneratingAll}
              onClick={async () => {
                setIsRegeneratingAll(true);
                try {
                  await onRegenerateFull();
                } finally {
                  setIsRegeneratingAll(false);
                }
              }}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {isRegeneratingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Regenerate</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            {isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle' ? (
              <button
                type="button"
                disabled={downloadingZip}
                onClick={handleDownloadZipBundle}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {downloadingZip ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Download Bundle (.zip)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download README.md</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenPublishModal}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish to GitHub</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Style Selector */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Visual Showcase Themes</span>
              <span className="text-[11px] text-slate-500">· {activeTemplateMeta.description}</span>
            </div>
            <div className="flex items-center gap-3">
              {isRecompiling && <span className="text-xs text-blue-600">Updating layout...</span>}
              <button
                type="button"
                onClick={() => setShowGallery((v) => !v)}
                aria-expanded={showGallery}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showGallery ? 'Hide Previews' : 'Preview All Styles'}</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {README_TEMPLATES.filter((tpl) => tpl.category === 'visual').map((tpl) => {
              const active = customization.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  onClick={() => handleTemplateSelect(tpl.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${TEMPLATE_SWATCH_CLASS[tpl.id]}`}
                    aria-hidden="true"
                  />
                  <span>{tpl.name}</span>
                  <span
                    className={`text-[10px] ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {tpl.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {showGallery && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <VisualThemeGallery
                profile={profile}
                selectedTemplateId={customization.templateId}
                onSelectTemplate={(id) => {
                  handleTemplateSelect(id);
                }}
                compact
              />
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-slate-500">Markdown Layouts:</span>
            {README_TEMPLATES.filter((tpl) => tpl.category === 'markdown').map((tpl) => {
              const active = customization.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  onClick={() => handleTemplateSelect(tpl.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tpl.name}
                </button>
              );
            })}
          </div>

          {isVisualShowcase && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-600">Code Mode:</span>
                <button
                  type="button"
                  onClick={() => handlePixelDeliveryChange('svg-bundle')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    customization.pixelDeliveryMode !== 'inline-code'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  SVG Artwork + README.md (Exact Visual)
                </button>
                <button
                  type="button"
                  onClick={() => handlePixelDeliveryChange('inline-code')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    customization.pixelDeliveryMode === 'inline-code'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Single-File ASCII (Paste Only)
                </button>
              </div>
              <span className="text-[11px] text-slate-500">
                {customization.pixelDeliveryMode === 'inline-code'
                  ? '100% single-file Markdown & ASCII code — paste README.md directly into GitHub with no extra files.'
                  : `All ${
                      customization.templateId === 'pixel-studio' ? 'pixel-studio/' : 'studio-assets/'
                    } SVG artwork files are generated in code below (zero external links). Upload them with README.md so every card renders on GitHub.`}
              </span>
            </div>
          )}
        </div>

        {/* Optional Customization Drawer */}
        {showCustomize && (
          <div className="mt-5 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="tone-select" className="block text-xs font-medium text-slate-700">
                Narrative Tone
              </label>
              <select
                id="tone-select"
                value={customization.tone}
                onChange={(e) =>
                  onCustomizationChange({
                    ...customization,
                    tone: e.target.value as ReadmeCustomization['tone'],
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
              >
                <option value="professional">Professional</option>
                <option value="concise">Concise</option>
                <option value="technical">Technical</option>
                <option value="storytelling">Storytelling</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="max-projects-select"
                className="block text-xs font-medium text-slate-700"
              >
                Featured Projects Count
              </label>
              <select
                id="max-projects-select"
                value={customization.maxFeaturedProjects}
                onChange={(e) =>
                  onCustomizationChange({
                    ...customization,
                    maxFeaturedProjects: Number(e.target.value),
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'project' : 'projects'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sticker-style-select"
                className="block text-xs font-medium text-slate-700"
              >
                Badge Style
              </label>
              <select
                id="sticker-style-select"
                disabled={!customization.showTechStickers}
                value={customization.stickerStyle}
                onChange={(e) =>
                  onCustomizationChange({
                    ...customization,
                    stickerStyle: e.target.value as StickerStyle,
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="for-the-badge">For the Badge (Large)</option>
                <option value="flat-square">Flat Square</option>
                <option value="flat">Flat Rounded</option>
                <option value="plastic">Classic Plastic</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="decoration-style-select"
                className="block text-xs font-medium text-slate-700"
              >
                Visual Style
              </label>
              <select
                id="decoration-style-select"
                value={customization.decorationStyle}
                onChange={(e) =>
                  onCustomizationChange({
                    ...customization,
                    decorationStyle: e.target.value as ReadmeCustomization['decorationStyle'],
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
              >
                <option value="minimal">Minimal Clean</option>
                <option value="expressive">Expressive Icons</option>
                <option value="genz">Creative Bars</option>
              </select>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.showTechStickers}
                  onChange={(e) =>
                    onCustomizationChange({
                      ...customization,
                      showTechStickers: e.target.checked,
                    })
                  }
                />
                Include Language Badges
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.showStatStickers}
                  onChange={(e) =>
                    onCustomizationChange({
                      ...customization,
                      showStatStickers: e.target.checked,
                    })
                  }
                />
                Include Stat Badges
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.showStats}
                  onChange={(e) =>
                    onCustomizationChange({ ...customization, showStats: e.target.checked })
                  }
                />
                Include Repository Metrics
              </label>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.showLanguages}
                  onChange={(e) =>
                    onCustomizationChange({ ...customization, showLanguages: e.target.checked })
                  }
                />
                Include Language Breakdown
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.showCurrentFocus}
                  onChange={(e) =>
                    onCustomizationChange({
                      ...customization,
                      showCurrentFocus: e.target.checked,
                    })
                  }
                />
                Include Focus &amp; Interests
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customization.includeVerificationNote}
                  onChange={(e) =>
                    onCustomizationChange({
                      ...customization,
                      includeVerificationNote: e.target.checked,
                    })
                  }
                />
                Include Footer Note
              </label>
            </div>
          </div>
        )}

        {/* Saved History Drawer */}
        {showHistory && (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-700">Saved README History</h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            {historyItems.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No saved generations yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100">
                {historyItems.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-semibold text-slate-900">
                        @{rec.username}
                      </span>
                      <span className="ml-2 text-slate-600">{rec.template_id}</span>
                      <span className="ml-2 text-slate-400">
                        {rec.source_mode === 'nvidia-ai' ? 'AI' : 'Draft'}
                      </span>
                      <span className="ml-2 font-mono text-[11px] text-slate-400 tabular-nums">
                        {rec.created_at.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRestoreRecord(rec)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Restore
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete saved README for ${rec.username}`}
                        onClick={() => onDeleteRecord(rec.id)}
                        className="inline-flex items-center rounded border border-red-200 p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Section Regeneration Strip */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 py-3.5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="section-select" className="text-xs font-medium text-slate-700">
            Refine section:
          </label>
          <select
            id="section-select"
            value={selectedSectionIdx}
            onChange={(e) => setSelectedSectionIdx(Number(e.target.value))}
            className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-800"
          >
            {sections.map((sec, idx) => (
              <option key={`${sec.lineNumber}-${sec.key}`} value={idx}>
                {sec.heading}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={sectionInstruction}
            onChange={(e) => setSectionInstruction(e.target.value)}
            placeholder="Instruction (e.g. make tighter)"
            aria-label="Section regeneration instruction"
            className="h-8 w-56 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="button"
            disabled={isRegeneratingSection || sections.length === 0}
            onClick={handleRegenerateSection}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {isRegeneratingSection && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
            Rewrite Section
          </button>
          {sectionStatus && <span className="text-xs text-blue-600">{sectionStatus}</span>}
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          {validation.errors.length > 0 ? (
            <span className="font-semibold text-red-600">{validation.errors[0]}</span>
          ) : validation.warnings.length > 0 || aiWarnings.length > 0 ? (
            <span className="text-amber-700">{aiWarnings[0] || validation.warnings[0]}</span>
          ) : (
            <span className="text-emerald-700">
              Valid Markdown · {markdown.split('\n').length} lines
            </span>
          )}
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="mt-4 flex gap-2 lg:hidden" role="tablist" aria-label="Workspace view tabs">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'editor'}
          onClick={() => setMobileTab('editor')}
          className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
            mobileTab === 'editor'
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          Markdown Editor
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          onClick={() => setMobileTab('preview')}
          className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
            mobileTab === 'preview'
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          GitHub Preview
        </button>
      </div>

      {/* Unified Clean Split Editor & Live Preview */}
      <div className="mt-5 grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-2 lg:divide-x lg:divide-slate-200">
        <div className={`min-w-0 ${mobileTab === 'editor' ? 'block' : 'hidden'} lg:block`}>
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-medium text-slate-700">
                {resolvedActiveCodeFile}
              </span>
              {loadingSvgFiles && showSvgTabs && (
                <Loader2 className="h-3 w-3 animate-spin text-slate-400" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyActiveFile}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                {copiedActiveFile ? (
                  <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{copiedActiveFile ? 'Copied' : 'Copy File'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadActiveFile}
                title={`Download ${activeSvgAsset ? activeSvgAsset.path.split('/').pop() : 'README.md'}`}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Download</span>
              </button>
              <span className="text-[11px] text-slate-400">
                {activeSvgAsset ? 'SVG' : 'Markdown'}
              </span>
            </div>
          </div>
          {showSvgTabs && visibleSvgFiles.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/40 px-3 py-1.5">
              <button
                type="button"
                onClick={() => setActiveCodeFile('README.md')}
                className={`shrink-0 rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                  resolvedActiveCodeFile === 'README.md'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                README.md
              </button>
              {visibleSvgFiles.map((asset) => {
                const fileName = asset.path.split('/').pop() || asset.path;
                const isActive = resolvedActiveCodeFile === asset.path;
                return (
                  <button
                    key={asset.path}
                    type="button"
                    title={asset.path}
                    onClick={() => setActiveCodeFile(asset.path)}
                    className={`shrink-0 rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                    }`}
                  >
                    {fileName}
                  </button>
                );
              })}
            </div>
          )}
          <div className="h-[580px] overflow-auto text-sm">
            <CodeMirror
              value={activeSvgAsset ? activeSvgAsset.content : markdown}
              height="580px"
              editable={!activeSvgAsset}
              extensions={activeSvgAsset ? [] : [markdownLang(), EditorView.lineWrapping]}
              onChange={(value) => {
                if (!activeSvgAsset) {
                  onMarkdownChange(value);
                }
              }}
              basicSetup={{
                lineNumbers: true,
                foldGutter: false,
                highlightActiveLine: true,
              }}
            />
          </div>
        </div>

        <div className={`min-w-0 ${mobileTab === 'preview' ? 'block' : 'hidden'} lg:block`}>
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2">
            <span className="font-mono text-xs font-medium text-slate-700">Preview</span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewThemeOverride('light')}
                  className={`rounded px-2 py-0.5 font-medium transition-colors ${
                    effectivePreviewTheme === 'light'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewThemeOverride('dark')}
                  className={`rounded px-2 py-0.5 font-medium transition-colors ${
                    effectivePreviewTheme === 'dark'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Dark
                </button>
              </div>
              <span className="text-[11px] text-slate-400">GitHub Preview</span>
            </div>
          </div>
          <div
            className={`github-markdown ${
              effectivePreviewTheme === 'dark' ? 'github-markdown-dark' : ''
            } h-[580px] overflow-auto p-6 transition-colors`}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, [rehypeSanitize, GITHUB_SANITIZE_SCHEMA]]}
              components={{
                td: ({
                  vAlign,
                  valign,
                  className,
                  ...props
                }: React.TdHTMLAttributes<HTMLTableCellElement> & {
                  vAlign?: string;
                  valign?: string;
                }) => {
                  const alignClass = resolveVerticalAlignClass(vAlign || valign);
                  return (
                    <td
                      {...props}
                      className={[className, alignClass].filter(Boolean).join(' ') || undefined}
                    />
                  );
                },
                th: ({
                  vAlign,
                  valign,
                  className,
                  ...props
                }: React.ThHTMLAttributes<HTMLTableCellElement> & {
                  vAlign?: string;
                  valign?: string;
                }) => {
                  const alignClass = resolveVerticalAlignClass(vAlign || valign);
                  return (
                    <th
                      {...props}
                      className={[className, alignClass].filter(Boolean).join(' ') || undefined}
                    />
                  );
                },
                img: ({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => {
                  const srcStr = typeof src === 'string' ? src : '';
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      {...props}
                      src={srcStr}
                      alt={alt || ''}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (
                          !target.dataset.avatarFallback &&
                          srcStr.includes('avatars.githubusercontent.com')
                        ) {
                          target.dataset.avatarFallback = '1';
                          target.src = `/api/readme/avatar?user=${encodeURIComponent(
                            profile.profile.login
                          )}&url=${encodeURIComponent(srcStr)}`;
                        }
                      }}
                    />
                  );
                },
              }}
            >
              {previewMarkdown}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      {/* GitHub Publish Modal */}
      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 id="publish-modal-title" className="font-display text-lg font-bold text-slate-950">
                  Publish to GitHub Profile Repository
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Commits <code className="font-mono">README.md</code> to your{' '}
                  <code className="font-mono">&lt;username&gt;/&lt;username&gt;</code> repository.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close publish dialog"
                onClick={() => setShowPublishModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!oauthConnected ? (
              <div className="mt-4 space-y-4 text-xs">
                {githubOAuthConfigured ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        1-Tap Direct Publish to{' '}
                        <code className="font-mono">
                          {publicRepoInfo?.repoName ||
                            `${profile.profile.login}/${profile.profile.login}`}
                        </code>
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700">
                        GitHub OAuth Ready
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-700">
                      Authorize with GitHub once to push{' '}
                      <code className="font-mono">README.md</code>
                      {showSvgTabs ? (
                        <>
                          {' '}
                          and all {visibleSvgFiles.length || 'generated'} SVG cards in a single
                          commit
                        </>
                      ) : null}
                      .
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={connectingOAuth}
                        onClick={handleConnectGitHubPopup}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {connectingOAuth ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {connectingOAuth
                            ? 'Waiting for GitHub Authorization...'
                            : 'Connect GitHub & Publish'}
                        </span>
                      </button>

                      {oauthUrl && (
                        <a
                          href={oauthUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={startOAuthPolling}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>Open in New Tab</span>
                          <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
                    <p className="font-semibold text-amber-950">
                      1-Tap GitHub OAuth requires server credentials
                    </p>
                    <p className="mt-1 leading-relaxed text-amber-900">
                      Add <code className="font-mono">GITHUB_CLIENT_ID</code> and{' '}
                      <code className="font-mono">GITHUB_CLIENT_SECRET</code> in server Secrets to
                      enable direct 1-tap commits. Meanwhile, use the instant export options below.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublishModal(false);
                        onOpenSetup();
                      }}
                      className="mt-2 font-semibold text-amber-950 underline underline-offset-2 hover:text-slate-950"
                    >
                      View OAuth Callback URL &amp; Setup Guide
                    </button>
                  </div>
                )}

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      Manual Export / Upload:{' '}
                      <code className="font-mono">
                        {publicRepoInfo?.repoName || `${profile.profile.login}/${profile.profile.login}`}
                      </code>
                    </span>
                    {loadingRepoInfo ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" aria-hidden="true" />
                    ) : publicRepoInfo?.repoExists ? (
                      <span className="text-[11px] font-medium text-emerald-700">
                        {publicRepoInfo.readmeExists
                          ? `README.md found (${publicRepoInfo.defaultBranch})`
                          : `Ready on ${publicRepoInfo.defaultBranch}`}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-amber-700">
                        Create profile repo first
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 leading-relaxed text-slate-600">
                    {isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle' ? (
                      <>
                        To show the full visual cards on GitHub, commit{' '}
                        <code className="font-mono">README.md</code> together with every generated{' '}
                        <code className="font-mono">
                          {customization.templateId === 'pixel-studio'
                            ? 'pixel-studio/*.svg'
                            : 'studio-assets/*.svg'}
                        </code>{' '}
                        file (either upload the extracted <code className="font-mono">.zip</code> or add each file below).
                      </>
                    ) : (
                      <>
                        Copy your pure-code <code className="font-mono">README.md</code> (zero external
                        links) to paste directly into GitHub, or download the{' '}
                        <code className="font-mono">.zip</code> artwork bundle.
                      </>
                    )}
                  </p>

                  {publicRepoInfo?.liveReadmeUsesOldAbout && isVisualShowcase && (
                    <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-950">
                      <strong>Why your profile image is missing on GitHub:</strong> your live{' '}
                      <code className="font-mono">README.md</code> on GitHub still has the old{' '}
                      <code className="font-mono">![About ...]</code> line without your avatar link.
                      Tap <strong>Copy Updated README.md</strong>, open{' '}
                      <strong>Edit README.md on GitHub</strong>, replace all text, and commit.
                    </div>
                  )}

                  {isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle' ? (
                    <>
                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyPublishAsset('README.md', markdown)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                        >
                          {copiedReadmeBundle ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedReadmeBundle ? 'Copied README.md!' : 'Copy Updated README.md'}</span>
                        </button>

                        <a
                          href={
                            publicRepoInfo?.editUrl ||
                            `https://github.com/${profile.profile.login}/${profile.profile.login}/edit/main/README.md`
                          }
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => handleCopyPublishAsset('README.md', markdown)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit README.md on GitHub</span>
                          <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          disabled={downloadingZip}
                          onClick={handleDownloadZipBundle}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                        >
                          {downloadingZip ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Download .zip</span>
                        </button>

                        <a
                          href={
                            publicRepoInfo && !publicRepoInfo.repoExists
                              ? 'https://github.com/new'
                              : `https://github.com/${profile.profile.login}/${profile.profile.login}/upload/${
                                  publicRepoInfo?.defaultBranch || 'main'
                                }`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>
                            {publicRepoInfo && !publicRepoInfo.repoExists
                              ? 'Create Repo'
                              : 'Upload Files'}
                          </span>
                          <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                        </a>
                      </div>

                      {copiedReadmeBundle && (
                        <p className="mt-2.5 text-[11px] font-medium text-emerald-700">
                          Updated README.md copied (includes your GitHub profile image link). Paste and commit it in GitHub!
                        </p>
                      )}

                      {visibleSvgFiles.length > 0 && (
                        <div className="mt-4 border-t border-slate-200 pt-3">
                          <p className="font-semibold text-slate-800">
                            Every file to commit on GitHub (tap Copy, then Open):
                          </p>
                          <ul className="mt-2 max-h-44 divide-y divide-slate-200/80 overflow-y-auto rounded-lg border border-slate-200 bg-white">
                            {[
                              { path: 'README.md', content: markdown },
                              ...visibleSvgFiles,
                            ].map((file) => {
                              const branch = publicRepoInfo?.defaultBranch || 'main';
                              const fileExistsOnGitHub =
                                file.path === 'README.md'
                                  ? Boolean(publicRepoInfo?.readmeExists)
                                  : Boolean(
                                      publicRepoInfo?.existingAssetPaths?.includes(file.path)
                                    );
                              const targetUrl =
                                file.path === 'README.md' && publicRepoInfo?.editUrl
                                  ? publicRepoInfo.editUrl
                                  : fileExistsOnGitHub
                                  ? `https://github.com/${profile.profile.login}/${profile.profile.login}/edit/${encodeURIComponent(
                                      branch
                                    )}/${file.path}`
                                  : `https://github.com/${profile.profile.login}/${profile.profile.login}/new/${encodeURIComponent(
                                      branch
                                    )}?filename=${encodeURIComponent(file.path)}`;
                              const isCopied = copiedPublishFilePath === file.path;
                              return (
                                <li
                                  key={file.path}
                                  className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                                >
                                  <span className="truncate font-mono text-slate-800">
                                    {file.path}
                                  </span>
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyPublishAsset(file.path, file.content)}
                                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                      {isCopied ? (
                                        <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                                      ) : (
                                        <Copy className="h-3 w-3" aria-hidden="true" />
                                      )}
                                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                    </button>
                                    <a
                                      href={targetUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={() => handleCopyPublishAsset(file.path, file.content)}
                                      className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 font-medium text-white hover:bg-slate-800"
                                    >
                                      <span>{fileExistsOnGitHub ? 'Edit' : 'Open'}</span>
                                      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                    </a>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <a
                        href={
                          publicRepoInfo?.editUrl ||
                          `https://github.com/${profile.profile.login}/${profile.profile.login}/edit/main/README.md`
                        }
                        target="_blank"
                        rel="noreferrer"
                        onClick={handleCopyForPublish}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {publicRepoInfo && !publicRepoInfo.repoExists
                            ? 'Copy Pure-Code & Create Repo'
                            : 'Copy Pure-Code & Open Editor'}
                        </span>
                        <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                      </a>

                      {isVisualShowcase && (
                        <button
                          type="button"
                          disabled={downloadingZip}
                          onClick={handleDownloadZipBundle}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                        >
                          {downloadingZip ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Download Artwork (.zip)</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleDownloadMarkdown}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>README.md</span>
                      </button>
                    </div>
                  )}

                  {copiedForPublish && (
                    <p className="mt-2.5 text-[11px] font-medium text-emerald-700">
                      Single-file ASCII README copied to clipboard (zero external links) — paste it in the GitHub editor tab and click Commit changes.
                    </p>
                  )}
                </div>

                {publishError && (
                  <p role="alert" className="font-semibold text-red-600">
                    {publishError}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span>
                    Connected as <strong className="font-mono">@{oauthLogin}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleDisconnectGitHub}
                    className="font-medium text-slate-600 hover:text-red-600"
                  >
                    Disconnect
                  </button>
                </div>

                {checkingPublish ? (
                  <p className="flex items-center gap-2 text-slate-600">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Inspecting {oauthLogin}/{oauthLogin}...
                  </p>
                ) : publishCheck ? (
                  <div className="space-y-3 border-b border-slate-200 pb-4">
                    <p className="font-semibold text-slate-900">
                      Target Repository: <code className="font-mono">{publishCheck.repoName}</code>
                    </p>
                    {!publishCheck.repoExists ? (
                      <label className="flex items-center gap-2 text-slate-700">
                        <input
                          type="checkbox"
                          checked={createRepoIfMissing}
                          onChange={(e) => setCreateRepoIfMissing(e.target.checked)}
                        />
                        Create public repository {publishCheck.repoName} automatically
                      </label>
                    ) : publishCheck.readmeExists ? (
                      <div className="space-y-2">
                        <p className="font-semibold text-amber-800">
                          Existing README.md detected.
                        </p>
                        {publishCheck.existingPreview && (
                          <pre className="max-h-28 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] text-slate-700">
                            {publishCheck.existingPreview}
                          </pre>
                        )}
                        <label className="flex items-center gap-2 font-semibold text-slate-900">
                          <input
                            type="checkbox"
                            checked={confirmOverwrite}
                            onChange={(e) => setConfirmOverwrite(e.target.checked)}
                          />
                          Confirm replacing existing README.md in {publishCheck.repoName}
                        </label>
                      </div>
                    ) : (
                      <p className="text-emerald-700">
                        Repository exists and has no README.md yet. Ready to commit.
                      </p>
                    )}
                  </div>
                ) : null}

                <div>
                  <label htmlFor="commit-msg-input" className="block font-medium text-slate-700">
                    Commit Message
                  </label>
                  <input
                    id="commit-msg-input"
                    type="text"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900"
                  />
                </div>

                {publishError && (
                  <p role="alert" className="font-semibold text-red-600">
                    {publishError}
                  </p>
                )}

                {publishResult && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 font-medium text-emerald-800">
                    Published{' '}
                    {publishResult.filesCommitted
                      ? `${publishResult.filesCommitted} file${publishResult.filesCommitted === 1 ? '' : 's'} `
                      : ''}
                    in one commit!{' '}
                    <a
                      href={publishResult.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      View README.md on GitHub
                    </a>
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPublishModal(false)}
                    className="h-9 rounded-lg border border-slate-300 px-4 font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={
                      publishing ||
                      checkingPublish ||
                      Boolean(publishCheck?.readmeExists && !confirmOverwrite) ||
                      Boolean(publishCheck && !publishCheck.repoExists && !createRepoIfMissing)
                    }
                    onClick={handlePublishReadme}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {publishing && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                    {showSvgTabs ? 'Publish README & SVGs' : 'Publish README.md'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
