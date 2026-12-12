import { NextRequest, NextResponse } from 'next/server';
import { extractAndValidateGitHubUsername } from '@/lib/devprofile/schemas';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('username') || '';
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

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${repoName}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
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
      });
    }

    if (!repoRes.ok) {
      return NextResponse.json({
        repoName,
        repoExists: true,
        readmeExists: true,
        defaultBranch: 'main',
        repoUrl,
        editUrl: `${repoUrl}/edit/main/README.md`,
      });
    }

    const repoData = (await repoRes.json()) as { default_branch?: string };
    const defaultBranch = repoData.default_branch || 'main';

    const readmeRes = await fetch(
      `https://api.github.com/repos/${repoName}/contents/README.md`,
      {
        headers,
        cache: 'no-store',
        signal: AbortSignal.timeout(6000),
      }
    );

    const readmeExists = readmeRes.ok;
    const editUrl = readmeExists
      ? `${repoUrl}/edit/${encodeURIComponent(defaultBranch)}/README.md`
      : `${repoUrl}/new/${encodeURIComponent(defaultBranch)}?filename=README.md`;

    return NextResponse.json({
      repoName,
      repoExists: true,
      readmeExists,
      defaultBranch,
      repoUrl,
      editUrl,
    });
  } catch {
    return NextResponse.json({
      repoName,
      repoExists: true,
      readmeExists: true,
      defaultBranch: 'main',
      repoUrl,
      editUrl: `${repoUrl}/edit/main/README.md`,
    });
  }
}
