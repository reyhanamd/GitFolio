import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getGitHubSession,
  GITHUB_SESSION_COOKIE,
  isAllowedRequestOrigin,
} from '@/lib/devprofile/oauth';

const PublishAssetSchema = z.object({
  path: z
    .string()
    .regex(
      /^(?:(?:pixel-studio|studio-assets)\/[a-zA-Z0-9_-]+\.svg|\.github\/workflows\/update-readme\.yml|\.github\/scripts\/update-readme\.mjs)$/
    ),
  content: z.string().min(1).max(300000),
});

const PublishSchema = z.object({
  markdown: z.string().min(1).max(200000),
  commitMessage: z
    .string()
    .min(3)
    .max(160)
    .default('Update GitHub profile README via GitFolio README Studio'),
  confirmOverwrite: z.boolean().default(false),
  createRepoIfMissing: z.boolean().default(true),
  assets: z.array(PublishAssetSchema).max(16).optional(),
});

async function commitAtomicViaGitDataApi(params: {
  repoFullName: string;
  branch: string;
  headers: Record<string, string>;
  commitMessage: string;
  files: Array<{ path: string; content: string }>;
}): Promise<{ ok: true; commitSha: string } | { ok: false; emptyRepo: boolean; error: string }> {
  const { repoFullName, branch, headers, commitMessage, files } = params;

  const refRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/git/ref/heads/${encodeURIComponent(branch)}`,
    { headers, cache: 'no-store' }
  );

  if (refRes.status === 404 || refRes.status === 409) {
    return { ok: false, emptyRepo: true, error: 'Repository has no initial commit yet.' };
  }
  if (!refRes.ok) {
    const errText = await refRes.text().catch(() => '');
    return {
      ok: false,
      emptyRepo: false,
      error: `Failed to load branch ref (${refRes.status}): ${errText.slice(0, 140)}`,
    };
  }

  const refJson = (await refRes.json()) as { object?: { sha?: string } };
  const headCommitSha = refJson.object?.sha;
  if (!headCommitSha) {
    return { ok: false, emptyRepo: true, error: 'Missing branch HEAD commit SHA.' };
  }

  const commitRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/git/commits/${headCommitSha}`,
    { headers, cache: 'no-store' }
  );
  if (!commitRes.ok) {
    return {
      ok: false,
      emptyRepo: false,
      error: `Failed to inspect HEAD commit (${commitRes.status}).`,
    };
  }
  const commitJson = (await commitRes.json()) as { tree?: { sha?: string } };
  const baseTreeSha = commitJson.tree?.sha;
  if (!baseTreeSha) {
    return { ok: false, emptyRepo: false, error: 'HEAD commit has no base tree SHA.' };
  }

  const blobResults = await Promise.all(
    files.map(async (file) => {
      const blobRes = await fetch(`https://api.github.com/repos/${repoFullName}/git/blobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          content: Buffer.from(file.content, 'utf8').toString('base64'),
          encoding: 'base64',
        }),
      });
      if (!blobRes.ok) {
        const err = await blobRes.text().catch(() => '');
        throw new Error(`Blob upload failed for ${file.path}: ${err.slice(0, 120)}`);
      }
      const blobJson = (await blobRes.json()) as { sha: string };
      return {
        path: file.path,
        mode: '100644' as const,
        type: 'blob' as const,
        sha: blobJson.sha,
      };
    })
  );

  const treeRes = await fetch(`https://api.github.com/repos/${repoFullName}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: blobResults,
    }),
  });
  if (!treeRes.ok) {
    const err = await treeRes.text().catch(() => '');
    return {
      ok: false,
      emptyRepo: false,
      error: `Failed to create Git tree (${treeRes.status}): ${err.slice(0, 140)}`,
    };
  }
  const treeJson = (await treeRes.json()) as { sha?: string };
  if (!treeJson.sha) {
    return { ok: false, emptyRepo: false, error: 'Missing tree SHA in GitHub response.' };
  }

  const newCommitRes = await fetch(`https://api.github.com/repos/${repoFullName}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      tree: treeJson.sha,
      parents: [headCommitSha],
    }),
  });
  if (!newCommitRes.ok) {
    const err = await newCommitRes.text().catch(() => '');
    return {
      ok: false,
      emptyRepo: false,
      error: `Failed to create commit (${newCommitRes.status}): ${err.slice(0, 140)}`,
    };
  }
  const newCommitJson = (await newCommitRes.json()) as { sha?: string };
  if (!newCommitJson.sha) {
    return { ok: false, emptyRepo: false, error: 'Missing commit SHA in GitHub response.' };
  }

  const updateRefRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/git/refs/heads/${encodeURIComponent(branch)}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ sha: newCommitJson.sha, force: false }),
    }
  );
  if (!updateRefRes.ok) {
    const err = await updateRefRes.text().catch(() => '');
    return {
      ok: false,
      emptyRepo: false,
      error: `Failed to advance branch ${branch} (${updateRefRes.status}): ${err.slice(0, 140)}`,
    };
  }

  return { ok: true, commitSha: newCommitJson.sha };
}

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
  let defaultBranch = 'main';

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
        { status: 500 }
      );
    }
    const createdRepo = (await createRes.json().catch(() => ({}))) as { default_branch?: string };
    if (createdRepo.default_branch) defaultBranch = createdRepo.default_branch;
  } else if (!repoCheckRes.ok) {
    return NextResponse.json(
      { error: `Could not verify ${repoFullName} (HTTP ${repoCheckRes.status}).` },
      { status: 500 }
    );
  } else {
    const repoMeta = (await repoCheckRes.json().catch(() => ({}))) as { default_branch?: string };
    if (repoMeta.default_branch) defaultBranch = repoMeta.default_branch;
  }

  // Check if README.md already exists to prevent silent overwrites
  const existingRes = await fetch(
    `https://api.github.com/repos/${repoFullName}/contents/README.md`,
    { headers, cache: 'no-store' }
  );

  let existingReadmeSha: string | undefined;
  if (existingRes.ok) {
    const existingData = (await existingRes.json()) as { sha?: string };
    existingReadmeSha = existingData.sha;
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
      { status: 500 }
    );
  }

  const dedupedAssets = Array.from(
    new Map((assets || []).map((asset) => [asset.path, asset])).values()
  );
  const allFilesToCommit = [
    ...dedupedAssets,
    { path: 'README.md', content: markdown },
  ];

  // Try atomic single-commit push via Git Data API first (works when repo has a commit)
  try {
    const atomic = await commitAtomicViaGitDataApi({
      repoFullName,
      branch: defaultBranch,
      headers,
      commitMessage,
      files: allFilesToCommit,
    });
    if (atomic.ok) {
      return NextResponse.json({
        published: true,
        commitSha: atomic.commitSha,
        filesCommitted: allFilesToCommit.length,
        fileUrl: `https://github.com/${repoFullName}/blob/${encodeURIComponent(defaultBranch)}/README.md`,
        repoUrl: `https://github.com/${repoFullName}`,
      });
    }
    if (!atomic.emptyRepo) {
      // Fall back to Contents API below if Git Data API returned non-empty-repo error
    }
  } catch {
    // Fall back to Contents API for empty repos or edge cases
  }

  // Fallback / Initial commit for newly created empty repositories
  for (const asset of dedupedAssets) {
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
        { status: 500 }
      );
    }
  }

  const putRes = await fetch(`https://api.github.com/repos/${repoFullName}/contents/README.md`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: Buffer.from(markdown, 'utf8').toString('base64'),
      ...(existingReadmeSha ? { sha: existingReadmeSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    return NextResponse.json(
      { error: `GitHub commit failed (${putRes.status}): ${errText.slice(0, 180)}` },
      { status: 500 }
    );
  }

  const putData = (await putRes.json()) as {
    content?: { html_url?: string };
    commit?: { sha?: string };
  };

  return NextResponse.json({
    published: true,
    commitSha: putData.commit?.sha || null,
    filesCommitted: allFilesToCommit.length,
    fileUrl: putData.content?.html_url || `https://github.com/${repoFullName}`,
    repoUrl: `https://github.com/${repoFullName}`,
  });
}
