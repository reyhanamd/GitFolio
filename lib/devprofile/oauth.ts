import crypto from 'node:crypto';
import { NextRequest } from 'next/server';

export const OAUTH_NONCE_COOKIE = 'oauth_state_nonce';
export const GITHUB_SESSION_COOKIE = 'devprofile_gh_session';

export interface GitHubOAuthSession {
  accessToken: string;
  login: string;
  avatarUrl: string;
  name: string | null;
  createdAt: number;
}

interface PendingStateEntry {
  nonceHash: string;
  expiresAt: number;
}

const g = globalThis as unknown as {
  __devprofile_oauth_states__?: Map<string, PendingStateEntry>;
  __devprofile_oauth_sessions__?: Map<string, GitHubOAuthSession>;
};

function getPendingStateStore(): Map<string, PendingStateEntry> {
  if (!g.__devprofile_oauth_states__) {
    g.__devprofile_oauth_states__ = new Map<string, PendingStateEntry>();
  }
  return g.__devprofile_oauth_states__;
}

function getSessionStore(): Map<string, GitHubOAuthSession> {
  if (!g.__devprofile_oauth_sessions__) {
    g.__devprofile_oauth_sessions__ = new Map<string, GitHubOAuthSession>();
  }
  return g.__devprofile_oauth_sessions__;
}

export function getGitHubOAuthConfigStatus(req?: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim() || '';
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim() || '';
  const origin = resolveAppOrigin(req);

  return {
    configured: Boolean(clientId && clientSecret),
    hasClientId: Boolean(clientId),
    hasClientSecret: Boolean(clientSecret),
    clientId,
    clientSecret,
    redirectUri: `${origin}/auth/callback`,
    origin,
  };
}

export function resolveAppOrigin(req?: NextRequest): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && /^https?:\/\//i.test(appUrl) && !appUrl.includes('MY_APP_URL')) {
    return appUrl.replace(/\/$/, '');
  }
  if (req) {
    const proto = req.headers.get('x-forwarded-proto') || 'http';
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
    return `${proto}://${host}`;
  }
  return 'http://localhost:3000';
}

export function isAllowedRequestOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');
  const expected = resolveAppOrigin(req);
  const host = req.headers.get('host');
  const fwdHost = req.headers.get('x-forwarded-host');
  const candidates = [origin, referer].filter((v): v is string => Boolean(v));
  if (candidates.length === 0) return false;

  return candidates.some((candidate) => {
    try {
      const parsed = new URL(candidate);
      return (
        `${parsed.protocol}//${parsed.host}` === expected ||
        (Boolean(host) && parsed.host === host) ||
        (Boolean(fwdHost) && parsed.host === fwdHost)
      );
    } catch {
      return false;
    }
  });
}

export function hashNonce(nonce: string): string {
  return crypto.createHash('sha256').update(nonce).digest('hex');
}

export function createOAuthStateBinding(): { state: string; nonce: string } {
  const store = getPendingStateStore();
  const now = Date.now();
  for (const [k, v] of store.entries()) {
    if (v.expiresAt < now) store.delete(k);
  }

  const state = crypto.randomBytes(24).toString('hex');
  const nonce = crypto.randomBytes(24).toString('hex');
  store.set(state, {
    nonceHash: hashNonce(nonce),
    expiresAt: now + 10 * 60 * 1000,
  });

  return { state, nonce };
}

export function consumeOAuthStateBinding(state: string, cookieNonce: string | undefined): boolean {
  if (!state || !cookieNonce) return false;
  const store = getPendingStateStore();
  const entry = store.get(state);
  store.delete(state);
  if (!entry || entry.expiresAt < Date.now()) return false;
  return entry.nonceHash === hashNonce(cookieNonce);
}

export function createGitHubSession(session: Omit<GitHubOAuthSession, 'createdAt'>): string {
  const id = crypto.randomBytes(24).toString('hex');
  getSessionStore().set(id, { ...session, createdAt: Date.now() });
  return id;
}

export function getGitHubSession(sessionId: string | undefined): GitHubOAuthSession | null {
  if (!sessionId) return null;
  return getSessionStore().get(sessionId) ?? null;
}

export function deleteGitHubSession(sessionId: string | undefined): void {
  if (!sessionId) return;
  getSessionStore().delete(sessionId);
}

export function renderOAuthCallbackHtml(params: {
  ok: boolean;
  errorMessage?: string;
}): string {
  const payload = params.ok
    ? { type: 'OAUTH_AUTH_SUCCESS' }
    : { type: 'OAUTH_AUTH_ERROR', error: params.errorMessage || 'Authentication failed' };

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>GitHub Authorization</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; text-align: center; color: #0f172a; background: #f8fafc; }
      .card { max-width: 420px; margin: 40px auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h2>${params.ok ? 'GitHub Connected' : 'Authorization Failed'}</h2>
      <p>${
        params.ok
          ? 'Authorization complete. This window will close automatically.'
          : 'You may close this window and retry from GitFolio README Studio.'
      }</p>
    </div>
    <script>
      (function() {
        var msg = ${JSON.stringify(payload)};
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(msg, window.location.origin);
        }
        setTimeout(function() { window.close(); }, 600);
      })();
    </script>
  </body>
</html>`;
}
