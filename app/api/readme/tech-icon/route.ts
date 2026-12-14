import { NextRequest, NextResponse } from 'next/server';
import { renderStandaloneTechIconSvg } from '@/lib/devprofile/tech.icons.svg';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const name = (sp.get('name') || 'code').trim().slice(0, 64);
  const rawSize = Number(sp.get('size') || '18');
  const size = Number.isFinite(rawSize) ? Math.min(64, Math.max(12, Math.round(rawSize))) : 18;

  const svg = renderStandaloneTechIconSvg(name, size);
  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
