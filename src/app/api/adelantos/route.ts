import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const trabajadorId = searchParams.get('trabajadorId');
  const periodo = searchParams.get('periodo');
  const where: any = {};
  if (trabajadorId) where.trabajadorId = trabajadorId;
  if (periodo) where.periodo = periodo;
  const adelantos = await db.adelanto.findMany({
    where,
    include: { trabajador: { select: { apellidoPaterno: true, nombres: true, dni: true } } },
    orderBy: { fecha: 'desc' },
  });
  return NextResponse.json(adelantos);
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    if (!data.trabajadorId || !data.monto || !data.periodo) {
      return NextResponse.json({ error: 'trabajadorId, monto y periodo son obligatorios' }, { status: 400 });
    }
    const adelanto = await db.adelanto.create({
      data: {
        trabajadorId: data.trabajadorId,
        periodo: data.periodo,
        monto: Number(data.monto),
        tipo: data.tipo || 'adelanto',
        descripcion: data.descripcion || null,
      },
    });
    return NextResponse.json(adelanto, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
