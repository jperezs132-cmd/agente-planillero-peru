import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const hoy = new Date();
  const enTresMeses = new Date();
  enTresMeses.setMonth(enTresMeses.getMonth() + 3);

  const eventos = await db.eventoCalendario.findMany({
    where: {
      fecha: { gte: hoy, lte: enTresMeses },
    },
    orderBy: { fecha: 'asc' },
  });
  return NextResponse.json(eventos);
}
