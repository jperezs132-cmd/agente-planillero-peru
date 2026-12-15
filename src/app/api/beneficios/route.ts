import { NextRequest, NextResponse } from 'next/server';
import { calcularBeneficiosSociales, type Regimen } from '@/lib/payroll-engine';

export async function POST(req: NextRequest) {
  const data = await req.json();
  const result = calcularBeneficiosSociales(
    data.regimen as Regimen,
    Number(data.remuneracionMensual),
    Number(data.mesesTrabajados),
    data.diasVacaciones ? Number(data.diasVacaciones) : undefined,
    Number(data.diasCese) || 0,
    Number(data.utilidadesAnuales) || 0,
    data.anio ? Number(data.anio) : undefined,
    Boolean(data.tieneAsignacionFamiliar),
  );
  return NextResponse.json(result);
}
