import { NextRequest, NextResponse } from 'next/server';
import { extractAndValidateGitHubUsername } from '@/lib/devprofile/schemas';

export const dynamic = 'force-dynamic';

const TRACKED_ASSET_FILES = [
  'room.svg',
  'hero.svg',
  'about.svg',
  'stats.svg',
  'stack.svg',
  'activity.svg',
  'project-1.svg',
  'project-2.svg',
  'project-3.svg',
  'project-4.svg',
  'project-5.svg',
  'project-6.svg',
];

async function checkRawFileExists(
  repoName: string,
  branch: string,
  path: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/${repoName}/${encodeURIComponent(branch)}/${path}?ts=${Date.now()}`,
      {
        method: 'HEAD',
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('username') || '';
  const assetDirParam = req.nextUrl.searchParams.get('assetDir');
  const assetDir =
    assetDirParam === 'studio-assets' ? 'studio-assets' : 'pixel-studio';

  const validated = extractAndValidateGitHubUsername(raw);
  if (!validated.valid) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const username = validated.username;
  const repoName = `${username}/${username}`;
  const repoUrl = `https://github.com/${repoName}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'GitFolio-README-Studio/1.0',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let repoExists = true;
  let readmeExists = false;
  let defaultBranch = 'main';
  let liveReadmeText: string | null = null;

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${repoName}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (repoRes.status === 404) {
      return NextResponse.json({
        repoName,
        repoExists: false,
        readmeExists: false,
        defaultBranch: 'main',
        repoUrl,
        editUrl: `https://github.com/new?name=${encodeURIComponent(username)}&description=${encodeURIComponent(
          `${username}'s GitHub Profile`
        )}`,
        liveReadmeHasAvatar: false,
        liveReadmeUsesOldAbout: false,
        existingAssetPaths: [],
      });
    }

    if (repoRes.ok) {
      const repoData = (await repoRes.json()) as { default_branch?: string };
      if (repoData.default_branch) defaultBranch = repoData.default_branch;
    }
  } catch {
    // Fall back to raw.githubusercontent.com probe below
  }

  // Always inspect live README.md via raw.githubusercontent.com (exempt from REST quota)
  for (const branchCandidate of Array.from(new Set([defaultBranch, 'main', 'master']))) {
    try {
      const rawReadmeRes = await fetch(
        `https://raw.githubusercontent.com/${repoName}/${encodeURIComponent(branchCandidate)}/README.md?ts=${Date.now()}`,
        { cache: 'no-store', signal: AbortSignal.timeout(5000) }
      );
      if (rawReadmeRes.ok) {
        defaultBranch = branchCandidate;
        readmeExists = true;
        liveReadmeText = await rawReadmeRes.text();
        break;
      }
    } catch {
      // Try next branch candidate
    }
  }

  if (!readmeExists) {
    try {
      const htmlRes = await fetch(repoUrl, {
        method: 'HEAD',
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      });
      repoExists = htmlRes.ok;
    } catch {
      repoExists = true;
    }
  }

  const liveReadmeHasUnifiedAbout = Boolean(
    liveReadmeText &&
      /<table>[\s\S]*?\.\/(pixel-studio|studio-assets)\/about\.svg[\s\S]*?avatars\.githubusercontent\.com[\s\S]*?<\/table>/i.test(
        liveReadmeText
      )
  );
  const liveReadmeHasAvatar = Boolean(
    liveReadmeText &&
      (/avatars\.githubusercontent\.com/i.test(liveReadmeText) || liveReadmeHasUnifiedAbout)
  );
  const liveReadmeUsesOldAbout = Boolean(
    liveReadmeText &&
      !liveReadmeHasUnifiedAbout &&
      (/!\[About [^\]]*\]\(\.\/(pixel-studio|studio-assets)\/about\.svg\)/.test(liveReadmeText) ||
        /<p>\s*<img src="\.\/(pixel-studio|studio-assets)\/about\.svg"[\s\S]*?<\/p>/.test(
          liveReadmeText
        ) ||
        /<a\b[^>]*>\s*<img\s+src="\.\/(pixel-studio|studio-assets)\/about\.svg"[^>]*>\s*<\/a>/i.test(
          liveReadmeText
        ))
  );

  let existingAssetPaths: string[] = [];
  if (repoExists) {
    const candidates = [
      ...TRACKED_ASSET_FILES.map((file) => `${assetDir}/${file}`),
      '.github/workflows/update-readme.yml',
      '.github/scripts/update-readme.mjs',
    ];
    const checks = await Promise.all(
      candidates.map(async (path) => ({
        path,
        exists: await checkRawFileExists(repoName, defaultBranch, path),
      }))
    );
    existingAssetPaths = checks.filter((c) => c.exists).map((c) => c.path);
  }

  let hasSingleFileGraphqlWorkflow = false;
  let autoUpdateBroken = false;
  let autoUpdateOutdated = false;
  let autoUpdateMode: 'single-workflow' | 'svg-script' | 'none' = 'none';

  if (repoExists && existingAssetPaths.includes('.github/workflows/update-readme.yml')) {
    try {
      const ymlRes = await fetch(
        `https://raw.githubusercontent.com/${repoName}/${encodeURIComponent(defaultBranch)}/.github/workflows/update-readme.yml?ts=${Date.now()}`,
        { cache: 'no-store', signal: AbortSignal.timeout(4500) }
      );
      if (ymlRes.ok) {
        const ymlText = await ymlRes.text();
        if (ymlText.includes('api.github.com/graphql') && !ymlText.includes('update-readme.mjs')) {
          hasSingleFileGraphqlWorkflow = true;
          autoUpdateMode = 'single-workflow';
        } else if (existingAssetPaths.includes('.github/scripts/update-readme.mjs')) {
          autoUpdateMode = 'svg-script';
        }
        if (!ymlText.includes('git pull --rebase') || !ymlText.includes('*/30 * * * *')) {
          autoUpdateOutdated = true;
        }
      }
    } catch {
      // Ignore transient raw probe failure
    }
  }

  if (
    repoExists &&
    !hasSingleFileGraphqlWorkflow &&
    existingAssetPaths.includes('.github/scripts/update-readme.mjs')
  ) {
    try {
      const mjsRes = await fetch(
        `https://raw.githubusercontent.com/${repoName}/${encodeURIComponent(defaultBranch)}/.github/scripts/update-readme.mjs?ts=${Date.now()}`,
        { cache: 'no-store', signal: AbortSignal.timeout(4500) }
      );
      if (mjsRes.ok) {
        const mjsText = await mjsRes.text();
        if (!mjsText.includes('run().catch(') || !mjsText.includes('process.exit(1)')) {
          autoUpdateBroken = true;
        } else if (!mjsText.includes('renderTechIconSvg')) {
          autoUpdateOutdated = true;
        }
      }
    } catch {
      // Ignore transient raw probe failure
    }
  }

  const autoUpdateConfigured =
    hasSingleFileGraphqlWorkflow ||
    (existingAssetPaths.includes('.github/workflows/update-readme.yml') &&
      existingAssetPaths.includes('.github/scripts/update-readme.mjs'));

  const editUrl = readmeExists
    ? `${repoUrl}/edit/${encodeURIComponent(defaultBranch)}/README.md`
    : `${repoUrl}/new/${encodeURIComponent(defaultBranch)}?filename=README.md`;

  return NextResponse.json({
    repoName,
    repoExists,
    readmeExists,
    defaultBranch,
    repoUrl,
    editUrl,
    liveReadmeHasAvatar,
    liveReadmeUsesOldAbout,
    autoUpdateConfigured,
    autoUpdateMode,
    autoUpdateBroken,
    autoUpdateOutdated,
    existingAssetPaths,
  });
}
