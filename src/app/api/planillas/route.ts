import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calcularPlanilla, type InputCalculo, type Regimen } from '@/lib/payroll-engine';
import { getOrgId, getAuthScope, scopeWhere } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const empresaId = searchParams.get('empresaId');
  const planillas = await db.planilla.findMany({
    where: { ...scope, ...(empresaId ? { empresaId } : {}) },
    include: {
      empresa: true,
      detalles: { include: { trabajador: true } },
    },
    orderBy: { periodo: 'desc' },
  });
  return NextResponse.json(planillas);
}

export async function POST(req: NextRequest) {
  const orgId = await getOrgId();
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }
  const data = await req.json();
  const { empresaId, periodo, regimen } = data;

  // Verificar que la empresa pertenece a esta organización
  const empresa = await db.empresa.findFirst({ where: { id: empresaId, organizationId: orgId } });
  if (!empresa) {
    return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 });
  }

  // Verificar que no exista ya
  const existente = await db.planilla.findUnique({
    where: { empresaId_periodo: { empresaId, periodo } },
  });
  if (existente) {
    return NextResponse.json({ error: 'Ya existe planilla para este periodo' }, { status: 400 });
  }

  // Crear planilla
  const planilla = await db.planilla.create({
    data: { organizationId: orgId, empresaId, periodo, regimen, estado: 'borrador' },
  });

  // Obtener trabajadores activos de la empresa
  const trabajadores = await db.trabajador.findMany({
    where: { empresaId, organizationId: orgId, situacion: 'activo' },
  });

  // Generar detalle por cada trabajador usando el motor de cálculo
  for (const t of trabajadores) {
    // Buscar adelantos del periodo
    const adelantosTrab = await db.adelanto.findMany({
      where: { trabajadorId: t.id, periodo },
    });
    const totalAdelantos = adelantosTrab.reduce((sum, a) => sum + a.monto, 0);

    // Usar días laborados reales del trabajador (no siempre 30)
    const diasReales = t.diasLaboradosMes || 30;
    const horasMensuales = Math.round((t.horasSemanales || 48) * 4.333);

    const input: InputCalculo = {
      regimen: regimen as Regimen,
      remuneracionMensual: t.tipoRemuneracion === 'diario' ? t.remuneracion * diasReales : t.remuneracion,
      diasLaborados: diasReales,
      horasExtras25: 0,
      horasExtras35: 0,
      horasExtras100: 0,
      horasNormalesMes: horasMensuales,
      sistemaPension: t.regimenPension as 'onp' | 'afp' | 'ninguno',
      afp: t.afp as 'Integra' | 'Habitat' | 'Prima' | 'Profuturo' | undefined,
      tieneAsignacionFamiliar: t.asignacionFamiliar,
      otrosHaberes: 0,
      otrosDescuentos: totalAdelantos,
    };

    const calc = calcularPlanilla(input);

    await db.detallePlanilla.create({
      data: {
        planillaId: planilla.id,
        trabajadorId: t.id,
        diasLaborados: diasReales,
        horasNormales: horasMensuales,
        remuneracionBasica: calc.remuneracionBasica,
        asignacionFamiliar: calc.asignacionFamiliar,
        horasExtrasMonto: calc.horasExtrasMonto,
        bonificaciones: calc.bonificaciones,
        totalIngresos: calc.totalIngresos,
        onp: calc.onp,
        afpAporte: calc.afpAporte,
        afpPrima: calc.afpPrima,
        afpComision: calc.afpComision,
        retencion5ta: calc.retencion5ta,
        otrosDescuentos: calc.otrosDescuentos,
        totalDescuentos: calc.totalDescuentos,
        essalud: calc.essalud,
        essaludVida: calc.essaludVida,
        senati: calc.senati,
        netoPagar: calc.netoPagar,
      },
    });
  }

  const result = await db.planilla.findUnique({
    where: { id: planilla.id },
    include: { detalles: { include: { trabajador: true } }, empresa: true },
  });
  return NextResponse.json(result, { status: 201 });
}
