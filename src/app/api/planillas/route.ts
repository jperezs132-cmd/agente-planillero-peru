import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calcularPlanilla, type InputCalculo, type Regimen } from '@/lib/payroll-engine';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const empresaId = searchParams.get('empresaId');
  const planillas = await db.planilla.findMany({
    where: empresaId ? { empresaId } : undefined,
    include: {
      empresa: true,
      detalles: { include: { trabajador: true } },
    },
    orderBy: { periodo: 'desc' },
  });
  return NextResponse.json(planillas);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const { empresaId, periodo, regimen } = data;

  // Verificar que no exista ya
  const existente = await db.planilla.findUnique({
    where: { empresaId_periodo: { empresaId, periodo } },
  });
  if (existente) {
    return NextResponse.json({ error: 'Ya existe planilla para este periodo' }, { status: 400 });
  }

  // Crear planilla
  const planilla = await db.planilla.create({
    data: { empresaId, periodo, regimen, estado: 'borrador' },
  });

  // Obtener trabajadores activos de la empresa
  const trabajadores = await db.trabajador.findMany({
    where: { empresaId, situacion: 'activo' },
  });

  // Generar detalle por cada trabajador usando el motor de cálculo
  for (const t of trabajadores) {
    const input: InputCalculo = {
      regimen: regimen as Regimen,
      remuneracionMensual: t.tipoRemuneracion === 'diario' ? t.remuneracion * 30 : t.remuneracion,
      diasLaborados: 30,
      horasExtras25: 0,
      horasExtras35: 0,
      horasExtras100: 0,
      horasNormalesMes: t.horasSemanales * 4.333,
      sistemaPension: t.regimenPension as 'onp' | 'afp' | 'ninguno',
      afp: t.afp as 'Integra' | 'Habitat' | 'Prima' | 'Profuturo' | undefined,
      tieneAsignacionFamiliar: t.asignacionFamiliar,
      otrosHaberes: 0,
      otrosDescuentos: 0,
    };

    const calc = calcularPlanilla(input);

    await db.detallePlanilla.create({
      data: {
        planillaId: planilla.id,
        trabajadorId: t.id,
        diasLaborados: 30,
        horasNormales: t.horasSemanales * 4.333,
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
