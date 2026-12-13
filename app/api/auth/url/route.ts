import { NextRequest, NextResponse } from 'next/server';
import {
  createOAuthStateBinding,
  getGitHubOAuthConfigStatus,
  OAUTH_NONCE_COOKIE,
} from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const oauth = getGitHubOAuthConfigStatus(req);
  if (!oauth.configured) {
    return NextResponse.json(
      {
        error:
          'GitHub OAuth is not configured on the server. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.',
        redirectUri: oauth.redirectUri,
      },
      { status: 503 }
    );
  }

  const { state, nonce } = createOAuthStateBinding();
  const params = new URLSearchParams({
    client_id: oauth.clientId,
    redirect_uri: oauth.redirectUri,
    scope: 'public_repo workflow read:user',
    state,
  });

  const url = `https://github.com/login/oauth/authorize?${params.toString()}`;
  const res = NextResponse.json({ url });
  res.cookies.set(OAUTH_NONCE_COOKIE, nonce, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
    maxAge: 600,
  });
  return res;
}
