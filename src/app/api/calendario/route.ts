import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope } from '@/lib/auth';

export async function GET() {
  const auth = await getAuthScope();
  if (!auth.authenticated) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  // Eventos globales (sin organizacion) + los de la organizacion del usuario. super_admin ve todos.
  const orgFilter = auth.superAdmin
    ? {}
    : { OR: [{ organizationId: null }, ...(auth.orgId ? [{ organizationId: auth.orgId }] : [])] };
  const hoy = new Date();
  const haceTresMeses = new Date();
  haceTresMeses.setMonth(haceTresMeses.getMonth() - 3);
  const enUnAno = new Date();
  enUnAno.setFullYear(enUnAno.getFullYear() + 1);

  // Eventos del futuro cercano + los creados por el usuario
  const eventos = await db.eventoCalendario.findMany({
    where: {
      fecha: { gte: haceTresMeses, lte: enUnAno },
      ...orgFilter,
    },
    orderBy: { fecha: 'asc' },
  });
  return NextResponse.json(eventos);
}

export async function POST(req: NextRequest) {
  const auth = await getAuthScope();
  if (!auth.authenticated || !auth.orgId) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const data = await req.json();
  if (!data.titulo || !data.fecha) {
    return NextResponse.json({ error: 'Título y fecha son obligatorios' }, { status: 400 });
  }
  const evento = await db.eventoCalendario.create({
    data: {
      organizationId: auth.orgId,
      titulo: data.titulo,
      descripcion: data.descripcion || null,
      fecha: new Date(data.fecha),
      tipo: data.tipo || 'general',
      recurrente: data.recurrente || null,
    },
  });
  return NextResponse.json(evento, { status: 201 });
}
