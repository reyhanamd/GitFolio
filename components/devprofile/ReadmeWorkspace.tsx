'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { markdown as markdownLang } from '@codemirror/lang-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Code2,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FolderArchive,
  FolderGit2,
  Github,
  History,
  LayoutGrid,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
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
import { VISUAL_THEME_CATALOG } from '@/lib/devprofile/visual-themes.catalog';
import { getThemeUiProfile } from '@/lib/devprofile/ui-theme';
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

const FEATURED_WORKSPACE_THEME_IDS = new Set([
  'anime-naruto-shinobi',
  'anime-obito-moon',
  'anime-baki-arena',
  'anime-gojo-void',
  'fight-gojo-sukuna',
  'fight-naruto-sasuke',
  'fight-luffy-gear5',
  'fight-goku-jiren',
  'cartoon-oggy-house',
  'cartoon-tom-jerry',
  'cartoon-ben10-omnitrix',
  'cartoon-spongebob-reef',
  'marvel-ironman-thanos',
  'marvel-spiderman-swing',
  'marvel-cap-mjolnir',
  'marvel-deadpool-wolverine',
  'anime-flame-slayer',
  'anime-shadow-monarch',
  'pixel-studio',
  'pixel-observatory',
  'pixel-tokyo',
  'pixel-orbital',
  'showcase-gradient',
  'wow-ascii',
  'contribution-city',
  'repo-galaxy',
  'commit-matrix',
  'bento-dark',
  'retro-crt',
]);

const WORKSPACE_UNIVERSE_TABS = [
  { id: 'featured', label: 'Featured Mix' },
  { id: 'anime-fights', label: 'Anime Fights' },
  { id: 'cartoon-studio', label: 'Cartoons' },
  { id: 'marvel-studio', label: 'Marvel' },
  { id: 'anime-studio', label: 'Anime Heroes' },
  { id: 'pixel-arcade', label: 'Pixel Studio' },
] as const;

type WorkspaceUniverseTab = (typeof WORKSPACE_UNIVERSE_TABS)[number]['id'];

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
    img: ['src', 'alt', 'width', 'height', 'title', 'align'],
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

type WorkspaceSubpage = 'customize' | 'projects' | 'history' | 'publish';

function isWorkspaceSubpage(value: unknown): value is WorkspaceSubpage {
  return (
    value === 'customize' ||
    value === 'projects' ||
    value === 'history' ||
    value === 'publish'
  );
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
  isStreamingAi?: boolean;
  streamingStageLabel?: string | null;
  streamChars?: number;
  onMarkdownChange: (next: string) => void;
  onCustomizationChange: (next: ReadmeCustomization) => Promise<void>;
  onRegenerateFull: () => Promise<void>;
  onRestoreRecord: (record: ReadmeGenerationRecord) => void;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenSetup: () => void;
  onBack?: () => void;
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
  isStreamingAi = false,
  streamingStageLabel = null,
  streamChars = 0,
  onMarkdownChange,
  onCustomizationChange,
  onRegenerateFull,
  onRestoreRecord,
  onDeleteRecord,
  onOpenSetup,
  onBack,
}: ReadmeWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('preview');
  const [workspaceLayout, setWorkspaceLayout] = useState<'split' | 'preview' | 'editor'>('split');
  const [previewThemeOverride, setPreviewThemeOverride] = useState<'light' | 'dark' | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadedZipJustNow, setDownloadedZipJustNow] = useState(false);
  const [activeSubpage, setActiveSubpage] = useState<WorkspaceSubpage | null>(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [showGallery, setShowGallery] = useState(false);
  const [showMobileThemes, setShowMobileThemes] = useState(false);
  const [workspaceThemeTab, setWorkspaceThemeTab] = useState<WorkspaceUniverseTab>('featured');
  const [publishTab, setPublishTab] = useState<'manual' | 'oauth'>(
    githubOAuthConfigured ? 'oauth' : 'manual'
  );
  const [isRecompiling, setIsRecompiling] = useState(false);
  const [isRegeneratingAll, setIsRegeneratingAll] = useState(false);
  const [regeneratedJustNow, setRegeneratedJustNow] = useState(false);

  const hasCustomOptions =
    customization.tone !== 'professional' ||
    customization.maxFeaturedProjects !== 4 ||
    customization.stickerStyle !== 'for-the-badge' ||
    customization.decorationStyle !== 'expressive' ||
    !customization.showTechStickers ||
    !customization.showStatStickers ||
    !customization.showStats ||
    !customization.showLanguages ||
    !customization.showCurrentFocus ||
    !customization.includeVerificationNote;

  const openSubpage = useCallback((subpage: WorkspaceSubpage) => {
    setActiveSubpage(subpage);
    if (typeof window === 'undefined') return;
    const current = (window.history.state || {}) as { appView?: string; subpage?: string };
    if (isWorkspaceSubpage(current.subpage)) {
      window.history.replaceState({ appView: 'workspace', subpage }, '');
    } else {
      window.history.pushState({ appView: 'workspace', subpage }, '');
    }
  }, []);

  const closeSubpage = useCallback(() => {
    setActiveSubpage(null);
    if (typeof window === 'undefined') return;
    const current = (window.history.state || {}) as { subpage?: string };
    if (isWorkspaceSubpage(current.subpage)) {
      window.history.back();
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = (event: PopStateEvent) => {
      const st = (event.state || {}) as { appView?: string; subpage?: string };
      if (st.appView === 'workspace') {
        setActiveSubpage(isWorkspaceSubpage(st.subpage) ? st.subpage : null);
      } else {
        setActiveSubpage(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!activeSubpage) return;
    const scrollY = window.scrollY;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPosition = bodyEl.style.position;
    const prevBodyTop = bodyEl.style.top;
    const prevBodyLeft = bodyEl.style.left;
    const prevBodyRight = bodyEl.style.right;
    const prevBodyWidth = bodyEl.style.width;

    htmlEl.style.overflow = 'hidden';
    htmlEl.style.overscrollBehavior = 'none';
    bodyEl.style.overflow = 'hidden';
    bodyEl.style.position = 'fixed';
    bodyEl.style.top = `-${scrollY}px`;
    bodyEl.style.left = '0';
    bodyEl.style.right = '0';
    bodyEl.style.width = '100%';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSubpage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.position = prevBodyPosition;
      bodyEl.style.top = prevBodyTop;
      bodyEl.style.left = prevBodyLeft;
      bodyEl.style.right = prevBodyRight;
      bodyEl.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [activeSubpage, closeSubpage]);

  const selectedProjectNames = useMemo(
    () => customization.selectedProjectNames ?? [],
    [customization.selectedProjectNames]
  );
  const selectedProjectSet = useMemo(
    () => new Set(selectedProjectNames.map((n) => n.toLowerCase())),
    [selectedProjectNames]
  );
  const availableRepos = useMemo(() => {
    if (profile.all_repositories_summary.length > 0) {
      return profile.all_repositories_summary;
    }
    return profile.featured_projects.map((p) => ({
      name: p.name,
      full_name: p.full_name,
      html_url: p.html_url,
      description: p.description,
      stars: p.stargazers_count,
      forks: p.forks_count,
      language: p.primary_language,
      fork: p.fork,
      archived: p.archived,
      category: p.category,
      total_score: p.ranking.total_score,
    }));
  }, [profile.all_repositories_summary, profile.featured_projects]);

  const filteredRepos = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return availableRepos;
    return availableRepos.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.language || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    );
  }, [availableRepos, projectSearch]);

  const handleToggleProject = async (repoName: string) => {
    const key = repoName.toLowerCase();
    const next = selectedProjectSet.has(key)
      ? selectedProjectNames.filter((n) => n.toLowerCase() !== key)
      : selectedProjectNames.length >= 6
      ? selectedProjectNames
      : [...selectedProjectNames, repoName];
    if (next === selectedProjectNames) return;
    setIsRecompiling(true);
    try {
      await onCustomizationChange({ ...customization, selectedProjectNames: next });
    } finally {
      setIsRecompiling(false);
    }
  };

  const handleMoveProject = async (repoName: string, direction: -1 | 1) => {
    const idx = selectedProjectNames.findIndex(
      (n) => n.toLowerCase() === repoName.toLowerCase()
    );
    if (idx < 0) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= selectedProjectNames.length) return;
    const next = [...selectedProjectNames];
    const tmp = next[idx];
    next[idx] = next[swapIdx];
    next[swapIdx] = tmp;
    setIsRecompiling(true);
    try {
      await onCustomizationChange({ ...customization, selectedProjectNames: next });
    } finally {
      setIsRecompiling(false);
    }
  };

  const handleResetAutoProjects = async () => {
    if (selectedProjectNames.length === 0) return;
    setIsRecompiling(true);
    try {
      await onCustomizationChange({ ...customization, selectedProjectNames: [] });
    } finally {
      setIsRecompiling(false);
    }
  };

  const isVisualShowcase = isVisualShowcaseTemplate(customization.templateId);
  const activeTemplateMeta =
    README_TEMPLATES.find((t) => t.id === customization.templateId) || README_TEMPLATES[0];
  const uiProfile = useMemo(
    () => getThemeUiProfile(customization.templateId),
    [customization.templateId]
  );

  const effectivePreviewTheme: 'light' | 'dark' =
    previewThemeOverride ?? (isVisualShowcase ? 'dark' : 'light');

  const showSvgTabs = isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle';
  const [generatedSvgFiles, setGeneratedSvgFiles] = useState<
    Array<{ path: string; content: string }>
  >([]);
  const [loadingSvgFiles, setLoadingSvgFiles] = useState(false);
  const [activeCodeFile, setActiveCodeFile] = useState<string>('README.md');
  const [copiedActiveFile, setCopiedActiveFile] = useState(false);

  const svgBundlePayload = useMemo(
    () => JSON.stringify({ profile, aiOutput, customization }),
    [profile, aiOutput, customization]
  );

  useEffect(() => {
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

  const visibleSvgFiles = useMemo(() => generatedSvgFiles, [generatedSvgFiles]);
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
    const byFilename: Record<string, string> = {};
    for (const [relPath, apiUrl] of Object.entries(pixelPreviewMap)) {
      rendered = rendered.replaceAll(relPath, apiUrl);
      const fname = relPath.split('/').pop();
      if (fname) byFilename[fname.toLowerCase()] = apiUrl;
    }
    rendered = rendered.replace(
      /(?:\.\/)?(?:pixel-studio|studio-assets)\/(room|hero|about|stats|stack|activity|project-\d+)\.svg/gi,
      (full, stem: string) => {
        const fname = `${stem.toLowerCase()}.svg`;
        if (byFilename[fname]) return byFilename[fname];
        if (fname === 'room.svg' && byFilename['hero.svg']) return byFilename['hero.svg'];
        if (fname === 'hero.svg' && byFilename['room.svg']) return byFilename['room.svg'];
        return full;
      }
    );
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
    autoUpdateConfigured?: boolean;
    autoUpdateMode?: 'single-workflow' | 'svg-script' | 'none';
    autoUpdateBroken?: boolean;
    autoUpdateOutdated?: boolean;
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
      !/<table>[\s\S]*?(?:pixel-studio|studio-assets)\/about\.svg[\s\S]*?<\/table>/i.test(markdown) &&
      /<p>\s*<img src="\.\/(pixel-studio|studio-assets)\/about\.svg"[\s\S]*?<\/p>|!\[About [^\]]*\]\(\.\/(pixel-studio|studio-assets)\/about\.svg\)|<a\b[^>]*>\s*<img\s+src="\.\/(pixel-studio|studio-assets)\/about\.svg"[^>]*>\s*<\/a>/i.test(
        markdown
      )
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
      setDownloadedZipJustNow(true);
      setTimeout(() => setDownloadedZipJustNow(false), 2400);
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
      ? activeSvgAsset.path.endsWith('.yml')
        ? 'text/yaml;charset=utf-8'
        : activeSvgAsset.path.endsWith('.mjs')
        ? 'application/javascript;charset=utf-8'
        : 'image/svg+xml;charset=utf-8'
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
    openSubpage('publish');
    setPublishTab(oauthConnected || githubOAuthConfigured ? 'oauth' : 'manual');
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
    <section className="mx-auto max-w-[1280px] px-3.5 py-4 sm:px-6 sm:py-8">
      {/* Theme-Synced Studio Header & Toolbar */}
      <div className="rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-3.5 shadow-sm transition-colors sm:p-5">
        <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-center lg:gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Back to Profile Intelligence"
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-2.5 text-xs font-medium text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] active:scale-[0.98] sm:h-8"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <h1 className="font-display text-lg font-bold text-[var(--studio-ink)] sm:text-xl">
                {uiProfile.env.worldLabel} —{' '}
                <span className="font-mono text-[var(--studio-accent)]">
                  @{profile.profile.login}
                </span>
              </h1>
              <span className="hidden text-xs text-[var(--studio-muted)] sm:inline">
                {sourceMode === 'nvidia-ai' ? 'AI Generated & Arranged' : 'Quick Draft'}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-xs text-[var(--studio-muted)] sm:line-clamp-none">
              {uiProfile.env.heroSubtitle} · Edit Markdown, switch themes, or publish to GitHub.
            </p>
          </div>

          <div
            role="toolbar"
            aria-label="Workspace actions"
            className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center"
          >
            <div className="no-scrollbar -mx-3.5 flex items-center gap-1.5 overflow-x-auto px-3.5 pb-0.5 sm:mx-0 sm:px-0 lg:flex-wrap lg:overflow-visible lg:pb-0">
            <button
              type="button"
              onClick={() =>
                activeSubpage === 'customize' ? closeSubpage() : openSubpage('customize')
              }
              aria-expanded={activeSubpage === 'customize'}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                activeSubpage === 'customize' || hasCustomOptions
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Customize</span>
            </button>

            <button
              type="button"
              onClick={() =>
                activeSubpage === 'projects' ? closeSubpage() : openSubpage('projects')
              }
              aria-expanded={activeSubpage === 'projects'}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                activeSubpage === 'projects' || selectedProjectNames.length > 0
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]'
              }`}
            >
              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {selectedProjectNames.length > 0
                  ? `Projects (${selectedProjectNames.length}/6)`
                  : 'Select Projects'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                activeSubpage === 'history' ? closeSubpage() : openSubpage('history')
              }
              aria-expanded={activeSubpage === 'history'}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                activeSubpage === 'history'
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]'
              }`}
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">History ({historyItems.length})</span>
            </button>

            <button
              type="button"
              disabled={isRegeneratingAll}
              onClick={async () => {
                setIsRegeneratingAll(true);
                setRegeneratedJustNow(false);
                try {
                  await onRegenerateFull();
                  setRegeneratedJustNow(true);
                  setTimeout(() => setRegeneratedJustNow(false), 2200);
                } finally {
                  setIsRegeneratingAll(false);
                }
              }}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] disabled:cursor-wait ${
                isRegeneratingAll
                  ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                  : regeneratedJustNow
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]'
              }`}
            >
              {isRegeneratingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : regeneratedJustNow ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isRegeneratingAll
                  ? 'Regenerating...'
                  : regeneratedJustNow
                  ? 'Regenerated!'
                  : 'Regenerate'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                copied
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)]'
              }`}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            </div>

            <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center">
            <button
              type="button"
              disabled={downloadingZip}
              onClick={handleDownloadZipBundle}
              className={`inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--studio-border-soft)] px-3 text-xs font-semibold shadow-xs transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] disabled:cursor-wait sm:h-10 sm:px-4 ${
                downloadingZip
                  ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                  : downloadedZipJustNow
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[var(--studio-ink)] text-[var(--studio-bg)] hover:opacity-90'
              }`}
            >
              {downloadingZip ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : downloadedZipJustNow ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {downloadingZip
                  ? 'Preparing...'
                  : downloadedZipJustNow
                  ? 'Downloaded!'
                  : 'Download .zip'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                activeSubpage === 'publish' ? closeSubpage() : handleOpenPublishModal()
              }
              aria-expanded={activeSubpage === 'publish'}
              className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--studio-accent)] bg-[var(--studio-accent)] px-3 text-xs font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[var(--studio-accent-hover)] active:scale-[0.98] sm:h-10 sm:px-4"
            >
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish GitHub</span>
            </button>
            </div>
          </div>
        </div>

        {/* Anime & Visual Style Selector */}
        <div className="mt-4 border-t border-[var(--studio-border-soft)] pt-3.5 sm:mt-5 sm:pt-4">
          {isStreamingAi && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-alt)] px-3 py-2 text-xs text-[var(--studio-ink)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--studio-accent)]" aria-hidden="true" />
              <span className="font-medium">
                {streamingStageLabel || 'Streaming AI narrative & layout polish...'}
              </span>
              {streamChars > 0 && (
                <span className="font-mono text-[11px] text-[var(--studio-accent)] tabular-nums">
                  ({streamChars} chars received)
                </span>
              )}
            </div>
          )}

          {/* Compact Mobile Theme Bar */}
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setShowMobileThemes((v) => !v)}
              aria-expanded={showMobileThemes}
              className="inline-flex h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-ink)]"
            >
              <span className="truncate">
                Theme: {activeTemplateMeta.name}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[var(--studio-muted)] transition-transform duration-150 ${
                  showMobileThemes ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <Link
              href={`/templates?user=${encodeURIComponent(
                profile.profile.login
              )}&template=${encodeURIComponent(customization.templateId)}`}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-semibold text-[var(--studio-ink)]"
            >
              <span>All {VISUAL_THEME_CATALOG.length}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className={`${showMobileThemes ? 'mt-3 block' : 'hidden'} lg:block`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--studio-ink)]">
                Anime &amp; Visual Themes ({VISUAL_THEME_CATALOG.length})
              </span>
              <span className="hidden text-[11px] text-[var(--studio-muted)] sm:inline">· {activeTemplateMeta.description}</span>
            </div>
            <div className="flex items-center gap-2">
              {isRecompiling && (
                <span className="text-xs font-medium text-[var(--studio-accent)]">
                  Updating layout...
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowGallery((v) => !v)}
                aria-expanded={showGallery}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showGallery ? 'Hide Previews' : 'Preview Featured'}</span>
              </button>
              <Link
                href={`/templates?user=${encodeURIComponent(
                  profile.profile.login
                )}&template=${encodeURIComponent(customization.templateId)}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--studio-ink)] shadow-xs transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-accent)] hover:text-[var(--studio-accent-fg)]"
              >
                <span>View More (All {VISUAL_THEME_CATALOG.length})</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {WORKSPACE_UNIVERSE_TABS.map((tab) => {
              const isTabActive = workspaceThemeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWorkspaceThemeTab(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    isTabActive
                      ? 'border-[var(--studio-border)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                      : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {README_TEMPLATES.filter((tpl) => {
              if (tpl.category !== 'visual') return false;
              if (workspaceThemeTab === 'featured') {
                return FEATURED_WORKSPACE_THEME_IDS.has(tpl.id) || customization.templateId === tpl.id;
              }
              return tpl.family === workspaceThemeTab;
            }).map((tpl) => {
              const active = customization.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  onClick={() => handleTemplateSelect(tpl.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                      : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)] hover:border-[var(--studio-border)]'
                  }`}
                >
                  <span>{tpl.name}</span>
                  <span
                    className={`text-[10px] ${
                      active ? 'opacity-85' : 'text-[var(--studio-muted)]'
                    }`}
                  >
                    {tpl.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {showGallery && (
            <div className="mt-4 border-t border-[var(--studio-border-soft)] pt-4">
              <VisualThemeGallery
                profile={profile}
                selectedTemplateId={customization.templateId}
                onSelectTemplate={(id) => {
                  handleTemplateSelect(id);
                }}
                compact
                maxItems={8}
                showViewMore
                viewMoreHref={`/templates?user=${encodeURIComponent(
                  profile.profile.login
                )}&template=${encodeURIComponent(customization.templateId)}`}
              />
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold text-[var(--studio-muted)]">
              Markdown Layouts:
            </span>
            {README_TEMPLATES.filter((tpl) => tpl.category === 'markdown').map((tpl) => {
              const active = customization.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  onClick={() => handleTemplateSelect(tpl.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                      : 'text-[var(--studio-muted)] hover:bg-[var(--studio-surface-alt)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  {tpl.name}
                </button>
              );
            })}
          </div>

          {isVisualShowcase && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--studio-border-soft)] pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--studio-muted)]">Code Mode:</span>
                <button
                  type="button"
                  onClick={() => handlePixelDeliveryChange('svg-bundle')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    customization.pixelDeliveryMode !== 'inline-code'
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                      : 'bg-[var(--studio-surface-alt)] text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  SVG Artwork + README.md (Exact Visual)
                </button>
                <button
                  type="button"
                  onClick={() => handlePixelDeliveryChange('inline-code')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    customization.pixelDeliveryMode === 'inline-code'
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                      : 'bg-[var(--studio-surface-alt)] text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  Single-File ASCII (Paste Only)
                </button>
              </div>
              <span className="text-[11px] text-[var(--studio-muted)]">
                {customization.pixelDeliveryMode === 'inline-code'
                  ? '100% single-file Markdown & ASCII code — paste README.md directly into GitHub with no extra files.'
                  : `All ${
                      customization.templateId === 'pixel-studio' ? 'pixel-studio/' : 'studio-assets/'
                    } SVG artwork files are generated in code below (zero external links). Upload them with README.md so every card renders on GitHub.`}
              </span>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Section Regeneration Strip */}
      <div className="flex flex-col justify-between gap-2.5 border-b border-[var(--studio-border-soft)] py-3 lg:flex-row lg:items-center lg:py-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-2">
            <label htmlFor="section-select" className="shrink-0 text-xs font-semibold text-[var(--studio-ink)]">
              Refine:
            </label>
            <select
              id="section-select"
              value={selectedSectionIdx}
              onChange={(e) => setSelectedSectionIdx(Number(e.target.value))}
              className="h-10 min-w-0 flex-1 rounded-md border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2.5 text-base text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none sm:h-8 sm:flex-none sm:px-2 sm:text-xs"
            >
              {sections.map((sec, idx) => (
                <option key={`${sec.lineNumber}-${sec.key}`} value={idx}>
                  {sec.heading}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={sectionInstruction}
              onChange={(e) => setSectionInstruction(e.target.value)}
              placeholder="Instruction (e.g. make tighter)"
              aria-label="Section regeneration instruction"
              className="h-10 min-w-0 flex-1 rounded-md border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2.5 text-base text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] focus:border-[var(--studio-accent)] focus:outline-none sm:h-8 sm:w-56 sm:flex-none sm:text-xs"
            />
            <button
              type="button"
              disabled={isRegeneratingSection || sections.length === 0}
              onClick={handleRegenerateSection}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] hover:bg-[var(--studio-surface-alt)] disabled:opacity-50 sm:h-8"
            >
              {isRegeneratingSection && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
              <span>Rewrite</span>
            </button>
          </div>
          {sectionStatus && (
            <span className="text-xs font-medium text-[var(--studio-accent)]">{sectionStatus}</span>
          )}
        </div>

        <div className="text-xs text-[var(--studio-muted)] tabular-nums">
          {validation.errors.length > 0 ? (
            <span className="font-semibold text-red-500">{validation.errors[0]}</span>
          ) : validation.warnings.length > 0 || aiWarnings.length > 0 ? (
            <span className="text-amber-500">{aiWarnings[0] || validation.warnings[0]}</span>
          ) : (
            <span className="font-medium text-emerald-500">
              Valid Markdown · {markdown.split('\n').length} lines
            </span>
          )}
        </div>
      </div>

      {/* Workspace View Switcher (Desktop Split / Full Preview / Code Editor + Mobile Tabs) */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 sm:mt-4">
        <div
          className="grid flex-1 grid-cols-2 gap-1 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-1 lg:hidden"
          role="tablist"
          aria-label="Workspace view tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'editor'}
            onClick={() => setMobileTab('editor')}
            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mobileTab === 'editor'
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Code Editor</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'preview'}
            onClick={() => setMobileTab('preview')}
            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mobileTab === 'preview'
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-xs'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub Preview</span>
          </button>
        </div>

        <div
          className="hidden items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-1 lg:inline-flex"
          role="tablist"
          aria-label="Workspace layout mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workspaceLayout === 'split'}
            onClick={() => setWorkspaceLayout('split')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              workspaceLayout === 'split'
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Split View</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspaceLayout === 'preview'}
            onClick={() => setWorkspaceLayout('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              workspaceLayout === 'preview'
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Full Preview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspaceLayout === 'editor'}
            onClick={() => setWorkspaceLayout('editor')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              workspaceLayout === 'editor'
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Code Editor</span>
          </button>
        </div>
      </div>

      {/* Unified Anime Cel Split Editor & Live Preview */}
      <div
        className={`mt-4 grid overflow-hidden rounded-2xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] shadow-sm ${
          workspaceLayout === 'split'
            ? 'lg:grid-cols-2 lg:divide-x lg:divide-[var(--studio-border-soft)]'
            : 'lg:grid-cols-1'
        }`}
      >
        <div
          className={`min-w-0 ${mobileTab === 'editor' ? 'block' : 'hidden'} ${
            workspaceLayout === 'preview' ? 'lg:hidden' : 'lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--studio-ink)]">
                {resolvedActiveCodeFile}
              </span>
              {loadingSvgFiles && (
                <Loader2 className="h-3 w-3 animate-spin text-[var(--studio-accent)]" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyActiveFile}
                className="inline-flex items-center gap-1 rounded border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
              >
                {copiedActiveFile ? (
                  <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{copiedActiveFile ? 'Copied' : 'Copy File'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadActiveFile}
                title={`Download ${activeSvgAsset ? activeSvgAsset.path.split('/').pop() : 'README.md'}`}
                className="inline-flex items-center gap-1 rounded border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Download</span>
              </button>
              <span className="text-[11px] text-[var(--studio-muted)]">
                {activeSvgAsset
                  ? activeSvgAsset.path.endsWith('.yml')
                    ? 'Workflow YAML'
                    : activeSvgAsset.path.endsWith('.mjs')
                    ? 'Node.js'
                    : 'SVG'
                  : 'Markdown'}
              </span>
            </div>
          </div>
          {visibleSvgFiles.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 py-1.5">
              <button
                type="button"
                onClick={() => setActiveCodeFile('README.md')}
                className={`shrink-0 rounded px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  resolvedActiveCodeFile === 'README.md'
                    ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                    : 'text-[var(--studio-muted)] hover:bg-[var(--studio-surface)] hover:text-[var(--studio-ink)]'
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
                    className={`shrink-0 rounded px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                        : 'text-[var(--studio-muted)] hover:bg-[var(--studio-surface)] hover:text-[var(--studio-ink)]'
                    }`}
                  >
                    {fileName}
                  </button>
                );
              })}
            </div>
          )}
          <div className="h-[62dvh] min-h-[360px] overflow-auto text-sm lg:h-[720px]">
            <CodeMirror
              value={activeSvgAsset ? activeSvgAsset.content : markdown}
              height="100%"
              theme={
                uiProfile.env.uiMode === 'dark' || effectivePreviewTheme === 'dark'
                  ? 'dark'
                  : 'light'
              }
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

        <div
          className={`min-w-0 ${mobileTab === 'preview' ? 'block' : 'hidden'} ${
            workspaceLayout === 'editor' ? 'lg:hidden' : 'lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-4 py-2">
            <span className="font-mono text-xs font-semibold text-[var(--studio-ink)]">Preview</span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-md border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewThemeOverride('light')}
                  className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                    effectivePreviewTheme === 'light'
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                      : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewThemeOverride('dark')}
                  className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                    effectivePreviewTheme === 'dark'
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                      : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                  }`}
                >
                  {isVisualShowcase ? 'Theme' : 'Dark'}
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  setWorkspaceLayout((prev) => (prev === 'preview' ? 'split' : 'preview'))
                }
                title={
                  workspaceLayout === 'preview'
                    ? 'Switch to split editor and preview'
                    : 'Expand full GitHub README preview'
                }
                className="hidden items-center gap-1 rounded border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] lg:inline-flex"
              >
                {workspaceLayout === 'preview' ? (
                  <>
                    <Minimize2 className="h-3 w-3" aria-hidden="true" />
                    <span>Split</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" aria-hidden="true" />
                    <span>Expand</span>
                  </>
                )}
              </button>
              <span className="max-w-[155px] truncate text-[11px] font-medium text-[var(--studio-muted)] sm:max-w-none">
                {uiProfile.env.worldLabel}
              </span>
            </div>
          </div>
          <div
            className={`github-markdown ${
              effectivePreviewTheme === 'dark'
                ? isVisualShowcase
                  ? 'github-markdown-dark github-markdown-themed'
                  : 'github-markdown-dark'
                : ''
            } ${
              workspaceLayout === 'preview'
                ? 'min-h-[420px] p-3.5 sm:p-8 lg:min-h-[720px]'
                : 'p-3.5 sm:p-6 lg:h-[720px] lg:overflow-auto'
            } transition-colors`}
          >
            <div className={workspaceLayout === 'preview' ? 'mx-auto w-full max-w-[900px]' : 'w-full'}>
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
                  const rawSrc = typeof src === 'string' ? src : '';
                  const isGitHubAvatar = /^https:\/\/avatars\.githubusercontent\.com\//i.test(
                    rawSrc.trim()
                  );
                  const proxiedSrc = isGitHubAvatar
                    ? `/api/readme/avatar?user=${encodeURIComponent(
                        profile.profile.login
                      )}&url=${encodeURIComponent(rawSrc)}`
                    : rawSrc;
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      {...props}
                      src={proxiedSrc}
                      alt={alt || ''}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (isGitHubAvatar && !target.dataset.avatarFallback) {
                          target.dataset.avatarFallback = '1';
                          target.src = rawSrc;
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
      </div>

      {/* Unified Subpage Modal Sheets (Background Locked + Back Button Aware) */}
      <AnimatePresence>
        {activeSubpage && (
          <motion.div
            key={activeSubpage}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`subpage-title-${activeSubpage}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeSubpage();
            }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.99 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`flex w-full flex-col overflow-hidden bg-[var(--studio-bg)] sm:rounded-2xl sm:border sm:border-[var(--studio-border-soft)] sm:shadow-xl ${
                activeSubpage === 'projects' || activeSubpage === 'publish'
                  ? 'max-h-[92dvh] rounded-t-2xl sm:max-h-[88dvh] sm:max-w-2xl'
                  : 'max-h-[90dvh] rounded-t-2xl sm:max-h-[86dvh] sm:max-w-xl'
              }`}
            >
              {/* Mobile Bottom-Sheet Drag Handle */}
              <div
                className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[var(--studio-border-soft)] sm:hidden"
                aria-hidden="true"
              />
              {/* Sticky Subpage Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-4 py-3 sm:px-6 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeSubpage}
                    aria-label="Go back to workspace"
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-2.5 text-xs font-semibold text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-accent)] hover:text-[var(--studio-accent-fg)] active:scale-[0.98]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                  <div className="min-w-0">
                    <h2
                      id={`subpage-title-${activeSubpage}`}
                      className="truncate font-display text-base font-bold text-[var(--studio-ink)]"
                    >
                      {activeSubpage === 'customize' && 'Customize README Layout'}
                      {activeSubpage === 'projects' && 'Select Featured Projects'}
                      {activeSubpage === 'history' && 'Saved README History'}
                      {activeSubpage === 'publish' && 'Publish to GitHub'}
                    </h2>
                    <p className="truncate text-[11px] text-[var(--studio-muted)]">
                      {activeSubpage === 'customize' &&
                        'Adjust tone, badges, project limit, and visible sections live.'}
                      {activeSubpage === 'projects' &&
                        (selectedProjectNames.length > 0
                          ? `${selectedProjectNames.length} of 6 custom projects selected`
                          : `Auto-selecting top ${customization.maxFeaturedProjects} ranked repositories`)}
                      {activeSubpage === 'history' &&
                        `${historyItems.length} saved ${historyItems.length === 1 ? 'snapshot' : 'snapshots'} available to restore`}
                      {activeSubpage === 'publish' &&
                        `${
                          publicRepoInfo?.repoName ||
                          `${profile.profile.login}/${profile.profile.login}`
                        } · ${publicRepoInfo?.defaultBranch || 'main'}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close panel"
                  onClick={closeSubpage}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--studio-muted)] transition-colors hover:bg-[var(--studio-surface-alt)] hover:text-[var(--studio-accent)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Subpage Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain bg-[var(--studio-bg)] px-4 py-5 sm:px-6">
                {activeSubpage === 'customize' && (
                  <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="tone-select"
                          className="block text-xs font-semibold text-[var(--studio-ink)]"
                        >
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
                          className="mt-1.5 h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none"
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
                          className="block text-xs font-semibold text-[var(--studio-ink)]"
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
                          className="mt-1.5 h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none"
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
                          className="block text-xs font-semibold text-[var(--studio-ink)]"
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
                          className="mt-1.5 h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none disabled:opacity-50"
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
                          className="block text-xs font-semibold text-[var(--studio-ink)]"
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
                          className="mt-1.5 h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none"
                        >
                          <option value="minimal">Minimal Clean</option>
                          <option value="expressive">Expressive Icons</option>
                          <option value="genz">Creative Bars</option>
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-[var(--studio-border-soft)] pt-5">
                      <p className="text-xs font-semibold text-[var(--studio-ink)]">
                        Visible Sections &amp; Elements
                      </p>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {[
                          {
                            key: 'showTechStickers' as const,
                            label: 'Include Language Badges',
                            checked: customization.showTechStickers,
                          },
                          {
                            key: 'showStatStickers' as const,
                            label: 'Include Stat Badges',
                            checked: customization.showStatStickers,
                          },
                          {
                            key: 'showStats' as const,
                            label: 'Include Repository Metrics',
                            checked: customization.showStats,
                          },
                          {
                            key: 'showLanguages' as const,
                            label: 'Include Language Breakdown',
                            checked: customization.showLanguages,
                          },
                          {
                            key: 'showCurrentFocus' as const,
                            label: 'Include Focus & Interests',
                            checked: customization.showCurrentFocus,
                          },
                          {
                            key: 'includeVerificationNote' as const,
                            label: 'Include Footer Note',
                            checked: customization.includeVerificationNote,
                          },
                        ].map((item) => (
                          <label
                            key={item.key}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                              item.checked
                                ? 'border-[var(--studio-border)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)]'
                                : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)]'
                            }`}
                          >
                            <span>{item.label}</span>
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={(e) =>
                                onCustomizationChange({
                                  ...customization,
                                  [item.key]: e.target.checked,
                                })
                              }
                              className="h-4 w-4 rounded accent-[var(--studio-accent)]"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeSubpage === 'projects' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[var(--studio-muted)]">
                        Pick up to 6 repositories in priority order. Selection updates README.md, SVGs, and auto-update workflows.
                      </p>
                      {selectedProjectNames.length > 0 && (
                        <button
                          type="button"
                          onClick={handleResetAutoProjects}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-2.5 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>Reset to Auto-Top</span>
                        </button>
                      )}
                    </div>

                    {selectedProjectNames.length > 0 && (
                      <div className="flex flex-wrap gap-2 border-y border-[var(--studio-border-soft)] py-3">
                        {selectedProjectNames.map((name, idx) => (
                          <div
                            key={name}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] text-emerald-950"
                          >
                            <span className="text-emerald-700">#{idx + 1}</span>
                            <span className="font-semibold">{name}</span>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveProject(name, -1)}
                              aria-label={`Move ${name} up`}
                              className="rounded p-0.5 text-emerald-700 hover:bg-emerald-200/70 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === selectedProjectNames.length - 1}
                              onClick={() => handleMoveProject(name, 1)}
                              aria-label={`Move ${name} down`}
                              className="rounded p-0.5 text-emerald-700 hover:bg-emerald-200/70 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleProject(name)}
                              aria-label={`Remove ${name}`}
                              className="rounded p-0.5 text-emerald-700 hover:bg-emerald-200/70"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative min-w-[200px] flex-1">
                        <Search
                          className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[var(--studio-muted)]"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={projectSearch}
                          onChange={(e) => setProjectSearch(e.target.value)}
                          placeholder="Filter repositories by name, description, or language..."
                          className="h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] pr-3 pl-9 text-xs text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] focus:border-[var(--studio-accent)] focus:outline-none"
                        />
                      </div>
                      <span className="text-[11px] font-medium text-[var(--studio-muted)] tabular-nums">
                        {filteredRepos.length} / {availableRepos.length} repos
                      </span>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {filteredRepos.map((repo) => {
                        const isSelected = selectedProjectSet.has(repo.name.toLowerCase());
                        const disabled = !isSelected && selectedProjectNames.length >= 6;
                        return (
                          <button
                            key={repo.full_name}
                            type="button"
                            disabled={disabled}
                            onClick={() => handleToggleProject(repo.name)}
                            className={`flex items-start justify-between gap-2.5 rounded-xl border p-3 text-left text-xs transition-colors ${
                              isSelected
                                ? 'border-[var(--studio-border)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)]'
                                : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] text-[var(--studio-muted)] hover:border-[var(--studio-border)] disabled:opacity-45'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-mono font-semibold text-[var(--studio-ink)]">
                                  {repo.name}
                                </span>
                                {repo.fork && (
                                  <span className="text-[10px] font-medium text-amber-500">Fork</span>
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)]">
                                {repo.language || 'Code'} · Score {repo.total_score}
                              </p>
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--studio-muted)] tabular-nums">
                                <Star className="h-3 w-3 text-amber-500" aria-hidden="true" />
                                {repo.stars}
                              </span>
                              <span
                                className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                                  isSelected
                                    ? 'border-[var(--studio-border)] bg-[var(--studio-accent)] text-[var(--studio-accent-fg)]'
                                    : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)]'
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeSubpage === 'history' && (
                  <div>
                    {historyItems.length === 0 ? (
                      <div className="py-10 text-center">
                        <History className="mx-auto h-8 w-8 text-[var(--studio-muted)] opacity-50" aria-hidden="true" />
                        <p className="mt-2 text-sm font-medium text-[var(--studio-ink)]">
                          No saved generations yet
                        </p>
                        <p className="mt-1 text-xs text-[var(--studio-muted)]">
                          Generate or regenerate a README to save a snapshot here.
                        </p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-[var(--studio-border-soft)]">
                        {historyItems.map((rec) => (
                          <li
                            key={rec.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-semibold text-[var(--studio-ink)]">
                                  @{rec.username}
                                </span>
                                <span className="text-[var(--studio-muted)]">{rec.template_id}</span>
                                <span className="text-[var(--studio-muted)] opacity-80">
                                  · {rec.source_mode === 'nvidia-ai' ? 'AI' : 'Draft'}
                                </span>
                              </div>
                              <p className="mt-0.5 font-mono text-[11px] text-[var(--studio-muted)] tabular-nums">
                                {rec.created_at.slice(0, 16).replace('T', ' ')}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveSubpage(null);
                                  if (typeof window !== 'undefined') {
                                    window.history.replaceState({ appView: 'workspace' }, '');
                                  }
                                  onRestoreRecord(rec);
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--studio-accent)] px-3 text-xs font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)]"
                              >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Restore</span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete saved README for ${rec.username}`}
                                onClick={() => onDeleteRecord(rec.id)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/50 text-red-500 transition-colors hover:bg-red-500/10"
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

                {activeSubpage === 'publish' && (
                  <div className="space-y-5 text-xs">
                    {!oauthConnected && (
                      <div
                        role="tablist"
                        aria-label="Publish mode"
                        className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] p-1"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={publishTab === 'oauth'}
                          onClick={() => setPublishTab('oauth')}
                          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            publishTab === 'oauth'
                              ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm'
                              : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                          }`}
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>1-Tap Direct Publish</span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={publishTab === 'manual'}
                          onClick={() => setPublishTab('manual')}
                          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            publishTab === 'manual'
                              ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-fg)] shadow-sm'
                              : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                          }`}
                        >
                          <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Manual Upload &amp; Files</span>
                        </button>
                      </div>
                    )}

                    {/* OAuth Direct Publish Flow (Connected OR OAuth Tab) */}
                    {(oauthConnected || publishTab === 'oauth') && (
                      <div className="space-y-4">
                        {!oauthConnected ? (
                          githubOAuthConfigured ? (
                            <div className="space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border-soft)] pb-3">
                                <div>
                                  <p className="text-sm font-semibold text-[var(--studio-ink)]">
                                    1-Tap Direct Commit to{' '}
                                    <code className="font-mono">
                                      {publicRepoInfo?.repoName ||
                                        `${profile.profile.login}/${profile.profile.login}`}
                                    </code>
                                  </p>
                                  <p className="mt-1 leading-relaxed text-[var(--studio-muted)]">
                                    Authorize GitHub once to push{' '}
                                    <code className="font-mono">README.md</code>
                                    {showSvgTabs && visibleSvgFiles.length > 0
                                      ? ` and all ${visibleSvgFiles.length} generated SVG & workflow files`
                                      : ''}{' '}
                                    in one atomic commit.
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  disabled={connectingOAuth}
                                  onClick={handleConnectGitHubPopup}
                                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                                >
                                  {connectingOAuth ? (
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <Github className="h-4 w-4" aria-hidden="true" />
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
                                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3.5 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                                  >
                                    <span>Open in New Tab</span>
                                    <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                                  </a>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setPublishTab('manual')}
                                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3.5 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                                >
                                  <span>Use Manual Upload Instead</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3 rounded-xl border border-amber-400/50 bg-[var(--studio-surface)] p-4">
                              <p className="font-semibold text-[var(--studio-ink)]">
                                1-Tap GitHub OAuth requires server credentials
                              </p>
                              <p className="leading-relaxed text-[var(--studio-muted)]">
                                Add <code className="font-mono">GITHUB_CLIENT_ID</code> and{' '}
                                <code className="font-mono">GITHUB_CLIENT_SECRET</code> in server
                                Secrets to enable 1-tap commits, or switch to Manual Upload &amp; Files right now.
                              </p>
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setPublishTab('manual')}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--studio-accent)] px-3.5 text-xs font-semibold text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]"
                                >
                                  <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Open Manual Upload &amp; Files</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveSubpage(null);
                                    if (typeof window !== 'undefined') {
                                      window.history.replaceState({ appView: 'workspace' }, '');
                                    }
                                    onOpenSetup();
                                  }}
                                  className="inline-flex h-9 items-center rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                                >
                                  View Setup Guide
                                </button>
                              </div>
                            </div>
                          )
                        ) : (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-[var(--studio-border-soft)] pb-3">
                              <span className="text-[var(--studio-ink)]">
                                Connected as <strong className="font-mono">@{oauthLogin}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={handleDisconnectGitHub}
                                className="font-medium text-[var(--studio-muted)] hover:text-red-500"
                              >
                                Disconnect
                              </button>
                            </div>

                            {checkingPublish ? (
                              <p className="flex items-center gap-2 text-[var(--studio-muted)]">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                Inspecting {oauthLogin}/{oauthLogin}...
                              </p>
                            ) : publishCheck ? (
                              <div className="space-y-3 border-b border-[var(--studio-border-soft)] pb-4">
                                <p className="font-semibold text-[var(--studio-ink)]">
                                  Target Repository:{' '}
                                  <code className="font-mono">{publishCheck.repoName}</code>
                                </p>
                                {!publishCheck.repoExists ? (
                                  <label className="flex items-center gap-2 text-[var(--studio-ink)]">
                                    <input
                                      type="checkbox"
                                      checked={createRepoIfMissing}
                                      onChange={(e) => setCreateRepoIfMissing(e.target.checked)}
                                      className="h-4 w-4 rounded accent-[var(--studio-accent)]"
                                    />
                                    Create public repository {publishCheck.repoName} automatically
                                  </label>
                                ) : publishCheck.readmeExists ? (
                                  <div className="space-y-2">
                                    <p className="font-semibold text-amber-500">
                                      Existing README.md detected.
                                    </p>
                                    {publishCheck.existingPreview && (
                                      <pre className="max-h-28 overflow-auto rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] p-2 font-mono text-[11px] text-[var(--studio-muted)]">
                                        {publishCheck.existingPreview}
                                      </pre>
                                    )}
                                    <label className="flex items-center gap-2 font-semibold text-[var(--studio-ink)]">
                                      <input
                                        type="checkbox"
                                        checked={confirmOverwrite}
                                        onChange={(e) => setConfirmOverwrite(e.target.checked)}
                                        className="h-4 w-4 rounded accent-[var(--studio-accent)]"
                                      />
                                      Confirm replacing existing README.md in {publishCheck.repoName}
                                    </label>
                                  </div>
                                ) : (
                                  <p className="text-emerald-500">
                                    Repository exists and has no README.md yet. Ready to commit.
                                  </p>
                                )}
                              </div>
                            ) : null}

                            <div>
                              <label
                                htmlFor="commit-msg-input"
                                className="block font-semibold text-[var(--studio-ink)]"
                              >
                                Commit Message
                              </label>
                              <input
                                id="commit-msg-input"
                                type="text"
                                value={commitMessage}
                                onChange={(e) => setCommitMessage(e.target.value)}
                                className="mt-1.5 h-10 w-full rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs text-[var(--studio-ink)] focus:border-[var(--studio-accent)] focus:outline-none"
                              />
                            </div>

                            {publishResult && (
                              <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 font-medium text-emerald-500">
                                Published{' '}
                                {publishResult.filesCommitted
                                  ? `${publishResult.filesCommitted} file${
                                      publishResult.filesCommitted === 1 ? '' : 's'
                                    } `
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
                          </div>
                        )}
                      </div>
                    )}

                    {/* Manual Upload & Commit Files Flow */}
                    {!oauthConnected && publishTab === 'manual' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border-soft)] pb-3">
                          <span className="font-semibold text-[var(--studio-ink)]">
                            Target Repo:{' '}
                            <code className="font-mono">
                              {publicRepoInfo?.repoName ||
                                `${profile.profile.login}/${profile.profile.login}`}
                            </code>
                          </span>
                          {loadingRepoInfo ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin text-[var(--studio-muted)]"
                              aria-hidden="true"
                            />
                          ) : publicRepoInfo?.repoExists ? (
                            <span className="text-[11px] font-semibold text-emerald-500">
                              {publicRepoInfo.readmeExists
                                ? `README.md found (${publicRepoInfo.defaultBranch})`
                                : `Ready on ${publicRepoInfo.defaultBranch}`}
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-amber-500">
                              Create profile repo first
                            </span>
                          )}
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[var(--studio-ink)]">
                            GitHub Auto-Update Method
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--studio-muted)]">
                            Refreshes stats, stars, commits &amp; projects automatically every 30 minutes:
                          </p>
                          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={() =>
                                onCustomizationChange({
                                  ...customization,
                                  autoUpdateMethod: 'single-workflow',
                                })
                              }
                              className={`rounded-xl border p-3 text-left transition-colors ${
                                customization.autoUpdateMethod !== 'svg-script'
                                  ? 'border-[var(--studio-border)] bg-[var(--studio-surface-alt)]'
                                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] hover:border-[var(--studio-border)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-[var(--studio-ink)]">
                                <span>Single-File GraphQL</span>
                                <span className="text-[11px] text-[var(--studio-accent)]">Recommended</span>
                              </div>
                              <p className="mt-1 text-[11px] leading-snug text-[var(--studio-muted)]">
                                Uses 1 GraphQL query in <code className="font-mono">update-readme.yml</code>{' '}
                                only (no <code className="font-mono">.mjs</code> script).
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onCustomizationChange({
                                  ...customization,
                                  autoUpdateMethod: 'svg-script',
                                })
                              }
                              className={`rounded-xl border p-3 text-left transition-colors ${
                                customization.autoUpdateMethod === 'svg-script'
                                  ? 'border-[var(--studio-border)] bg-[var(--studio-surface-alt)]'
                                  : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface)] hover:border-[var(--studio-border)]'
                              }`}
                            >
                              <div className="text-xs font-semibold text-[var(--studio-ink)]">
                                Full SVG Script (.yml + .mjs)
                              </div>
                              <p className="mt-1 text-[11px] leading-snug text-[var(--studio-muted)]">
                                Compact <code className="font-mono">.mjs</code> GraphQL updater for
                                every SVG card + tech stack icon.
                              </p>
                            </button>
                          </div>
                        </div>

                        {publicRepoInfo?.autoUpdateBroken ? (
                          <div className="rounded-xl border border-red-400/50 bg-[var(--studio-surface)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--studio-ink)]">
                            <strong className="text-red-500">Fix Required: GitHub Actions Script Failed.</strong>{' '}
                            Replace <code className="font-mono">.github/workflows/update-readme.yml</code> with
                            Single-File GraphQL above and enable <strong>Read and write permissions</strong>{' '}
                            in repo Actions Settings.
                          </div>
                        ) : publicRepoInfo?.autoUpdateOutdated ? (
                          <div className="rounded-xl border border-amber-400/50 bg-[var(--studio-surface)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--studio-ink)]">
                            <strong className="text-amber-500">Workflow Upgrade Available:</strong> Replace{' '}
                            <code className="font-mono">.github/workflows/update-readme.yml</code> for
                            conflict-safe 30-minute pushes.
                          </div>
                        ) : (
                          <div className="rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--studio-ink)]">
                            <strong className="text-[var(--studio-accent)]">
                              {publicRepoInfo?.autoUpdateConfigured
                                ? 'Auto-Update Active in Repo:'
                                : 'Live Auto-Update Ready:'}
                            </strong>{' '}
                            {customization.autoUpdateMethod !== 'svg-script' ? (
                              <>
                                Commit <code className="font-mono">.github/workflows/update-readme.yml</code>{' '}
                                and set workflow permissions to <strong>Read and write</strong>.
                              </>
                            ) : (
                              <>
                                Commit <code className="font-mono">.github/workflows/update-readme.yml</code>{' '}
                                &amp; <code className="font-mono">.github/scripts/update-readme.mjs</code>.
                              </>
                            )}
                          </div>
                        )}

                        {publicRepoInfo?.liveReadmeUsesOldAbout && isVisualShowcase && (
                          <div className="rounded-xl border border-amber-400/50 bg-[var(--studio-surface)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--studio-ink)]">
                            <strong className="text-amber-500">Update About Row for Profile Picture:</strong>{' '}
                            your live README still uses an older About block. Copy the updated{' '}
                            <code className="font-mono">README.md</code> below and commit it with{' '}
                            <code className="font-mono">about.svg</code>.
                          </div>
                        )}

                        {isVisualShowcase && customization.pixelDeliveryMode === 'svg-bundle' ? (
                          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--studio-border-soft)] pt-4">
                            <button
                              type="button"
                              onClick={() => handleCopyPublishAsset('README.md', markdown)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                            >
                              {copiedReadmeBundle ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {copiedReadmeBundle ? 'Copied README.md!' : 'Copy Updated README.md'}
                              </span>
                            </button>

                            <a
                              href={
                                publicRepoInfo?.editUrl ||
                                `https://github.com/${profile.profile.login}/${profile.profile.login}/edit/main/README.md`
                              }
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => handleCopyPublishAsset('README.md', markdown)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--studio-accent)] px-3.5 text-xs font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)]"
                            >
                              <Github className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit on GitHub</span>
                              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              disabled={downloadingZip}
                              onClick={handleDownloadZipBundle}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] disabled:opacity-60"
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
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                            >
                              <span>
                                {publicRepoInfo && !publicRepoInfo.repoExists
                                  ? 'Create Repo'
                                  : 'Upload Files'}
                              </span>
                              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                            </a>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--studio-border-soft)] pt-4">
                            <a
                              href={
                                publicRepoInfo?.editUrl ||
                                `https://github.com/${profile.profile.login}/${profile.profile.login}/edit/main/README.md`
                              }
                              target="_blank"
                              rel="noreferrer"
                              onClick={handleCopyForPublish}
                              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--studio-accent)] px-4 text-xs font-semibold text-[var(--studio-accent-fg)] transition-colors hover:bg-[var(--studio-accent-hover)]"
                            >
                              <Github className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {publicRepoInfo && !publicRepoInfo.repoExists
                                  ? 'Copy Pure-Code & Create Repo'
                                  : 'Copy Pure-Code & Open Editor'}
                              </span>
                              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              disabled={downloadingZip}
                              onClick={handleDownloadZipBundle}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] disabled:opacity-60"
                            >
                              {downloadingZip ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>Download Auto-Update (.zip)</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleDownloadMarkdown}
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface)] px-3 text-xs font-medium text-[var(--studio-ink)] hover:border-[var(--studio-border)]"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>README.md</span>
                            </button>
                          </div>
                        )}

                        {copiedForPublish && (
                          <p className="text-[11px] font-medium text-emerald-500">
                            Single-file ASCII README copied — paste it in the GitHub editor and commit.
                          </p>
                        )}

                        {visibleSvgFiles.length > 0 && (
                          <div className="border-t border-[var(--studio-border-soft)] pt-4">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-[var(--studio-ink)]">
                                All files to commit ({visibleSvgFiles.length + 1})
                              </p>
                              <span className="text-[11px] text-[var(--studio-muted)]">
                                Tap Copy or Open to upload to GitHub
                              </span>
                            </div>
                            <ul className="mt-2.5 divide-y divide-[var(--studio-border-soft)] rounded-xl border border-[var(--studio-border-soft)] bg-[var(--studio-surface)]">
                              {[{ path: 'README.md', content: markdown }, ...visibleSvgFiles]
                                .sort((a, b) => {
                                  if (
                                    publicRepoInfo?.autoUpdateBroken ||
                                    publicRepoInfo?.autoUpdateOutdated
                                  ) {
                                    const aPri = a.path.startsWith('.github/') ? 0 : 1;
                                    const bPri = b.path.startsWith('.github/') ? 0 : 1;
                                    if (aPri !== bPri) return aPri - bPri;
                                  }
                                  return 0;
                                })
                                .map((file) => {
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
                                  const sizeKb = `${(file.content.length / 1024).toFixed(1)} KB`;
                                  return (
                                    <li
                                      key={file.path}
                                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[11px]"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <span className="block break-all font-mono font-medium text-[var(--studio-ink)]">
                                          {file.path}
                                        </span>
                                        <span className="font-mono text-[10px] text-[var(--studio-muted)]">
                                          {sizeKb}
                                        </span>
                                      </div>
                                      <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCopyPublishAsset(file.path, file.content)
                                          }
                                          className={`inline-flex h-7 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors ${
                                            isCopied
                                              ? 'border-emerald-600 bg-emerald-600 text-white'
                                              : 'border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] text-[var(--studio-ink)] hover:border-[var(--studio-border)]'
                                          }`}
                                        >
                                          {isCopied ? (
                                            <Check className="h-3 w-3" aria-hidden="true" />
                                          ) : (
                                            <Copy className="h-3 w-3" aria-hidden="true" />
                                          )}
                                          <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                        </button>
                                        <a
                                          href={targetUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          onClick={() =>
                                            handleCopyPublishAsset(file.path, file.content)
                                          }
                                          className="inline-flex h-7 items-center gap-1 rounded-md bg-[var(--studio-accent)] px-2.5 font-medium text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)]"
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
                      </div>
                    )}

                    {publishError && (
                      <p role="alert" className="font-semibold text-red-500">
                        {publishError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Sticky Subpage Footer */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-t-2 border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3 sm:px-6">
                <div className="text-xs text-[var(--studio-muted)]">
                  {activeSubpage === 'customize' && isRecompiling && (
                    <span className="font-semibold text-[var(--studio-accent)]">
                      Updating preview...
                    </span>
                  )}
                  {activeSubpage === 'projects' && (
                    <span className="tabular-nums">
                      {selectedProjectNames.length > 0
                        ? `${selectedProjectNames.length}/6 projects selected`
                        : 'Using auto-ranked repositories'}
                    </span>
                  )}
                  {activeSubpage === 'history' && (
                    <span className="tabular-nums">{historyItems.length} snapshots</span>
                  )}
                  {activeSubpage === 'publish' && !oauthConnected && (
                    <span>Target: {profile.profile.login}/{profile.profile.login}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeSubpage === 'customize' && hasCustomOptions && (
                    <button
                      type="button"
                      onClick={() =>
                        onCustomizationChange({
                          ...customization,
                          tone: 'professional',
                          maxFeaturedProjects: 4,
                          stickerStyle: 'for-the-badge',
                          decorationStyle: 'expressive',
                          showTechStickers: true,
                          showStatStickers: true,
                          showStats: true,
                          showLanguages: true,
                          showCurrentFocus: true,
                          includeVerificationNote: true,
                        })
                      }
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-3.5 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] sm:h-9 sm:px-3"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}

                  {activeSubpage === 'publish' && oauthConnected ? (
                    <>
                      <button
                        type="button"
                        onClick={closeSubpage}
                        className="h-11 rounded-lg border border-[var(--studio-border-soft)] bg-[var(--studio-surface-alt)] px-4 text-xs font-semibold text-[var(--studio-ink)] hover:border-[var(--studio-border)] sm:h-9"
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
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--studio-accent)] bg-[var(--studio-accent)] px-4 text-xs font-semibold text-[var(--studio-accent-fg)] shadow-xs hover:bg-[var(--studio-accent-hover)] disabled:opacity-50 sm:h-9"
                      >
                        {publishing && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        )}
                        <span>Publish README &amp; Auto-Update</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={closeSubpage}
                      className="inline-flex h-11 items-center rounded-lg border border-[var(--studio-accent)] bg-[var(--studio-accent)] px-5 text-xs font-semibold text-[var(--studio-accent-fg)] shadow-xs transition-colors hover:bg-[var(--studio-accent-hover)] sm:h-9 sm:px-4"
                    >
                      Done
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
