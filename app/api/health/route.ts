import { NextRequest, NextResponse } from 'next/server';
import { getNvidiaNimConfigStatus } from '@/lib/devprofile/ai/nvidia.client';
import { getGitHubOAuthConfigStatus } from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const aiConfig = getNvidiaNimConfigStatus();
  const githubOAuth = getGitHubOAuthConfigStatus(req);
  const hasServerToken = Boolean(process.env.GITHUB_TOKEN?.trim());

  return NextResponse.json({
    appUrl: githubOAuth.origin,
    ai: {
      configured: aiConfig.configured,
      hasApiKey: Boolean(aiConfig.apiKey),
    },
    githubApi: {
      hasServerToken,
    },
    githubOAuth: {
      configured: githubOAuth.configured,
      hasClientId: githubOAuth.hasClientId,
      hasClientSecret: githubOAuth.hasClientSecret,
      redirectUri: githubOAuth.redirectUri,
    },
  });
}
