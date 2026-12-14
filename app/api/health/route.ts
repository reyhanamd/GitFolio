import { NextRequest, NextResponse } from 'next/server';
import { getGeminiConfigStatus } from '@/lib/devprofile/ai/gemini.client';
import { getNvidiaNimConfigStatus } from '@/lib/devprofile/ai/nvidia.client';
import { getGitHubOAuthConfigStatus } from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const geminiConfig = getGeminiConfigStatus();
  const nvidiaConfig = getNvidiaNimConfigStatus();
  const aiConfigured = geminiConfig.configured || nvidiaConfig.configured;
  const githubOAuth = getGitHubOAuthConfigStatus(req);
  const hasServerToken = Boolean(process.env.GITHUB_TOKEN?.trim());

  return NextResponse.json({
    appUrl: githubOAuth.origin,
    ai: {
      configured: aiConfigured,
      hasApiKey: aiConfigured,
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
