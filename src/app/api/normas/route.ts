import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const regimen = searchParams.get('regimen');
  const categoria = searchParams.get('categoria');
  const normas = await db.normaLaboral.findMany({
    where: {
      ...(regimen && regimen !== 'todos' ? { regimen } : {}),
      ...(categoria && categoria !== 'todas' ? { categoria } : {}),
    },
    orderBy: [{ orden: 'asc' }, { titulo: 'asc' }],
  });
  return NextResponse.json(normas);
}
