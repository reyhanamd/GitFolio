import { NextRequest, NextResponse } from 'next/server';
import {
  consumeOAuthStateBinding,
  createGitHubSession,
  getGitHubOAuthConfigStatus,
  GITHUB_SESSION_COOKIE,
  OAUTH_NONCE_COOKIE,
  renderOAuthCallbackHtml,
} from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams;
  const oauthError = search.get('error');
  if (oauthError) {
    return new NextResponse(
      renderOAuthCallbackHtml({ ok: false, errorMessage: `GitHub returned: ${oauthError}` }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const code = search.get('code') || '';
  const state = search.get('state') || '';
  const nonceCookie = req.cookies.get(OAUTH_NONCE_COOKIE)?.value;

  if (!code || !consumeOAuthStateBinding(state, nonceCookie)) {
    return new NextResponse(
      renderOAuthCallbackHtml({
        ok: false,
        errorMessage: 'OAuth state verification failed or expired. Please try connecting again.',
      }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const oauth = getGitHubOAuthConfigStatus(req);
  if (!oauth.configured) {
    return new NextResponse(
      renderOAuthCallbackHtml({ ok: false, errorMessage: 'GitHub OAuth is not configured.' }),
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        code,
        redirect_uri: oauth.redirectUri,
      }),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      return new NextResponse(
        renderOAuthCallbackHtml({
          ok: false,
          errorMessage: tokenJson.error_description || 'Could not exchange authorization code.',
        }),
        { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${tokenJson.access_token}`,
        'User-Agent': 'DevProfile-AI-OAuth/1.0',
      },
    });
    if (!userRes.ok) {
      return new NextResponse(
        renderOAuthCallbackHtml({ ok: false, errorMessage: 'Failed to load GitHub account details.' }),
        { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    const ghUser = (await userRes.json()) as {
      login: string;
      avatar_url: string;
      name: string | null;
    };

    const sessionId = createGitHubSession({
      accessToken: tokenJson.access_token,
      login: ghUser.login,
      avatarUrl: ghUser.avatar_url,
      name: ghUser.name,
    });

    const res = new NextResponse(renderOAuthCallbackHtml({ ok: true }), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
    res.cookies.delete(OAUTH_NONCE_COOKIE);
    res.cookies.set(GITHUB_SESSION_COOKIE, sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 60 * 60 * 6,
    });
    return res;
  } catch {
    return new NextResponse(
      renderOAuthCallbackHtml({ ok: false, errorMessage: 'Unexpected OAuth exchange error.' }),
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
