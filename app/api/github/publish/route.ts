import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getGitHubSession,
  GITHUB_SESSION_COOKIE,
  isAllowedRequestOrigin,
} from '@/lib/devprofile/oauth';

const PublishAssetSchema = z.object({
  path: z.string().regex(/^(?:pixel-studio|studio-assets)\/[a-zA-Z0-9_-]+\.svg$/),
  content: z.string().min(1).max(300000),
});

const PublishSchema = z.object({
  markdown: z.string().min(1).max(200000),
  commitMessage: z.string().min(3).max(160).default('Update GitHub profile README via GitFolio README Studio'),
  confirmOverwrite: z.boolean().default(false),
  createRepoIfMissing: z.boolean().default(true),
  assets: z.array(PublishAssetSchema).max(12).optional(),
});

export async function POST(req: NextRequest) {
  if (!isAllowedRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const sessionId = req.cookies.get(GITHUB_SESSION_COOKIE)?.value;
  const session = getGitHubSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: 'Please connect GitHub before publishing.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = PublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid publish payload.' },
      { status: 400 }
    );
  }

  const { markdown, commitMessage, confirmOverwrite, createRepoIfMissing, assets } = parsed.data;
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${session.accessToken}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
    'User-Agent': 'GitFolio-README-Studio/1.0',
  };

  const repoFullName = `${session.login}/${session.login}`;
  const repoCheckRes = await fetch(`https://api.github.com/repos/${repoFullName}`, {
    headers,
    cache: 'no-store',
  });

  if (repoCheckRes.status === 404) {
    if (!createRepoIfMissing) {
      return NextResponse.json(
        { error: `Profile repository ${repoFullName} does not exist.` },
        { status: 404 }
      );
    }
    const createRes = await fetch('https://api.github.com/user/repos', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: session.login,
        description: `${session.login}'s GitHub Profile README`,
        private: false,
        auto_init: false,
      }),
    });
    if (!createRes.ok) {
      const errBody = await createRes.text().catch(() => '');
      return NextResponse.json(
        { error: `Failed to create ${repoFullName}: ${errBody.slice(0, 180)}` },
        { status: 502 }
      );
    }
  } else if (!repoCheckRes.ok) {
    return NextResponse.json(
      { error: `Could not verify ${repoFullName} (HTTP ${repoCheckRes.status}).` },
      { status: 502 }
    );
  }

  // Check if README.md already exists to prevent silent overwrites
  const existingRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/contents/README.md`,
    { headers, cache: 'no-store' }
  );

  let sha: string | undefined;
  if (existingRes.ok) {
    const existingData = (await existingRes.json()) as { sha?: string };
    sha = existingData.sha;
    if (!confirmOverwrite) {
      return NextResponse.json(
        {
          error:
            'An existing README.md was found in your profile repository. Explicit overwrite confirmation is required.',
          code: 'OVERWRITE_CONFIRMATION_REQUIRED',
        },
        { status: 409 }
      );
    }
  } else if (existingRes.status !== 404) {
    return NextResponse.json(
      { error: `Could not inspect existing README.md (HTTP ${existingRes.status}).` },
      { status: 502 }
    );
  }

  // Commit optional pixel-studio SVG assets first if supplied
  if (assets && assets.length > 0) {
    for (const asset of assets) {
      let existingAssetSha: string | undefined;
      const checkAsset = await fetch(
        `https://api.github.com/repos/${repoFullName}/contents/${asset.path}`,
        { headers, cache: 'no-store' }
      );
      if (checkAsset.ok) {
        const assetJson = (await checkAsset.json()) as { sha?: string };
        existingAssetSha = assetJson.sha;
      }

      const putAsset = await fetch(
        `https://api.github.com/repos/${repoFullName}/contents/${asset.path}`,
        {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            message: `${commitMessage} (${asset.path})`,
            content: Buffer.from(asset.content, 'utf8').toString('base64'),
            ...(existingAssetSha ? { sha: existingAssetSha } : {}),
          }),
        }
      );
      if (!putAsset.ok) {
        const errText = await putAsset.text().catch(() => '');
        return NextResponse.json(
          { error: `Failed to upload ${asset.path}: ${errText.slice(0, 140)}` },
          { status: 502 }
        );
      }
    }
  }

  const putRes = await fetch(`https://api.github.com/repos/${repoFullName}/contents/README.md`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: Buffer.from(markdown, 'utf8').toString('base64'),
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    return NextResponse.json(
      { error: `GitHub commit failed (${putRes.status}): ${errText.slice(0, 180)}` },
      { status: 502 }
    );
  }

  const putData = (await putRes.json()) as {
    content?: { html_url?: string };
  };

  return NextResponse.json({
    published: true,
    fileUrl: putData.content?.html_url || `https://github.com/${repoFullName}`,
  });
}
