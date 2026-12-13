import { z } from 'zod';

export const ANALYSIS_STAGES = [
  { id: 'validate_input', label: 'Validating GitHub username' },
  { id: 'fetch_profile', label: 'Fetching public GitHub profile' },
  { id: 'fetch_repositories', label: 'Fetching & paginating repositories' },
  { id: 'fetch_languages', label: 'Analyzing repository language bytes' },
  { id: 'inspect_files', label: 'Inspecting READMEs & project manifests' },
  { id: 'rank_projects', label: 'Scoring & ranking repositories' },
  { id: 'build_intelligence', label: 'Synthesizing developer intelligence' },
  { id: 'save_snapshot', label: 'Saving verified analysis snapshot' },
] as const;

export type AnalysisStageId = (typeof ANALYSIS_STAGES)[number]['id'];

export const README_TEMPLATES = [
  {
    id: 'pixel-studio',
    name: 'Pixel Studio',
    category: 'visual',
    accent: '#3fb950',
    tag: 'Animated',
    description: 'Animated pixel room with live weather window, scrolling commits, language shelf & dark cards.',
  },
  {
    id: 'showcase-gradient',
    name: 'Showcase Pro',
    category: 'visual',
    accent: '#14b8a6',
    tag: 'Visual',
    description: 'Teal-glowing developer hero banner, language pills, verified metrics & 2-column build grid.',
  },
  {
    id: 'wow-ascii',
    name: 'Wow Profile',
    category: 'visual',
    accent: '#38bdf8',
    tag: '3D + ASCII',
    description: 'Blueprint tech grid hero with layered wordmark, dot-matrix portrait & monospace KPIs.',
  },
  {
    id: 'contribution-city',
    name: 'Contribution City',
    category: 'visual',
    accent: '#10b981',
    tag: '3D Skyline',
    description: 'Isometric 3D emerald skyline built from your GitHub activity, paired with dark project cards.',
  },
  {
    id: 'repo-galaxy',
    name: 'Repo Galaxy',
    category: 'visual',
    accent: '#818cf8',
    tag: 'Constellation',
    description: 'Deep-space star map plotting your top repositories by stars and primary language.',
  },
  {
    id: 'commit-matrix',
    name: 'Commit Matrix',
    category: 'visual',
    accent: '#22c55e',
    tag: 'Animated',
    description: 'Glowing neon contribution mosaic with live commit stream and telemetry blocks.',
  },
  {
    id: 'bento-dark',
    name: 'Bento Grid',
    category: 'visual',
    accent: '#a855f7',
    tag: 'Bento',
    description: 'Structured dark bento showcase spotlighting identity, language share & top repositories.',
  },
  {
    id: 'retro-crt',
    name: 'Retro CRT',
    category: 'visual',
    accent: '#f59e0b',
    tag: 'Terminal',
    description: 'Amber-phosphor CRT scanline monitor with neofetch stats, boot commit log & dossier cards.',
  },
  {
    id: 'minimal-professional',
    name: 'Minimal Professional',
    category: 'markdown',
    accent: '#475569',
    tag: 'Classic',
    description: 'Clean, structured executive engineering overview with zero visual noise.',
  },
  {
    id: 'modern-developer',
    name: 'Modern Developer',
    category: 'markdown',
    accent: '#2563eb',
    tag: 'Classic',
    description: 'Balanced identity header, capability matrix, and curated project highlights.',
  },
  {
    id: 'creative-developer',
    name: 'Creative Developer',
    category: 'markdown',
    accent: '#db2777',
    tag: 'Classic',
    description: 'Narrative-forward developer story with expressive section framing.',
  },
  {
    id: 'terminal-inspired',
    name: 'Terminal Inspired',
    category: 'markdown',
    accent: '#059669',
    tag: 'CLI',
    description: 'Command-line aesthetic formatted cleanly in valid GitHub Markdown.',
  },
  {
    id: 'data-driven',
    name: 'Data Driven',
    category: 'markdown',
    accent: '#0284c7',
    tag: 'Metrics',
    description: 'Verification-first layout emphasizing language shares, repo metrics, and scope.',
  },
  {
    id: 'open-source-developer',
    name: 'Open Source',
    category: 'markdown',
    accent: '#ea580c',
    tag: 'OSS',
    description: 'Maintainer profile spotlighting licenses, community repositories, and orgs.',
  },
  {
    id: 'genz-creative',
    name: 'Gen-Z Creative',
    category: 'markdown',
    accent: '#9333ea',
    tag: 'Stickers',
    description: 'Expressive icon stickers, stat badges, and aesthetic framing grounded in real repos.',
  },
] as const;

export type ReadmeTemplateId = (typeof README_TEMPLATES)[number]['id'];

export const VISUAL_SHOWCASE_TEMPLATE_IDS = [
  'pixel-studio',
  'showcase-gradient',
  'wow-ascii',
  'contribution-city',
  'repo-galaxy',
  'commit-matrix',
  'bento-dark',
  'retro-crt',
] as const;

export type VisualShowcaseTemplateId = (typeof VISUAL_SHOWCASE_TEMPLATE_IDS)[number];

export function isVisualShowcaseTemplate(id: string): id is VisualShowcaseTemplateId {
  return (VISUAL_SHOWCASE_TEMPLATE_IDS as readonly string[]).includes(id);
}

export type ReadmeSectionKey =
  | 'introduction'
  | 'about'
  | 'focus'
  | 'skills'
  | 'projects'
  | 'statistics'
  | 'organizations'
  | 'links';

export const ReadmeCustomizationSchema = z.object({
  templateId: z
    .enum([
      'pixel-studio',
      'showcase-gradient',
      'wow-ascii',
      'contribution-city',
      'repo-galaxy',
      'commit-matrix',
      'bento-dark',
      'retro-crt',
      'minimal-professional',
      'modern-developer',
      'creative-developer',
      'terminal-inspired',
      'data-driven',
      'open-source-developer',
      'genz-creative',
    ])
    .default('pixel-studio'),
  tone: z.enum(['professional', 'concise', 'storytelling', 'technical']).default('professional'),
  showStats: z.boolean().default(true),
  showLanguages: z.boolean().default(true),
  showOrganizations: z.boolean().default(true),
  showCurrentFocus: z.boolean().default(true),
  maxFeaturedProjects: z.number().int().min(1).max(6).default(4),
  includeVerificationNote: z.boolean().default(true),
  showTechStickers: z.boolean().default(true),
  showStatStickers: z.boolean().default(true),
  stickerStyle: z
    .enum(['for-the-badge', 'flat-square', 'flat', 'plastic'])
    .default('for-the-badge'),
  decorationStyle: z.enum(['minimal', 'expressive', 'genz']).default('expressive'),
  pixelDeliveryMode: z
    .enum(['svg-bundle', 'inline-code', 'github-paste'])
    .default('svg-bundle')
    .transform((val): 'svg-bundle' | 'inline-code' =>
      val === 'github-paste' ? 'svg-bundle' : val
    ),
  selectedProjectNames: z.array(z.string().min(1).max(120)).max(6).optional().default([]),
});

export type ReadmeCustomization = z.infer<typeof ReadmeCustomizationSchema>;

export interface RawGitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  bio: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  topics: string[];
  license: { key: string; name: string; spdx_id: string | null } | null;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
  size: number;
}

export interface RawGitHubOrg {
  login: string;
  avatar_url: string;
  description: string | null;
  url: string;
}

export interface RawGitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    commits?: Array<{ sha?: string; message?: string }>;
  };
}

export interface DetectedTechnology {
  name: string;
  category: 'language' | 'framework' | 'library' | 'database' | 'tool' | 'platform';
  evidence_type: 'language_bytes' | 'dependency_manifest' | 'config_file' | 'topic';
  source_file: string;
  confidence: number;
  repo_count?: number;
}

export interface ProjectRankingBreakdown {
  documentation_quality: number; // 0..25
  completeness: number; // 0..20
  technical_evidence: number; // 0..20
  activity_maintenance: number; // 0..15
  community_engagement: number; // 0..10
  tech_diversity: number; // 0..10
  total_score: number; // 0..100
}

export interface AnalyzedRepository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  readme_summary: string | null;
  category: string;
  primary_language: string | null;
  languages_breakdown: Record<string, number>;
  detected_technologies: DetectedTechnology[];
  topics: string[];
  license: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  updated_at: string;
  created_at: string;
  inspected_files: string[];
  ranking: ProjectRankingBreakdown;
  highlights: string[];
}

export interface LanguageShare {
  name: string;
  bytes: number;
  percentage: number;
  repo_count: number;
}

export interface InferredInterest {
  domain: string;
  confidence: 'strong' | 'moderate' | 'exploratory';
  evidence_summary: string;
  supporting_repos: string[];
}

export interface EvidenceEntry {
  claim_area: string;
  fact: string;
  source: string;
}

export interface RateLimitSnapshot {
  limit: number;
  remaining: number;
  reset_at: string;
  authenticated: boolean;
}

export interface DeveloperProfile {
  profile: RawGitHubUser;
  statistics: {
    total_accessible_repos: number;
    original_repos_count: number;
    forked_repos_count: number;
    archived_repos_count: number;
    total_stars: number;
    total_forks: number;
    total_watchers: number;
    primary_language: string | null;
    language_distribution_scope_note: string;
  };
  languages: LanguageShare[];
  technologies: DetectedTechnology[];
  developer_interests: InferredInterest[];
  featured_projects: AnalyzedRepository[];
  all_repositories_summary: Array<{
    name: string;
    full_name: string;
    html_url: string;
    description?: string | null;
    language: string | null;
    stars: number;
    forks: number;
    fork: boolean;
    archived: boolean;
    total_score: number;
    category: string;
  }>;
  organizations: Array<{
    login: string;
    avatar_url: string;
    html_url: string;
    description: string | null;
  }>;
  activity_summary: {
    recent_public_events_count: number;
    recent_events: Array<{ type: string; repo_name: string; created_at: string }>;
    recent_commits?: Array<{ repo: string; message: string; created_at: string }>;
    last_public_activity_at: string | null;
    total_contributions_last_year?: number;
    current_streak_days?: number;
    best_streak_days?: number;
    pull_requests_count?: number;
    contribution_weeks?: number[][];
    limitation_note: string;
  };
  evidence: EvidenceEntry[];
  limitations: string[];
  collected_at: string;
  rate_limit: RateLimitSnapshot | null;
}

export const AiReadmeOutputSchema = z.object({
  readme_title: z.string().min(1).max(120),
  developer_introduction: z.string().min(10).max(900),
  about_section: z.string().min(10).max(1600),
  current_focus_notes: z.array(z.string().max(260)).max(6),
  technical_skills_section: z.object({
    primary_languages: z.array(z.string()).max(12),
    secondary_languages: z.array(z.string()).max(12),
    frameworks_and_libraries: z.array(z.string()).max(20),
    tools_and_platforms: z.array(z.string()).max(16),
    summary_note: z.string().max(400),
  }),
  featured_project_descriptions: z
    .array(
      z.object({
        name: z.string(),
        html_url: z.string(),
        summary: z.string().max(420),
        tech_highlights: z.array(z.string()).max(8),
      })
    )
    .max(6),
  statistics_section_config: z.object({
    include_repo_summary: z.boolean(),
    include_language_breakdown: z.boolean(),
    caption: z.string().max(280),
  }),
  social_links: z.array(
    z.object({
      label: z.string().max(60),
      url: z.string().max(300),
    })
  ),
  footer: z.string().max(300),
  section_order: z
    .array(z.enum(['about', 'focus', 'skills', 'projects', 'statistics', 'organizations', 'links']))
    .max(7)
    .optional(),
  optional_user_confirmation_claims: z.array(z.string().max(240)).max(6).optional().default([]),
});

export type AiReadmeOutput = z.infer<typeof AiReadmeOutputSchema>;

export const DeveloperProfileSchema = z.custom<DeveloperProfile>((val) => {
  if (!val || typeof val !== 'object') return false;
  const obj = val as DeveloperProfile;
  return Boolean(
    obj.profile &&
      typeof obj.profile.login === 'string' &&
      obj.statistics &&
      Array.isArray(obj.featured_projects) &&
      Array.isArray(obj.languages) &&
      Array.isArray(obj.technologies)
  );
}, 'Invalid DeveloperProfile payload');

const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const RESERVED_GITHUB_PATHS = new Set([
  'settings',
  'explore',
  'topics',
  'trending',
  'collections',
  'events',
  'sponsors',
  'notifications',
  'issues',
  'pulls',
  'marketplace',
  'pricing',
  'features',
  'enterprise',
  'login',
  'signup',
  'join',
  'orgs',
  'search',
]);

export function extractAndValidateGitHubUsername(rawInput: string):
  | { valid: true; username: string; extractedFromUrl: boolean }
  | { valid: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a GitHub username.' };
  }

  let candidate = trimmed;
  let extractedFromUrl = false;

  if (/^https?:\/\//i.test(trimmed) || /^github\.com\//i.test(trimmed)) {
    const normalizedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(normalizedUrl);
      const hostname = parsed.hostname.toLowerCase();
      if (hostname !== 'github.com' && hostname !== 'www.github.com') {
        return {
          valid: false,
          error: 'Only github.com profile URLs or plain GitHub usernames are accepted.',
        };
      }
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments.length !== 1) {
        return {
          valid: false,
          error: 'Enter a profile URL (e.g. https://github.com/username) rather than a repository subpath.',
        };
      }
      candidate = segments[0];
      extractedFromUrl = true;
    } catch {
      return { valid: false, error: 'Invalid GitHub profile URL.' };
    }
  } else {
    if (candidate.startsWith('@')) {
      candidate = candidate.slice(1);
    }
    if (/[\s/?#]/.test(candidate)) {
      return {
        valid: false,
        error: 'Usernames cannot contain spaces, slashes, or query characters.',
      };
    }
  }

  if (RESERVED_GITHUB_PATHS.has(candidate.toLowerCase())) {
    return {
      valid: false,
      error: `"${candidate}" is a reserved GitHub path, not a developer username.`,
    };
  }

  if (!GITHUB_USERNAME_REGEX.test(candidate)) {
    return {
      valid: false,
      error:
        'GitHub usernames must be 1–39 alphanumeric characters or single hyphens (cannot start/end with a hyphen).',
    };
  }

  return { valid: true, username: candidate, extractedFromUrl };
}
