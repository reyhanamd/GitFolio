import { NextRequest, NextResponse } from 'next/server';
import {
  deleteGitHubSession,
  GITHUB_SESSION_COOKIE,
  isAllowedRequestOrigin,
} from '@/lib/devprofile/oauth';

export async function POST(req: NextRequest) {
  if (!isAllowedRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const sessionId = req.cookies.get(GITHUB_SESSION_COOKIE)?.value;
  deleteGitHubSession(sessionId);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(GITHUB_SESSION_COOKIE);
  return res;
}
