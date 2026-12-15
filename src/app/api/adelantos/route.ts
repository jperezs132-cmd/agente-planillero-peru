import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrgId, getAuthScope, scopeWhere } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const scope = scopeWhere(await getAuthScope())
  if (!scope) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const trabajadorId = searchParams.get('trabajadorId')
  const periodo = searchParams.get('periodo')
  const where: any = { ...scope }
  if (trabajadorId) where.trabajadorId = trabajadorId
  if (periodo) where.periodo = periodo
  const adelantos = await db.adelanto.findMany({
    where,
    include: { trabajador: { select: { apellidoPaterno: true, nombres: true, dni: true } } },
    orderBy: { fecha: 'desc' },
  })
  return NextResponse.json(adelantos)
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  try {
    const data = await req.json()
    if (!data.trabajadorId || !data.monto || !data.periodo) {
      return NextResponse.json({ error: 'trabajadorId, monto y periodo son obligatorios' }, { status: 400 })
    }
    // Verificar que el trabajador pertenece a esta organización
    const trab = await db.trabajador.findFirst({
      where: { id: data.trabajadorId, organizationId: orgId },
    })
    if (!trab) {
      return NextResponse.json({ error: 'Trabajador no encontrado' }, { status: 404 })
    }
    const adelanto = await db.adelanto.create({
      data: {
        organizationId: orgId,
        trabajadorId: data.trabajadorId,
        periodo: data.periodo,
        monto: Number(data.monto),
        tipo: data.tipo || 'adelanto',
        descripcion: data.descripcion || null,
      },
    })
    return NextResponse.json(adelanto, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
