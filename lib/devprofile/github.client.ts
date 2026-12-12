import {
  RateLimitSnapshot,
  RawGitHubEvent,
  RawGitHubOrg,
  RawGitHubRepo,
  RawGitHubUser,
} from './schemas';

const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  etag: string | null;
  expiresAt: number;
  data: T;
}

export interface ParsedContributionCalendar {
  totalContributionsLastYear: number;
  currentStreakDays: number;
  bestStreakDays: number;
  contributionWeeks: number[][];
  lastActiveDate: string | null;
}

export function parseContributionCalendarHtml(html: string): ParsedContributionCalendar | null {
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalFromHeading = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : 0;

  const dayMap = new Map<string, number>();
  const tdRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tdRegex.exec(html)) !== null) {
    const tag = match[0];
    const date = match[1];
    const levelMatch = tag.match(/data-level="(\d)"/i);
    const level = levelMatch ? Math.min(4, Math.max(0, Number(levelMatch[1]))) : 0;
    dayMap.set(date, level);
  }

  if (dayMap.size === 0) {
    return null;
  }

  const sortedDays = Array.from(dayMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, level]) => ({ date, level }));

  let bestStreak = 0;
  let running = 0;
  let lastActiveDate: string | null = null;
  for (const day of sortedDays) {
    if (day.level > 0) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
      lastActiveDate = day.date;
    } else {
      running = 0;
    }
  }

  // Current streak: include today if active, otherwise count ending yesterday
  let currentStreak = 0;
  if (sortedDays.length > 0) {
    let idx = sortedDays.length - 1;
    if (sortedDays[idx].level === 0 && idx > 0) {
      idx -= 1;
    }
    while (idx >= 0 && sortedDays[idx].level > 0) {
      currentStreak += 1;
      idx -= 1;
    }
  }

  // Build last 17 weeks (aligned Sunday=0 .. Saturday=6)
  const lastDays = sortedDays.slice(-17 * 7);
  const contributionWeeks: number[][] = [];
  let currentWeek: number[] = [];
  for (const day of lastDays) {
    const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (currentWeek.length === 0 && dow > 0) {
      for (let pad = 0; pad < dow; pad++) currentWeek.push(0);
    }
    currentWeek.push(day.level);
    if (currentWeek.length === 7) {
      contributionWeeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(0);
    contributionWeeks.push(currentWeek);
  }

  return {
    totalContributionsLastYear: Number.isFinite(totalFromHeading) ? totalFromHeading : 0,
    currentStreakDays: currentStreak,
    bestStreakDays: bestStreak,
    contributionWeeks: contributionWeeks.slice(-17),
    lastActiveDate,
  };
}

export interface InspectedRepoFiles {
  repoFullName: string;
  readmeContent: string | null;
  configFiles: Record<string, string>;
  rootTreePaths: string[];
  inspectedFileNames: string[];
}

export class GitHubApiError extends Error {
  status: number;
  code:
    | 'USER_NOT_FOUND'
    | 'RATE_LIMITED'
    | 'TIMEOUT'
    | 'NETWORK_ERROR'
    | 'ABORTED'
    | 'API_ERROR';
  rateLimit: RateLimitSnapshot | null;

  constructor(
    message: string,
    status: number,
    code: GitHubApiError['code'],
    rateLimit: RateLimitSnapshot | null = null
  ) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.code = code;
    this.rateLimit = rateLimit;
  }
}

const globalCacheKey = '__devprofile_github_cache__';
function getCacheStore(): Map<string, CacheEntry<unknown>> {
  const g = globalThis as unknown as Record<string, Map<string, CacheEntry<unknown>> | undefined>;
  if (!g[globalCacheKey]) {
    g[globalCacheKey] = new Map<string, CacheEntry<unknown>>();
  }
  return g[globalCacheKey];
}

function parseRateLimit(headers: Headers, authenticated: boolean): RateLimitSnapshot | null {
  const limitRaw = headers.get('x-ratelimit-limit');
  const remRaw = headers.get('x-ratelimit-remaining');
  const resetRaw = headers.get('x-ratelimit-reset');
  if (!limitRaw || !remRaw || !resetRaw) return null;
  const resetSec = Number(resetRaw);
  return {
    limit: Number(limitRaw),
    remaining: Number(remRaw),
    reset_at: Number.isFinite(resetSec)
      ? new Date(resetSec * 1000).toISOString()
      : new Date().toISOString(),
    authenticated,
  };
}

export const INSPECTABLE_CONFIG_FILES = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'Cargo.toml',
  'go.mod',
  'pom.xml',
  'build.gradle',
  'composer.json',
  'pubspec.yaml',
  'Dockerfile',
  'docker-compose.yml',
  'tsconfig.json',
  'firebase.json',
] as const;

export class GitHubClient {
  private token: string | null;
  private lastRateLimit: RateLimitSnapshot | null = null;

  constructor(token?: string | null) {
    const envToken = process.env.GITHUB_TOKEN?.trim();
    this.token = token?.trim() || (envToken && envToken.length > 0 ? envToken : null);
  }

  getRateLimitSnapshot(): RateLimitSnapshot | null {
    return this.lastRateLimit;
  }

  private async requestJson<T>(
    path: string,
    signal?: AbortSignal,
    allow404 = false
  ): Promise<T | null> {
    const url = path.startsWith('http') ? path : `${GITHUB_API_BASE}${path}`;
    const cache = getCacheStore();
    const cacheKey = `${this.token ? 'auth' : 'anon'}:${url}`;
    const cached = cache.get(cacheKey) as CacheEntry<T> | undefined;

    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'DevProfile-AI-Analyzer/1.0',
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    if (cached?.etag) {
      headers['If-None-Match'] = cached.etag;
    }

    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (signal?.aborted) {
        throw new GitHubApiError('Analysis cancelled by user.', 499, 'ABORTED', this.lastRateLimit);
      }

      const timeoutController = new AbortController();
      const timeoutTimer = setTimeout(() => timeoutController.abort(), 12000);
      const onOuterAbort = () => timeoutController.abort();
      signal?.addEventListener('abort', onOuterAbort, { once: true });

      try {
        const res = await fetch(url, {
          headers,
          signal: timeoutController.signal,
          cache: 'no-store',
        });

        const rl = parseRateLimit(res.headers, Boolean(this.token));
        if (rl) this.lastRateLimit = rl;

        if (res.status === 304 && cached) {
          cached.expiresAt = Date.now() + CACHE_TTL_MS;
          return cached.data;
        }

        if (res.status === 404 && allow404) {
          return null;
        }

        if (res.status === 404) {
          throw new GitHubApiError(
            'GitHub user or resource not found.',
            404,
            'USER_NOT_FOUND',
            this.lastRateLimit
          );
        }

        if ((res.status === 403 || res.status === 429) && rl?.remaining === 0) {
          const resetTime = new Date(rl.reset_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });
          throw new GitHubApiError(
            `GitHub API rate limit reached (${rl.limit}/hr). Resets around ${resetTime}. Configure GITHUB_TOKEN on the server to increase quota to 5,000 req/hr.`,
            res.status,
            'RATE_LIMITED',
            rl
          );
        }

        if (res.status >= 500 && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, attempt * 450));
          continue;
        }

        if (!res.ok) {
          const bodyText = await res.text().catch(() => '');
          throw new GitHubApiError(
            `GitHub API error (${res.status}): ${bodyText.slice(0, 180) || res.statusText}`,
            res.status,
            'API_ERROR',
            this.lastRateLimit
          );
        }

        const data = (await res.json()) as T;
        cache.set(cacheKey, {
          etag: res.headers.get('etag'),
          expiresAt: Date.now() + CACHE_TTL_MS,
          data,
        });
        return data;
      } catch (err) {
        if (err instanceof GitHubApiError) throw err;
        if (signal?.aborted) {
          throw new GitHubApiError('Analysis cancelled by user.', 499, 'ABORTED', this.lastRateLimit);
        }
        if (err instanceof Error && err.name === 'AbortError') {
          if (attempt < maxAttempts) continue;
          throw new GitHubApiError('GitHub API request timed out.', 504, 'TIMEOUT', this.lastRateLimit);
        }
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, attempt * 400));
          continue;
        }
        throw new GitHubApiError(
          err instanceof Error ? err.message : 'Network failure reaching GitHub API.',
          502,
          'NETWORK_ERROR',
          this.lastRateLimit
        );
      } finally {
        clearTimeout(timeoutTimer);
        signal?.removeEventListener('abort', onOuterAbort);
      }
    }

    return null;
  }

  async fetchUserProfile(username: string, signal?: AbortSignal): Promise<RawGitHubUser> {
    const data = await this.requestJson<RawGitHubUser>(
      `/users/${encodeURIComponent(username)}`,
      signal
    );
    if (!data) {
      throw new GitHubApiError(`GitHub user "${username}" not found.`, 404, 'USER_NOT_FOUND');
    }
    return data;
  }

  async fetchAllPublicRepos(
    username: string,
    signal?: AbortSignal,
    maxPages = 5
  ): Promise<{ repos: RawGitHubRepo[]; truncated: boolean }> {
    const allRepos: RawGitHubRepo[] = [];
    let truncated = false;

    for (let page = 1; page <= maxPages; page++) {
      const pageItems = await this.requestJson<RawGitHubRepo[]>(
        `/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=100&page=${page}`,
        signal
      );
      if (!pageItems || pageItems.length === 0) break;
      allRepos.push(...pageItems);
      if (pageItems.length < 100) break;
      if (page === maxPages) truncated = true;
    }

    return { repos: allRepos, truncated };
  }

  async fetchRepoLanguages(
    fullName: string,
    signal?: AbortSignal
  ): Promise<Record<string, number>> {
    const res = await this.requestJson<Record<string, number>>(
      `/repos/${fullName}/languages`,
      signal,
      true
    );
    return res ?? {};
  }

  async fetchUserOrganizations(username: string, signal?: AbortSignal): Promise<RawGitHubOrg[]> {
    const res = await this.requestJson<RawGitHubOrg[]>(
      `/users/${encodeURIComponent(username)}/orgs?per_page=30`,
      signal,
      true
    );
    return res ?? [];
  }

  async fetchRecentPublicEvents(
    username: string,
    signal?: AbortSignal
  ): Promise<RawGitHubEvent[]> {
    const res = await this.requestJson<RawGitHubEvent[]>(
      `/users/${encodeURIComponent(username)}/events/public?per_page=100`,
      signal,
      true
    );
    return res ?? [];
  }

  async fetchContributionCalendar(
    username: string,
    signal?: AbortSignal
  ): Promise<ParsedContributionCalendar | null> {
    const cache = getCacheStore();
    const url = `https://github.com/users/${encodeURIComponent(username)}/contributions`;
    const cacheKey = `contrib:${url}`;
    const cached = cache.get(cacheKey) as CacheEntry<ParsedContributionCalendar | null> | undefined;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    try {
      const timeoutController = new AbortController();
      const timer = setTimeout(() => timeoutController.abort(), 6000);
      const onOuterAbort = () => timeoutController.abort();
      signal?.addEventListener('abort', onOuterAbort, { once: true });
      try {
        const res = await fetch(url, {
          headers: {
            Accept: 'text/html',
            'User-Agent': 'DevProfile-AI-Analyzer/1.0',
          },
          signal: timeoutController.signal,
          cache: 'no-store',
        });
        if (!res.ok) return null;
        const html = await res.text();
        const parsed = parseContributionCalendarHtml(html);
        cache.set(cacheKey, {
          etag: null,
          expiresAt: Date.now() + CACHE_TTL_MS,
          data: parsed,
        });
        return parsed;
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onOuterAbort);
      }
    } catch {
      return null;
    }
  }

  async fetchRecentRepoCommits(
    fullName: string,
    signal?: AbortSignal,
    perPage = 4
  ): Promise<Array<{ repo: string; message: string; created_at: string }>> {
    const items = await this.requestJson<
      Array<{ commit?: { message?: string; author?: { date?: string } } }>
    >(`/repos/${fullName}/commits?per_page=${perPage}`, signal, true);
    if (!Array.isArray(items)) return [];

    const repoShort = fullName.split('/').pop() || fullName;
    const commits: Array<{ repo: string; message: string; created_at: string }> = [];
    for (const item of items) {
      const cleanMsg = String(item.commit?.message ?? '')
        .split('\n')[0]
        .trim()
        .slice(0, 56);
      if (!cleanMsg) continue;
      commits.push({
        repo: repoShort,
        message: `${repoShort}: ${cleanMsg}`,
        created_at: item.commit?.author?.date || new Date().toISOString(),
      });
    }
    return commits;
  }

  private async fetchRawContent(
    fullName: string,
    filePath: string,
    signal?: AbortSignal
  ): Promise<string | null> {
    const data = await this.requestJson<{ content?: string; encoding?: string; size?: number }>(
      `/repos/${fullName}/contents/${filePath}`,
      signal,
      true
    );
    if (!data || !data.content || data.encoding !== 'base64') return null;
    try {
      const decoded = Buffer.from(data.content, 'base64').toString('utf8');
      return decoded.slice(0, 32000);
    } catch {
      return null;
    }
  }

  async inspectRepositoryFiles(
    repo: RawGitHubRepo,
    signal?: AbortSignal
  ): Promise<InspectedRepoFiles> {
    const inspectedFileNames: string[] = [];
    const configFiles: Record<string, string> = {};
    let rootTreePaths: string[] = [];

    // 1. Fetch root contents listing in a single API call to avoid blind 404 probes
    const rootListing = await this.requestJson<Array<{ name: string; path: string; type: string }>>(
      `/repos/${repo.full_name}/contents`,
      signal,
      true
    );

    if (Array.isArray(rootListing)) {
      rootTreePaths = rootListing.map((entry) => entry.name);
    }

    // 2. Fetch README via /readme endpoint
    const readmeMeta = await this.requestJson<{ content?: string; encoding?: string; name?: string }>(
      `/repos/${repo.full_name}/readme`,
      signal,
      true
    );
    let readmeContent: string | null = null;
    if (readmeMeta?.content && readmeMeta.encoding === 'base64') {
      try {
        readmeContent = Buffer.from(readmeMeta.content, 'base64').toString('utf8').slice(0, 48000);
        inspectedFileNames.push(readmeMeta.name || 'README.md');
      } catch {
        readmeContent = null;
      }
    }

    // 3. Only fetch config/dependency manifests that actually exist in rootListing
    const rootLowerMap = new Map<string, string>();
    for (const name of rootTreePaths) {
      rootLowerMap.set(name.toLowerCase(), name);
    }

    const filesToFetch: Array<{ canonical: string; actual: string }> = [];
    for (const target of INSPECTABLE_CONFIG_FILES) {
      const actual = rootLowerMap.get(target.toLowerCase());
      if (actual) {
        filesToFetch.push({ canonical: target, actual });
      }
    }

    const fetchedConfigs = await Promise.all(
      filesToFetch.slice(0, 6).map(async ({ canonical, actual }) => {
        const content = await this.fetchRawContent(repo.full_name, actual, signal);
        return { canonical, actual, content };
      })
    );

    for (const item of fetchedConfigs) {
      if (item.content !== null) {
        configFiles[item.canonical] = item.content;
        inspectedFileNames.push(item.actual);
      }
    }

    return {
      repoFullName: repo.full_name,
      readmeContent,
      configFiles,
      rootTreePaths,
      inspectedFileNames,
    };
  }
}
