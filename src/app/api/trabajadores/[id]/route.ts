import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await db.trabajador.findUnique({
    where: { id },
    include: { empresa: true, detallesPlanilla: { include: { planilla: true }, orderBy: { createdAt: 'desc' }, take: 12 } },
  });
  if (!t) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  return NextResponse.json(t);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await req.json();
  const t = await db.trabajador.update({
    where: { id },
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
  return NextResponse.json(t);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.trabajador.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
