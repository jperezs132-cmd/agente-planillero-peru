import { NextRequest, NextResponse } from 'next/server';
import { validarFormatoDNI, consultarDNIEssalud } from '@/lib/validadores-pe';

export async function POST(req: NextRequest) {
  const { dni } = await req.json();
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

  // 2. Consulta a EsSalud (backend, evita CORS)
  const consulta = await consultarDNIEssalud(validacion.limpio);

  return NextResponse.json({
    valido: true,
    dni: validacion.limpio,
    formato: true,
    mensaje: validacion.mensaje,
    consultado: consulta.exito,
    titular: consulta.titular,
    fuente: consulta.fuente,
    observaciones: [consulta.mensaje],
  });
}
