import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope, scopeWhere } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const t = await db.trabajador.findFirst({
    where: { id, ...scope },
    include: { empresa: true, detallesPlanilla: { include: { planilla: true }, orderBy: { createdAt: 'desc' }, take: 12 } },
  });
  if (!t) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  return NextResponse.json(t);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const data = await req.json();
  const r = await db.trabajador.updateMany({
    where: { id, ...scope },
    data: {
      dni: data.dni,
      nombres: data.nombres,
      apellidoPaterno: data.apellidoPaterno,
      apellidoMaterno: data.apellidoMaterno,
      cargo: data.cargo,
      area: data.area,
      fechaIngreso: new Date(data.fechaIngreso),
      fechaCese: data.fechaCese ? new Date(data.fechaCese) : null,
      tipoContrato: data.tipoContrato,
      regimenPension: data.regimenPension,
      afp: data.afp,
      cuspp: data.cuspp,
      bancoSueldo: data.bancoSueldo,
      ctaBancaria: data.ctaBancaria,
      situacion: data.situacion,
      hijos: data.hijos,
      asignacionFamiliar: data.asignacionFamiliar,
      horasSemanales: data.horasSemanales,
      horasDiarias: data.horasDiarias ?? 8,
      jornadaPattern: data.jornadaPattern || 'lun_sab_8h',
      diasLaboradosMes: data.diasLaboradosMes ?? 26,
      remuneracion: data.remuneracion,
      tipoRemuneracion: data.tipoRemuneracion,
      telefono: data.telefono,
      email: data.email,
      direccion: data.direccion,
    },
  });
  if (r.count === 0) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  return NextResponse.json(await db.trabajador.findFirst({ where: { id, ...scope } }));
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const { id } = await params;
  const r = await db.trabajador.deleteMany({ where: { id, ...scope } });
  if (r.count === 0) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
