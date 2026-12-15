import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrgId, getAuthScope, scopeWhere } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const scope = scopeWhere(await getAuthScope())
  if (!scope) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const empresaId = searchParams.get('empresaId')
  const trabajadores = await db.trabajador.findMany({
    where: { ...scope, ...(empresaId ? { empresaId } : {}) },
    include: { empresa: true },
    orderBy: [{ apellidoPaterno: 'asc' }, { nombres: 'asc' }],
  })
  return NextResponse.json(trabajadores)
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId()
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const data = await req.json()

  // Verificar límite del plan
  const org = await db.organization.findUnique({ where: { id: orgId } })
  if (org && org.plan !== 'enterprise') {
    const count = await db.trabajador.count({ where: { organizationId: orgId } })
    if (count >= org.limiteTrabajadores) {
      return NextResponse.json(
        {
          error: 'Límite alcanzado',
          message: `Tu plan ${org.plan} permite hasta ${org.limiteTrabajadores} trabajadores. Actualiza a un plan superior.`,
          plan: org.plan,
          limite: org.limiteTrabajadores,
          actual: count,
        },
        { status: 403 }
      )
    }
  }

  const t = await db.trabajador.create({
    data: {
      organizationId: orgId,
      empresaId: data.empresaId,
      dni: data.dni,
      nombres: data.nombres,
      apellidoPaterno: data.apellidoPaterno,
      apellidoMaterno: data.apellidoMaterno || '',
      fechaNacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento) : null,
      sexo: data.sexo || null,
      direccion: data.direccion || null,
      telefono: data.telefono || null,
      email: data.email || null,
      cargo: data.cargo || null,
      area: data.area || null,
      fechaIngreso: new Date(data.fechaIngreso),
      fechaCese: data.fechaCese ? new Date(data.fechaCese) : null,
      tipoContrato: data.tipoContrato,
      regimenPension: data.regimenPension,
      afp: data.afp || null,
      cuspp: data.cuspp || null,
      bancoSueldo: data.bancoSueldo || null,
      ctaBancaria: data.ctaBancaria || null,
      situacion: data.situacion || 'activo',
      hijos: data.hijos ?? 0,
      asignacionFamiliar: data.asignacionFamiliar ?? false,
      horasSemanales: data.horasSemanales ?? 48,
      horasDiarias: data.horasDiarias ?? 8,
      jornadaPattern: data.jornadaPattern || 'lun_sab_8h',
      diasLaboradosMes: data.diasLaboradosMes ?? 26,
      remuneracion: data.remuneracion,
      tipoRemuneracion: data.tipoRemuneracion || 'mensual',
      esDiscapacitado: data.esDiscapacitado ?? false,
      sindicalizado: data.sindicalizado ?? false,
    },
  })
  return NextResponse.json(t, { status: 201 })
}
