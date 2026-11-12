import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface ResultadoRUC {
  encontrado: boolean;
  ruc: string;
  razonSocial?: string;
  nombreComercial?: string;
  direccion?: string;
  departamento?: string;
  provincia?: string;
  distrito?: string;
  estado?: string;
  condicion?: string;
  actividadEcon?: string;
  fuente: string;
  requiereToken?: boolean;
  mensaje: string;
}

// Validación de formato de RUC peruano (11 dígitos)
function validarRUC(ruc: string): { valido: boolean; mensaje: string; limpio: string } {
  const limpio = ruc.replace(/\D/g, '');
  if (limpio.length === 0) {
    return { valido: false, mensaje: 'RUC vacío', limpio: '' };
  }
  if (limpio.length !== 11) {
    return { valido: false, mensaje: `RUC debe tener 11 dígitos (tiene ${limpio.length})`, limpio };
  }
  // Validación básica: RUC peruano inicia con 10 (persona natural) o 20 (persona jurídica)
  const prefijo = limpio.substring(0, 2);
  if (!['10', '15', '17', '20'].includes(prefijo)) {
    return { valido: false, mensaje: `RUC con prefijo inválido (${prefijo}). Debe iniciar con 10, 15, 17 o 20`, limpio };
  }
  return { valido: true, mensaje: 'Formato de RUC válido (11 dígitos)', limpio };
}

// Consulta vía apisperu.com (requiere token gratuito)
async function consultarApisperu(ruc: string, token: string): Promise<ResultadoRUC> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://dniruc.apisperu.com/api/v1/ruc/${ruc}?token=${token}`, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { encontrado: false, ruc, fuente: 'apisperu.com', mensaje: `Error HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data && data.razonSocial) {
      return {
        encontrado: true,
        ruc,
        razonSocial: data.razonSocial || '',
        nombreComercial: data.nombreComercial || '',
        direccion: data.direccion || '',
        departamento: data.departamento || '',
        provincia: data.provincia || '',
        distrito: data.distrito || '',
        estado: data.estado || '',
        condicion: data.condicion || '',
        fuente: 'apisperu.com (SUNAT)',
        mensaje: 'Empresa encontrada en SUNAT vía apisperu.com',
      };
    }
    return { encontrado: false, ruc, fuente: 'apisperu.com', mensaje: 'RUC no encontrado en SUNAT' };
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      return { encontrado: false, ruc, fuente: 'apisperu.com', mensaje: 'Tiempo de espera agotado (10s)' };
    }
    return { encontrado: false, ruc, fuente: 'apisperu.com', mensaje: `Error: ${e?.message || 'desconocido'}` };
  }
}

// Consulta vía apiperu.dev (requiere token)
async function consultarApiPeruDev(ruc: string, token: string): Promise<ResultadoRUC> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://apiperu.dev/api/ruc/${ruc}?api_token=${token}`, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { encontrado: false, ruc, fuente: 'apiperu.dev', mensaje: `Error HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data?.success && data?.data) {
      const d = data.data;
      return {
        encontrado: true,
        ruc,
        razonSocial: d.razon_social || d.nombre || '',
        nombreComercial: d.nombre_comercial || '',
        direccion: d.direccion || '',
        departamento: d.departamento || '',
        provincia: d.provincia || '',
        distrito: d.distrito || '',
        estado: d.estado || '',
        condicion: d.condicion || '',
        fuente: 'apiperu.dev (SUNAT)',
        mensaje: 'Empresa encontrada en SUNAT vía apiperu.dev',
      };
    }
    return { encontrado: false, ruc, fuente: 'apiperu.dev', mensaje: 'RUC no encontrado' };
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      return { encontrado: false, ruc, fuente: 'apiperu.dev', mensaje: 'Tiempo de espera agotado (10s)' };
    }
    return { encontrado: false, ruc, fuente: 'apiperu.dev', mensaje: `Error: ${e?.message || 'desconocido'}` };
  }
}

// Consulta en base de datos local de empresas registradas
async function consultarBaseLocal(ruc: string): Promise<ResultadoRUC> {
  try {
    const empresa = await db.empresa.findFirst({ where: { ruc } });
    if (empresa) {
      return {
        encontrado: true,
        ruc,
        razonSocial: empresa.razonSocial,
        nombreComercial: empresa.nombreComercial || '',
        direccion: empresa.direccion || '',
        actividadEcon: empresa.actividadEcon || '',
        fuente: 'Base de datos local (empresas registradas)',
        mensaje: 'Empresa encontrada en base de datos local',
      };
    }
    return {
      encontrado: false,
      ruc,
      fuente: 'Base de datos local',
      requiereToken: true,
      mensaje: 'RUC no encontrado en base local. Para consulta SUNAT configura un token de apisperu.com (gratis, 1000 consultas/mes).',
    };
  } catch (e: any) {
    return {
      encontrado: false,
      ruc,
      fuente: 'Base de datos local',
      requiereToken: true,
      mensaje: 'Error en base local. Para consulta SUNAT configura un token.',
    };
  }
}

export async function POST(req: NextRequest) {
  const { ruc, tokenApisperu, tokenApiPeruDev } = await req.json();
  if (!ruc) {
    return NextResponse.json({ error: 'RUC requerido' }, { status: 400 });
  }

  // 1. Validación de formato
  const validacion = validarRUC(ruc);
  if (!validacion.valido) {
    return NextResponse.json({
      encontrado: false,
      ruc: validacion.limpio,
      valido: false,
      mensaje: validacion.mensaje,
      fuente: 'Validación local',
      observaciones: ['El RUC debe tener 11 dígitos numéricos', 'Prefijo válido: 10 (persona natural), 15, 17, o 20 (persona jurídica)'],
    });
  }

  // 2. Probar fuentes en orden
  let resultado: ResultadoRUC;

  if (tokenApisperu) {
    resultado = await consultarApisperu(validacion.limpio, tokenApisperu);
    if (resultado.encontrado) {
      return NextResponse.json({ ...resultado, valido: true });
    }
  }

  if (tokenApiPeruDev) {
    resultado = await consultarApiPeruDev(validacion.limpio, tokenApiPeruDev);
    if (resultado.encontrado) {
      return NextResponse.json({ ...resultado, valido: true });
    }
  }

  // 3. Fallback: base de datos local
  resultado = await consultarBaseLocal(validacion.limpio);
  return NextResponse.json({ ...resultado, valido: true });
}

// Endpoint GET para info
export async function GET() {
  return NextResponse.json({
    descripcion: 'Verificador de RUC peruano',
    fuentes: [
      'apisperu.com (gratis, requiere token, 1000 consultas/mes, datos SUNAT)',
      'apiperu.dev (alternativa con token)',
      'Base de datos local (empresas registradas)',
    ],
    ejemplo: 'POST /api/verificar/ruc con body { "ruc": "20512345671", "tokenApisperu": "tu_token" }',
  });
}
