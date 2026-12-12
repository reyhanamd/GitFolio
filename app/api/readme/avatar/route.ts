import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface CachedAvatar {
  bytes: Uint8Array;
  contentType: string;
  expiresAt: number;
}

const g = globalThis as unknown as {
  __devprofile_avatar_png_cache__?: Map<string, CachedAvatar>;
};

function getCache(): Map<string, CachedAvatar> {
  if (!g.__devprofile_avatar_png_cache__) {
    g.__devprofile_avatar_png_cache__ = new Map();
  }
  return g.__devprofile_avatar_png_cache__;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const user = (sp.get('user') || '').trim().replace(/[^a-zA-Z0-9-]/g, '');
  const rawUrl = (sp.get('url') || '').trim();
  const sizeParam = Number(sp.get('s') || 240);
  const size = Number.isFinite(sizeParam) ? Math.min(460, Math.max(48, Math.round(sizeParam))) : 240;

  let targetUrl: string | null = null;
  if (rawUrl && /^https:\/\/avatars\.githubusercontent\.com\//i.test(rawUrl)) {
    try {
      const u = new URL(rawUrl);
      u.searchParams.set('s', String(size));
      targetUrl = u.toString();
    } catch {
      targetUrl = null;
    }
  }
  if (!targetUrl && user) {
    targetUrl = `https://avatars.githubusercontent.com/${encodeURIComponent(user)}?s=${size}`;
  }
  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing valid GitHub username or avatar URL' }, { status: 400 });
  }

  const cache = getCache();
  const hit = cache.get(targetUrl);
  if (hit && hit.expiresAt > Date.now()) {
    return new NextResponse(Buffer.from(hit.bytes), {
      status: 200,
      headers: {
        'Content-Type': hit.contentType,
        'Cache-Control': 'public, max-age=1800, stale-while-revalidate=3600',
      },
    });
  }

  try {
    const res = await fetch(targetUrl, {
      signal: AbortSignal.timeout(4000),
      headers: { 'User-Agent': 'GitFolio-README-Studio/1.0' },
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Could not download GitHub avatar' }, { status: 502 });
    }
    const contentType = res.headers.get('content-type') || 'image/png';
    if (!contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'Unexpected avatar content type' }, { status: 502 });
    }
    const bytes = new Uint8Array(await res.arrayBuffer());
    cache.set(targetUrl, {
      bytes,
      contentType,
      expiresAt: Date.now() + 30 * 60 * 1000,
    });
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=1800, stale-while-revalidate=3600',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Timeout downloading GitHub avatar' }, { status: 504 });
  }
}
