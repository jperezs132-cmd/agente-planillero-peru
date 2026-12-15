import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrgId, getAuthScope, scopeWhere } from '@/lib/auth'

export async function GET() {
  const scope = scopeWhere(await getAuthScope())
  if (!scope) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const empresas = await db.empresa.findMany({
    where: { ...scope },
    include: { _count: { select: { trabajadores: true, planillas: true } } },
    orderBy: { razonSocial: 'asc' },
  })
  return NextResponse.json(empresas)
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const data = await req.json()
  const empresa = await db.empresa.create({
    data: {
      organizationId: orgId,
      ruc: data.ruc,
      razonSocial: data.razonSocial,
      nombreComercial: data.nombreComercial || null,
      regimen: data.regimen,
      direccion: data.direccion || null,
      actividadEcon: data.actividadEcon || null,
      telefono: data.telefono || null,
      email: data.email || null,
      representante: data.representante || null,
      inicioOperaciones: data.inicioOperaciones ? new Date(data.inicioOperaciones) : null,
    },
  })
  return NextResponse.json(empresa, { status: 201 })
}
