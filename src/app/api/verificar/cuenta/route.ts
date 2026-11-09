import { NextRequest, NextResponse } from 'next/server';
import { validarCuentaBancaria, BANCOS_PERU } from '@/lib/validadores-pe';

export async function POST(req: NextRequest) {
  const { cuenta } = await req.json();
  if (!cuenta) return NextResponse.json({ error: 'Número de cuenta requerido' }, { status: 400 });

  const resultado = validarCuentaBancaria(cuenta);
  return NextResponse.json(resultado);
}

// Endpoint para listar bancos disponibles
export async function GET() {
  return NextResponse.json({
    bancos: Object.values(BANCOS_PERU).map(b => ({
      codigo: b.codigo,
      nombre: b.nombre,
      abrev: b.abrev,
      longitudCuenta: b.longitudCuenta,
    })),
    total: Object.keys(BANCOS_PERU).length,
  });
}
