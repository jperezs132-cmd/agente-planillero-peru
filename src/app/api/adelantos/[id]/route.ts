import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope, scopeWhere } from '@/lib/auth';

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const r = await db.adelanto.deleteMany({ where: { id, ...scope } });
  if (r.count === 0) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
