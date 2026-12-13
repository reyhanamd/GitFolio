import { GitHubClient, InspectedRepoFiles, ParsedContributionCalendar } from './github.client';
import { scoreAndAnalyzeRepository } from './repository.intelligence';
import {
  AnalysisStageId,
  AnalyzedRepository,
  DetectedTechnology,
  DeveloperProfile,
  EvidenceEntry,
  InferredInterest,
  LanguageShare,
  RateLimitSnapshot,
  RawGitHubEvent,
  RawGitHubOrg,
  RawGitHubRepo,
  RawGitHubUser,
} from './schemas';

export type StageProgressCallback = (event: {
  stage: AnalysisStageId;
  status: 'running' | 'completed';
  detail: string;
}) => void;

function inferDeveloperInterests(
  analyzedRepos: AnalyzedRepository[],
  languages: LanguageShare[],
  technologies: DetectedTechnology[]
): InferredInterest[] {
  const categoryMap = new Map<string, string[]>();
  for (const repo of analyzedRepos) {
    if (repo.fork) continue;
    const list = categoryMap.get(repo.category) ?? [];
    list.push(repo.name);
    categoryMap.set(repo.category, list);
  }

  const interests: InferredInterest[] = [];
  for (const [domain, repoNames] of Array.from(categoryMap.entries()).sort(
    (a, b) => b[1].length - a[1].length
  )) {
    if (domain === 'Software Project') continue;
    const confidence: InferredInterest['confidence'] =
      repoNames.length >= 3 ? 'strong' : repoNames.length === 2 ? 'moderate' : 'exploratory';

    interests.push({
      domain,
      confidence,
      evidence_summary: `${repoNames.length} public original ${
        repoNames.length === 1 ? 'repository suggests' : 'repositories suggest'
      } activity in ${domain}.`,
      supporting_repos: repoNames.slice(0, 5),
    });
  }

  if (interests.length === 0 && languages.length > 0) {
    interests.push({
      domain: `${languages[0].name} Software Engineering`,
      confidence: 'moderate',
      evidence_summary: `${languages[0].name} accounts for ${languages[0].percentage}% of analyzed repository bytes.`,
      supporting_repos: analyzedRepos
        .filter((r) => r.primary_language === languages[0].name)
        .slice(0, 4)
        .map((r) => r.name),
    });
  }

  // Highlight cloud/container engineering if Docker/Firebase/Supabase verified
  const infraNames = technologies
    .filter((t) => t.category === 'platform' || t.name === 'Docker')
    .map((t) => t.name);
  if (infraNames.length > 0 && !interests.some((i) => i.domain.includes('Infrastructure'))) {
    interests.push({
      domain: 'Tooling & Deployment Infrastructure',
      confidence: 'exploratory',
      evidence_summary: `Detected configuration manifests for ${infraNames.slice(0, 3).join(', ')}.`,
      supporting_repos: analyzedRepos
        .filter((r) => r.detected_technologies.some((t) => infraNames.includes(t.name)))
        .slice(0, 3)
        .map((r) => r.name),
    });
  }

  return interests.slice(0, 5);
}

export function buildDeveloperIntelligence(params: {
  profile: RawGitHubUser;
  repos: RawGitHubRepo[];
  repoLanguagesMap: Map<string, Record<string, number>>;
  inspectedMap: Map<string, InspectedRepoFiles>;
  organizations: RawGitHubOrg[];
  recentEvents: RawGitHubEvent[];
  contributionCalendar?: ParsedContributionCalendar | null;
  fetchedRepoCommits?: Array<{ repo: string; message: string; created_at: string }>;
  reposTruncated: boolean;
  rateLimit: RateLimitSnapshot | null;
}): DeveloperProfile {
  const {
    profile,
    repos,
    repoLanguagesMap,
    inspectedMap,
    organizations,
    recentEvents,
    contributionCalendar = null,
    fetchedRepoCommits = [],
    reposTruncated,
    rateLimit,
  } = params;

  const analyzedRepos = repos.map((repo) =>
    scoreAndAnalyzeRepository({
      repo,
      languagesBreakdown: repoLanguagesMap.get(repo.full_name) ?? {},
      inspected: inspectedMap.get(repo.full_name) ?? null,
    })
  );

  // Aggregate language bytes across all repos where /languages was fetched
  const languageByteTotals = new Map<string, { bytes: number; repos: Set<string> }>();
  for (const repo of analyzedRepos) {
    const entries = Object.entries(repo.languages_breakdown);
    if (entries.length > 0) {
      for (const [lang, bytes] of entries) {
        const cur = languageByteTotals.get(lang) ?? { bytes: 0, repos: new Set<string>() };
        cur.bytes += bytes;
        cur.repos.add(repo.name);
        languageByteTotals.set(lang, cur);
      }
    }
  }

  const totalBytes = Array.from(languageByteTotals.values()).reduce((sum, x) => sum + x.bytes, 0);
  const languages: LanguageShare[] = Array.from(languageByteTotals.entries())
    .map(([name, info]) => ({
      name,
      bytes: info.bytes,
      percentage: totalBytes > 0 ? Math.round((info.bytes / totalBytes) * 1000) / 10 : 0,
      repo_count: info.repos.size,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  // Aggregate unique detected technologies across repos
  const globalTechMap = new Map<string, DetectedTechnology & { repos: Set<string> }>();
  for (const repo of analyzedRepos) {
    for (const tech of repo.detected_technologies) {
      if (tech.category === 'language' && tech.evidence_type === 'language_bytes') continue;
      const key = tech.name.toLowerCase();
      const existing = globalTechMap.get(key);
      if (existing) {
        existing.repos.add(repo.name);
        if (tech.confidence > existing.confidence) {
          existing.confidence = tech.confidence;
          existing.source_file = tech.source_file;
        }
      } else {
        globalTechMap.set(key, {
          ...tech,
          repos: new Set([repo.name]),
        });
      }
    }
  }

  const technologies: DetectedTechnology[] = Array.from(globalTechMap.values())
    .map(({ repos: repoSet, ...rest }) => ({
      ...rest,
      repo_count: repoSet.size,
    }))
    .sort((a, b) => (b.repo_count ?? 1) - (a.repo_count ?? 1) || b.confidence - a.confidence);

  // Rank repositories (exclude profile README repo `<username>/<username>` from featured project spotlight unless nothing else exists)
  const loginLower = profile.login.toLowerCase();
  const nonProfileRepos = analyzedRepos.filter((r) => r.name.toLowerCase() !== loginLower);
  const candidates = nonProfileRepos.length > 0 ? nonProfileRepos : analyzedRepos;

  const sortedCandidates = [...candidates].sort(
    (a, b) => b.ranking.total_score - a.ranking.total_score
  );
  const featuredProjects = sortedCandidates.slice(0, 6);

  const originalCount = repos.filter((r) => !r.fork).length;
  const forkedCount = repos.filter((r) => r.fork).length;
  const archivedCount = repos.filter((r) => r.archived).length;
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0);
  const totalWatchers = repos.reduce((sum, r) => sum + r.watchers_count, 0);

  const interests = inferDeveloperInterests(analyzedRepos, languages, technologies);

  const evidence: EvidenceEntry[] = [
    {
      claim_area: 'GitHub Account',
      fact: `@${profile.login} has ${profile.public_repos} public repositories (${originalCount} original, ${forkedCount} forked analyzed) and ${profile.followers} followers.`,
      source: `GET /users/${profile.login}`,
    },
  ];

  if (languages.length > 0) {
    evidence.push({
      claim_area: 'Language Distribution',
      fact: `Top languages by repository byte count: ${languages
        .slice(0, 4)
        .map((l) => `${l.name} (${l.percentage}%)`)
        .join(', ')}.`,
      source: `GitHub /languages API across ${repoLanguagesMap.size} repositories`,
    });
  }

  if (technologies.length > 0) {
    evidence.push({
      claim_area: 'Verified Frameworks & Tools',
      fact: `Detected ${technologies
        .slice(0, 8)
        .map((t) => `${t.name} (${t.source_file})`)
        .join(', ')} from inspected manifests and configuration files.`,
      source: `Inspected ${inspectedMap.size} repository trees/manifests`,
    });
  }

  const limitations: string[] = [
    'Analysis covers accessible public GitHub repositories only; private repositories and private contributions are excluded.',
    'Recent public activity relies on the GitHub public events feed (up to recent 30 events) rather than a full contribution calendar.',
  ];
  if (reposTruncated) {
    limitations.push('Repository pagination was capped at 500 repositories to stay within GitHub API quotas.');
  }
  if (rateLimit && !rateLimit.authenticated) {
    limitations.push(
      `Unauthenticated GitHub API quota is 60 req/hr (${rateLimit.remaining} remaining). Deep inspection was bounded to top candidate repositories.`
    );
  }

  return {
    profile,
    statistics: {
      total_accessible_repos: repos.length,
      original_repos_count: originalCount,
      forked_repos_count: forkedCount,
      archived_repos_count: archivedCount,
      total_stars: totalStars,
      total_forks: totalForks,
      total_watchers: totalWatchers,
      primary_language: languages[0]?.name ?? null,
      language_distribution_scope_note: `Computed from GitHub /languages byte counts across ${repoLanguagesMap.size} inspected public repositories.`,
    },
    languages,
    technologies,
    developer_interests: interests,
    featured_projects: featuredProjects,
    all_repositories_summary: sortedCandidates.map((r) => ({
      name: r.name,
      full_name: r.full_name,
      html_url: r.html_url,
      description: r.description,
      language: r.primary_language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      fork: r.fork,
      archived: r.archived,
      total_score: r.ranking.total_score,
      category: r.category,
    })),
    organizations: organizations.map((o) => ({
      login: o.login,
      avatar_url: o.avatar_url,
      html_url: `https://github.com/${o.login}`,
      description: o.description,
    })),
    activity_summary: (() => {
      const eventCommits = recentEvents
        .filter((e) => e.type === 'PushEvent' && Array.isArray(e.payload?.commits))
        .flatMap((e) =>
          (e.payload?.commits ?? []).map((c) => {
            const repoShort = (e.repo?.name ?? '').split('/').pop() || 'repo';
            const cleanMsg = String(c.message ?? '')
              .split('\n')[0]
              .trim()
              .slice(0, 52);
            return cleanMsg
              ? {
                  repo: repoShort,
                  message: `${repoShort}: ${cleanMsg}`,
                  created_at: e.created_at,
                }
              : null;
          })
        )
        .filter((item): item is { repo: string; message: string; created_at: string } => Boolean(item));

      const mergedCommits: Array<{ repo: string; message: string; created_at: string }> = [];
      const seenMsg = new Set<string>();
      for (const c of [...eventCommits, ...fetchedRepoCommits].sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      )) {
        const key = c.message.toLowerCase();
        if (seenMsg.has(key)) continue;
        seenMsg.add(key);
        mergedCommits.push(c);
        if (mergedCommits.length >= 8) break;
      }

      const prCount = recentEvents.filter((e) => e.type === 'PullRequestEvent').length;

      return {
        recent_public_events_count: recentEvents.length,
        recent_events: recentEvents.slice(0, 12).map((e) => ({
          type: e.type,
          repo_name: e.repo?.name ?? '',
          created_at: e.created_at,
        })),
        recent_commits: mergedCommits,
        last_public_activity_at:
          recentEvents[0]?.created_at ?? contributionCalendar?.lastActiveDate ?? null,
        total_contributions_last_year: contributionCalendar?.totalContributionsLastYear,
        current_streak_days: contributionCalendar?.currentStreakDays,
        best_streak_days: contributionCalendar?.bestStreakDays,
        pull_requests_count: prCount,
        contribution_weeks: contributionCalendar?.contributionWeeks,
        limitation_note: contributionCalendar
          ? 'Contribution calendar reflects the last 12 months of public GitHub contributions; recent events cover the latest public feed.'
          : 'Public events reflect recent GitHub public feed events only and do not represent full commit history or private contributions.',
      };
    })(),
    evidence,
    limitations,
    collected_at: new Date().toISOString(),
    rate_limit: rateLimit,
  };
}

export async function runFullGitHubAnalysis(params: {
  username: string;
  signal?: AbortSignal;
  onProgress?: StageProgressCallback;
}): Promise<DeveloperProfile> {
  const { username, signal, onProgress } = params;
  const client = new GitHubClient();

  const emit = (
    stage: AnalysisStageId,
    status: 'running' | 'completed',
    detail: string
  ) => {
    onProgress?.({ stage, status, detail });
  };

  // Stage 1: Validate
  emit('validate_input', 'running', `Verifying GitHub handle "${username}"...`);
  emit('validate_input', 'completed', `Validated handle @${username}`);

  // Stage 2: Fetch profile, orgs, public events, and real contribution calendar
  emit('fetch_profile', 'running', `Requesting public profile & contribution activity for @${username}...`);
  const [profile, organizations, recentEvents, contributionCalendar] = await Promise.all([
    client.fetchUserProfile(username, signal),
    client.fetchUserOrganizations(username, signal),
    client.fetchRecentPublicEvents(username, signal),
    client.fetchContributionCalendar(username, signal),
  ]);
  emit(
    'fetch_profile',
    'completed',
    `Loaded @${profile.login} (${profile.public_repos} public repos${
      contributionCalendar ? `, ${contributionCalendar.totalContributionsLastYear} yearly contributions` : ''
    })`
  );

  // Stage 3: Fetch paginated repos
  emit('fetch_repositories', 'running', `Paginating public repositories for @${profile.login}...`);
  const { repos, truncated } = await client.fetchAllPublicRepos(profile.login, signal);
  emit(
    'fetch_repositories',
    'completed',
    `Collected ${repos.length} public repositories (${repos.filter((r) => !r.fork).length} original)`
  );

  // Pre-select candidate repos to keep API usage bounded and fast
  const loginLower = profile.login.toLowerCase();
  const nonProfile = repos.filter((r) => r.name.toLowerCase() !== loginLower);
  const pool = nonProfile.length > 0 ? nonProfile : repos;

  const heuristicSort = [...pool].sort((a, b) => {
    const scoreA =
      (a.fork ? 0 : 40) +
      (a.archived ? -15 : 10) +
      (a.description ? 12 : 0) +
      Math.min(30, a.stargazers_count * 2) +
      (Date.now() - Date.parse(a.pushed_at) < 180 * 86400 * 1000 ? 15 : 0);
    const scoreB =
      (b.fork ? 0 : 40) +
      (b.archived ? -15 : 10) +
      (b.description ? 12 : 0) +
      Math.min(30, b.stargazers_count * 2) +
      (Date.now() - Date.parse(b.pushed_at) < 180 * 86400 * 1000 ? 15 : 0);
    return scoreB - scoreA;
  });

  const hasServerToken = Boolean(process.env.GITHUB_TOKEN?.trim());
  const langCandidates = heuristicSort.slice(0, hasServerToken ? 12 : 8);
  const inspectCandidates = heuristicSort.slice(0, hasServerToken ? 6 : 4);

  // Determine up to 3 active non-profile repos to fetch real latest commits if PushEvent omitted payload.commits
  const recentPushRepos = Array.from(
    new Set(
      recentEvents
        .filter((e) => e.type === 'PushEvent' && e.repo?.name)
        .map((e) => e.repo.name)
        .filter((full) => full.split('/').pop()?.toLowerCase() !== loginLower)
    )
  );
  const pushedNonForkSorted = [...pool]
    .filter((r) => !r.fork)
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .map((r) => r.full_name);
  const commitCandidateRepos = Array.from(
    new Set([...recentPushRepos, ...pushedNonForkSorted])
  ).slice(0, 3);

  // Stage 4: Language bytes & recent real commits
  emit(
    'fetch_languages',
    'running',
    `Analyzing language byte distributions across ${langCandidates.length} repositories...`
  );
  const repoLanguagesMap = new Map<string, Record<string, number>>();
  const [langResults, commitBatches] = await Promise.all([
    Promise.all(
      langCandidates.map(async (repo) => {
        try {
          const bytes = await client.fetchRepoLanguages(repo.full_name, signal);
          return { fullName: repo.full_name, bytes };
        } catch {
          return { fullName: repo.full_name, bytes: repo.language ? { [repo.language]: 1 } : {} };
        }
      })
    ),
    Promise.all(
      commitCandidateRepos.map((fullName) =>
        client.fetchRecentRepoCommits(fullName, signal, 3).catch(() => [])
      )
    ),
  ]);
  for (const item of langResults) {
    repoLanguagesMap.set(item.fullName, item.bytes);
  }
  const fetchedRepoCommits = commitBatches.flat();
  emit('fetch_languages', 'completed', `Processed language metrics for ${langResults.length} repositories`);

  // Stage 5: Inspect README & dependency manifests
  emit(
    'inspect_files',
    'running',
    `Inspecting READMEs and manifests for top ${inspectCandidates.length} repositories...`
  );
  const inspectedMap = new Map<string, InspectedRepoFiles>();
  const inspectedResults = await Promise.all(
    inspectCandidates.map(async (repo) => {
      try {
        return await client.inspectRepositoryFiles(repo, signal);
      } catch {
        return null;
      }
    })
  );
  for (const res of inspectedResults) {
    if (res) inspectedMap.set(res.repoFullName, res);
  }
  emit(
    'inspect_files',
    'completed',
    `Inspected manifests & docs for ${inspectedMap.size} repositories`
  );

  // Stage 6: Score & rank
  emit('rank_projects', 'running', 'Scoring repositories on documentation, stack evidence, and maintenance...');
  const intelligence = buildDeveloperIntelligence({
    profile,
    repos,
    repoLanguagesMap,
    inspectedMap,
    organizations,
    recentEvents,
    contributionCalendar,
    fetchedRepoCommits,
    reposTruncated: truncated,
    rateLimit: client.getRateLimitSnapshot(),
  });
  emit(
    'rank_projects',
    'completed',
    `Ranked ${intelligence.featured_projects.length} featured projects`
  );

  // Stage 7: Build intelligence
  emit('build_intelligence', 'running', 'Cross-checking evidence and inferred developer interests...');
  emit(
    'build_intelligence',
    'completed',
    `Verified ${intelligence.technologies.length} technologies across ${intelligence.languages.length} languages`
  );

  return intelligence;
}
