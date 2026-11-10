import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const hoy = new Date();
  const haceTresMeses = new Date();
  haceTresMeses.setMonth(haceTresMeses.getMonth() - 3);
  const enUnAno = new Date();
  enUnAno.setFullYear(enUnAno.getFullYear() + 1);

  // Eventos del futuro cercano + los creados por el usuario
  const eventos = await db.eventoCalendario.findMany({
    where: {
      OR: [
        { fecha: { gte: haceTresMeses, lte: enUnAno } },
      ],
    },
    orderBy: { fecha: 'asc' },
  });
  return NextResponse.json(eventos);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  if (!data.titulo || !data.fecha) {
    return NextResponse.json({ error: 'Título y fecha son obligatorios' }, { status: 400 });
  }
  const evento = await db.eventoCalendario.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion || null,
      fecha: new Date(data.fecha),
      tipo: data.tipo || 'general',
      recurrente: data.recurrente || null,
    },
  });
  return NextResponse.json(evento, { status: 201 });
}
