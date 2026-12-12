import { NextRequest, NextResponse } from 'next/server';
import { getGitHubSession, GITHUB_SESSION_COOKIE } from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sessionId = req.cookies.get(GITHUB_SESSION_COOKIE)?.value;
  const session = getGitHubSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated with GitHub.' }, { status: 401 });
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${session.accessToken}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'DevProfile-AI-Publisher/1.0',
  };

  const repoFullName = `${session.login}/${session.login}`;
  const repoRes = await fetch(`https://api.github.com/repos/${repoFullName}`, {
    headers,
    cache: 'no-store',
  });

  if (repoRes.status === 404) {
    return NextResponse.json({
      repoName: repoFullName,
      repoExists: false,
      readmeExists: false,
      existingPreview: null,
      htmlUrl: `https://github.com/${repoFullName}`,
    });
  }

  if (!repoRes.ok) {
    return NextResponse.json(
      { error: `Failed to inspect ${repoFullName} on GitHub (HTTP ${repoRes.status}).` },
      { status: 502 }
    );
  }

  const readmeRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/contents/README.md`,
    { headers, cache: 'no-store' }
  );

  if (readmeRes.status === 404) {
    return NextResponse.json({
      repoName: repoFullName,
      repoExists: true,
      readmeExists: false,
      existingPreview: null,
      htmlUrl: `https://github.com/${repoFullName}`,
    });
  }

  if (!readmeRes.ok) {
    return NextResponse.json(
      { error: `Could not check existing README.md (HTTP ${readmeRes.status}).` },
      { status: 502 }
    );
  }

  const readmeData = (await readmeRes.json()) as {
    content?: string;
    encoding?: string;
    sha?: string;
  };
  let existingPreview: string | null = null;
  if (readmeData.content && readmeData.encoding === 'base64') {
    existingPreview = Buffer.from(readmeData.content, 'base64').toString('utf8').slice(0, 600);
  }

  return NextResponse.json({
    repoName: repoFullName,
    repoExists: true,
    readmeExists: true,
    existingPreview,
    htmlUrl: `https://github.com/${repoFullName}`,
  });
}
