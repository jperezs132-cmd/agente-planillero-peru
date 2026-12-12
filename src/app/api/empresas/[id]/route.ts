import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope, scopeWhere } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const empresa = await db.empresa.findFirst({
    where: { id, ...scope },
    include: {
      trabajadores: { orderBy: { apellidoPaterno: 'asc' } },
      planillas: { orderBy: { periodo: 'desc' } },
    },
  });
  if (!empresa) return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
  return NextResponse.json(empresa);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const data = await req.json();
  const r = await db.empresa.updateMany({
    where: { id, ...scope },
    data: {
      ruc: data.ruc,
      razonSocial: data.razonSocial,
      nombreComercial: data.nombreComercial || null,
      regimen: data.regimen,
      direccion: data.direccion || null,
      actividadEcon: data.actividadEcon || null,
      telefono: data.telefono || null,
      email: data.email || null,
      representante: data.representante || null,
    },
  });
  if (r.count === 0) return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
  return NextResponse.json(await db.empresa.findFirst({ where: { id, ...scope } }));
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const r = await db.empresa.deleteMany({ where: { id, ...scope } });
  if (r.count === 0) return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
