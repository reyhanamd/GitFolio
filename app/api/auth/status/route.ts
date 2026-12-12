import { NextRequest, NextResponse } from 'next/server';
import { getGitHubSession, GITHUB_SESSION_COOKIE } from '@/lib/devprofile/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sessionId = req.cookies.get(GITHUB_SESSION_COOKIE)?.value;
  const session = getGitHubSession(sessionId);

  if (!session) {
    return NextResponse.json({ connected: false, login: null, avatarUrl: null });
  }

  return NextResponse.json({
    connected: true,
    login: session.login,
    avatarUrl: session.avatarUrl,
    name: session.name,
  });
}
