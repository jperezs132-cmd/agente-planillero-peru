import { NextRequest, NextResponse } from 'next/server';
import { validarFormatoDNI, consultarDNI } from '@/lib/validadores-pe';

export async function POST(req: NextRequest) {
  const { dni, tokenApisperu, tokenApiPeruDev } = await req.json();
  if (!dni) return NextResponse.json({ error: 'DNI requerido' }, { status: 400 });

  // 1. Validación de formato
  const validacion = validarFormatoDNI(dni);
  if (!validacion.valido) {
    return NextResponse.json({
      valido: false,
      dni: validacion.limpio,
      formato: false,
      mensaje: validacion.mensaje,
      consultado: false,
      observaciones: ['El DNI debe tener exactamente 8 dígitos numéricos'],
    });
  }

  // 2. Consulta con múltiples proveedores
  const consulta = await consultarDNI(validacion.limpio, tokenApisperu, tokenApiPeruDev);

  return NextResponse.json({
    valido: true,
    dni: validacion.limpio,
    formato: true,
    mensaje: validacion.mensaje,
    consultado: consulta.exito,
    titular: consulta.titular,
    fuente: consulta.fuente,
    requiereToken: consulta.requiereToken || false,
    observaciones: [consulta.mensaje],
  });
}
