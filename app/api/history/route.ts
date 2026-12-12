import { NextRequest, NextResponse } from 'next/server';
import { deleteReadmeGeneration, listReadmeGenerations } from '@/lib/devprofile/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username') || undefined;
  const items = listReadmeGenerations(username, 20);
  return NextResponse.json({ items });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing history record id.' }, { status: 400 });
  }
  const deleted = deleteReadmeGeneration(id);
  return NextResponse.json({ deleted });
}
