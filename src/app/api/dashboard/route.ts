import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAuthScope } from '@/lib/auth'

export async function GET() {
  const auth = await getAuthScope()
  if (!auth.authenticated || (!auth.superAdmin && !auth.orgId)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const superAdmin = auth.superAdmin
  const orgId = auth.orgId as string

  const [empresas, trabajadores, planillas, normas] = await Promise.all([
    db.empresa.count({ where: superAdmin ? {} : { organizationId: orgId } }),
    db.trabajador.count({ where: superAdmin ? {} : { organizationId: orgId } }),
    db.planilla.count({ where: superAdmin ? {} : { organizationId: orgId } }),
    db.normaLaboral.count(),
  ])

  const empresasPorRegimen = await db.empresa.groupBy({
    by: ['regimen'],
    where: superAdmin ? {} : { organizationId: orgId },
    _count: true,
  })

  const detalles = await db.detallePlanilla.findMany({
    where: superAdmin
      ? {}
      : { planilla: { organizationId: orgId } },
    select: { totalIngresos: true, essalud: true, senati: true, netoPagar: true },
  })
  const costoTotalPlanillas = detalles.reduce((acc, d) => acc + d.totalIngresos + d.essalud + d.senati, 0)
  const netoTotal = detalles.reduce((acc, d) => acc + d.netoPagar, 0)

  const trabPorRegimenRaw = await db.trabajador.findMany({
    where: superAdmin ? {} : { organizationId: orgId },
    select: { empresa: { select: { regimen: true } } },
  })
  const trabPorRegimen: Record<string, number> = {}
  for (const t of trabPorRegimenRaw) {
    const r = t.empresa.regimen
    trabPorRegimen[r] = (trabPorRegimen[r] || 0) + 1
  }

  return NextResponse.json({
    empresas,
    trabajadores,
    planillas,
    normas,
    empresasPorRegimen,
    trabPorRegimen,
    costoTotalPlanillas,
    netoTotal,
    isSuperAdmin: superAdmin,
  })
}
