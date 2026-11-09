import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const empresa = await db.empresa.findUnique({
    where: { id },
    include: {
      trabajadores: { orderBy: { apellidoPaterno: 'asc' } },
      planillas: { orderBy: { periodo: 'desc' } },
    },
  });
  if (!empresa) return NextResponse.json({ error: 'No encontrada' }, { status: 404 });
  return NextResponse.json(empresa);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await req.json();
  const empresa = await db.empresa.update({
    where: { id },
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
  return NextResponse.json(empresa);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.empresa.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
