import { NextRequest, NextResponse } from 'next/server';
import { calcularPlanilla, type InputCalculo, type Regimen } from '@/lib/payroll-engine';

export async function POST(req: NextRequest) {
  const data = await req.json();
  const input: InputCalculo = {
    regimen: data.regimen,
    remuneracionMensual: Number(data.remuneracionMensual),
    diasLaborados: Number(data.diasLaborados) || 30,
    horasExtras25: Number(data.horasExtras25) || 0,
    horasExtras35: Number(data.horasExtras35) || 0,
    horasExtras100: Number(data.horasExtras100) || 0,
    horasNormalesMes: Number(data.horasNormalesMes) || 208,
    sistemaPension: data.sistemaPension,
    afp: data.afp,
    tieneAsignacionFamiliar: data.tieneAsignacionFamiliar || false,
    otrosHaberes: Number(data.otrosHaberes) || 0,
    otrosDescuentos: Number(data.otrosDescuentos) || 0,
    bonificacionUnificada: Number(data.bonificacionUnificada) || 0,
    bonoCierreFaena: data.bonoCierreFaena || false,
    esIndustrial: data.esIndustrial || false,
  };
  const result = calcularPlanilla(input);
  return NextResponse.json(result);
}
