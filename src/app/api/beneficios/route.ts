import { NextRequest, NextResponse } from 'next/server';
import { calcularBeneficiosSociales, type Regimen } from '@/lib/payroll-engine';

export async function POST(req: NextRequest) {
  const data = await req.json();
  const result = calcularBeneficiosSociales(
    data.regimen as Regimen,
    Number(data.remuneracionMensual),
    Number(data.mesesTrabajados),
    Number(data.diasVacaciones) || 30,
    Number(data.diasCese) || 0,
    Number(data.utilidadesAnuales) || 0,
  );
  return NextResponse.json(result);
}
