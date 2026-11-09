import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const planilla = await db.planilla.findUnique({
    where: { id },
    include: { empresa: true, detalles: { include: { trabajador: true } } },
  });
  if (!planilla) return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
  return NextResponse.json(planilla);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.planilla.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
