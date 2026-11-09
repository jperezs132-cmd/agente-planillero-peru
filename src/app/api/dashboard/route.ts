import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const [empresas, trabajadores, planillas, normas] = await Promise.all([
    db.empresa.count(),
    db.trabajador.count(),
    db.planilla.count(),
    db.normaLaboral.count(),
  ]);

  const empresasPorRegimen = await db.empresa.groupBy({
    by: ['regimen'],
    _count: true,
  });

  // Costo total de planillas (suma totalIngresos + aportaciones)
  const detalles = await db.detallePlanilla.findMany({
    select: { totalIngresos: true, essalud: true, senati: true, netoPagar: true },
  });
  const costoTotalPlanillas = detalles.reduce((acc, d) => acc + d.totalIngresos + d.essalud + d.senati, 0);
  const netoTotal = detalles.reduce((acc, d) => acc + d.netoPagar, 0);

  // Trabajadores por régimen (vía empresa)
  const trabPorRegimenRaw = await db.trabajador.findMany({
    select: { empresa: { select: { regimen: true } } },
  });
  const trabPorRegimen: Record<string, number> = {};
  for (const t of trabPorRegimenRaw) {
    const r = t.empresa.regimen;
    trabPorRegimen[r] = (trabPorRegimen[r] || 0) + 1;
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
  });
}
