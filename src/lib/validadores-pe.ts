// Banco de datos: bancos peruanos con códigos y longitudes
// Fuente: SBS - Superintendencia de Banca y Seguros
export const BANCOS_PERU: Record<string, {
  codigo: string;       // código de 3 dígitos usado en CCI
  nombre: string;
  abrev: string;
  longitudCuenta: number[]; // posibles longitudes de número de cuenta
  longitudCCI: number;
}> = {
  '002': { codigo: '002', nombre: 'Banco de Crédito del Perú', abrev: 'BCP', longitudCuenta: [13, 14], longitudCCI: 20 },
  '003': { codigo: '003', nombre: 'Interbank', abrev: 'IBK', longitudCuenta: [13], longitudCCI: 20 },
  '011': { codigo: '011', nombre: 'BBVA Perú', abrev: 'BBVA', longitudCuenta: [12, 13], longitudCCI: 20 },
  '009': { codigo: '009', nombre: 'Scotiabank Perú', abrev: 'SCOT', longitudCuenta: [12], longitudCCI: 20 },
  '038': { codigo: '038', nombre: 'BanBif', abrev: 'BIF', longitudCuenta: [12], longitudCCI: 20 },
  '035': { codigo: '035', nombre: 'Banco Pichincha', abrev: 'PICH', longitudCuenta: [13], longitudCCI: 20 },
  '018': { codigo: '018', nombre: 'Banco de la Nación', abrev: 'BN', longitudCuenta: [12, 13], longitudCCI: 20 },
  '036': { codigo: '036', nombre: 'Banco GNB Perú', abrev: 'GNB', longitudCuenta: [12], longitudCCI: 20 },
  '037': { codigo: '037', nombre: 'Banco Falabella', abrev: 'FALA', longitudCuenta: [12], longitudCCI: 20 },
  '039': { codigo: '039', nombre: 'Banco Ripley', abrev: 'RIP', longitudCuenta: [12], longitudCCI: 20 },
  '040': { codigo: '040', nombre: 'Alfin Banco', abrev: 'ALFIN', longitudCuenta: [12], longitudCCI: 20 },
  '041': { codigo: '041', nombre: 'Caja Sullana', abrev: 'SULL', longitudCuenta: [12, 13], longitudCCI: 20 },
  '042': { codigo: '042', nombre: 'Caja Trujillo', abrev: 'TRUJ', longitudCuenta: [12, 13], longitudCCI: 20 },
  '043': { codigo: '043', nombre: 'Caja Piura', abrev: 'PIUR', longitudCuenta: [12, 13], longitudCCI: 20 },
  '044': { codigo: '044', nombre: 'Caja Huancayo', abrev: 'HANC', longitudCuenta: [12, 13], longitudCCI: 20 },
  '045': { codigo: '045', nombre: 'Caja Arequipa', abrev: 'AREQ', longitudCuenta: [12, 13], longitudCCI: 20 },
  '046': { codigo: '046', nombre: 'Caja Cusco', abrev: 'CUSC', longitudCuenta: [12, 13], longitudCCI: 20 },
  '047': { codigo: '047', nombre: 'Caja Paita', abrev: 'PAIT', longitudCuenta: [12, 13], longitudCCI: 20 },
  '048': { codigo: '048', nombre: 'Caja Tacna', abrev: 'TACN', longitudCuenta: [12, 13], longitudCCI: 20 },
  '049': { codigo: '049', nombre: 'Caja Lambayeque', abrev: 'LAMB', longitudCuenta: [12, 13], longitudCCI: 20 },
  '050': { codigo: '050', nombre: 'Caja Ica', abrev: 'ICA', longitudCuenta: [12, 13], longitudCCI: 20 },
  '051': { codigo: '051', nombre: 'Caja Maynas', abrev: 'MAYN', longitudCuenta: [12, 13], longitudCCI: 20 },
  '052': { codigo: '052', nombre: 'Caja Metropolitana', abrev: 'METR', longitudCuenta: [12, 13], longitudCCI: 20 },
  '053': { codigo: '053', nombre: 'Caja Los Andes', abrev: 'AND', longitudCuenta: [12, 13], longitudCCI: 20 },
  '054': { codigo: '054', nombre: 'Caja Sipán', abrev: 'SIP', longitudCuenta: [12, 13], longitudCCI: 20 },
  '055': { codigo: '055', nombre: 'Mibanco', abrev: 'MIB', longitudCuenta: [12, 13], longitudCCI: 20 },
  '056': { codigo: '056', nombre: 'Caja Municipal de Huamanga', abrev: 'HUAM', longitudCuenta: [12, 13], longitudCCI: 20 },
  '057': { codigo: '057', nombre: 'Caja Municipal de Chincha', abrev: 'CHIN', longitudCuenta: [12, 13], longitudCCI: 20 },
  '058': { codigo: '058', nombre: 'Caja Municipal del Santa', abrev: 'SANT', longitudCuenta: [12, 13], longitudCCI: 20 },
  '059': { codigo: '059', nombre: 'Caja Municipal de Satipo', abrev: 'SAT', longitudCuenta: [12, 13], longitudCCI: 20 },
  '060': { codigo: '060', nombre: 'Banco Santander', abrev: 'SAN', longitudCuenta: [12], longitudCCI: 20 },
  '061': { codigo: '061', nombre: 'Bank of China', abrev: 'BOC', longitudCuenta: [12], longitudCCI: 20 },
  '062': { codigo: '062', nombre: 'ICBC Peru', abrev: 'ICBC', longitudCuenta: [12], longitudCCI: 20 },
};

// Validación de número de cuenta bancaria peruana
export interface ResultadoCuenta {
  valido: boolean;
  tipo: 'cuenta' | 'cci' | 'desconocido';
  banco?: {
    codigo: string;
    nombre: string;
    abrev: string;
  };
  errores: string[];
  observaciones: string[];
  formatoLimpio?: string;
}

export function validarCuentaBancaria(input: string): ResultadoCuenta {
  const errores: string[] = [];
  const observaciones: string[] = [];

  if (!input || input.trim() === '') {
    return { valido: false, tipo: 'desconocido', errores: ['Número vacío'], observaciones: [] };
  }

  // Limpiar: solo dígitos
  const limpio = input.replace(/\D/g, '');

  if (limpio.length === 20) {
    // CCI: 3 banco + 1 dígito verificador + 13 cuenta + 3 dígito control
    const codigoBanco = limpio.substring(0, 3);
    const banco = BANCOS_PERU[codigoBanco];
    if (!banco) {
      errores.push(`Código de banco "${codigoBanco}" no reconocido en CCI`);
      return { valido: false, tipo: 'cci', errores, observaciones: ['CCI debe iniciar con código de banco válido (002=BCP, 011=BBVA, etc.)'] };
    }
    // Validación de dígito verificador (algoritmo módulo 10 - no oficial pero referencia)
    // Los bancos peruanos no publican el algoritmo exacto, validamos longitud
    observaciones.push(`CCI detectado para ${banco.nombre} (${banco.abrev})`);
    observaciones.push(`Código de banco: ${codigoBanco}`);
    observaciones.push(`Dígito verificador: ${limpio.substring(3, 4)}`);
    observaciones.push(`Cuenta: ${limpio.substring(4, 17)}`);
    observaciones.push(`Dígito de control: ${limpio.substring(17, 20)}`);
    return {
      valido: true,
      tipo: 'cci',
      banco: { codigo: banco.codigo, nombre: banco.nombre, abrev: banco.abrev },
      errores,
      observaciones,
      formatoLimpio: limpio,
    };
  }

  // Número de cuenta: dependerá del banco. Si no se especifica banco, inferir por longitud
  // En la práctica el banco se conoce por contexto. Validamos longitudes conocidas.
  const longitudesValidas = new Set<number>();
  for (const b of Object.values(BANCOS_PERU)) {
    b.longitudCuenta.forEach(l => longitudesValidas.add(l));
  }

  if (!longitudesValidas.has(limpio.length)) {
    errores.push(`Longitud ${limpio.length} no corresponde a ningún banco peruano. Cuentas suelen tener 12-14 dígitos. CCI tiene 20.`);
    return { valido: false, tipo: 'cuenta', errores, observaciones, formatoLimpio: limpio };
  }

  // Lista de bancos compatibles con esa longitud
  const bancosCompatibles = Object.values(BANCOS_PERU).filter(b => b.longitudCuenta.includes(limpio.length));
  observaciones.push(`Longitud válida (${limpio.length} dígitos)`);
  observaciones.push(`Bancos compatibles: ${bancosCompatibles.map(b => `${b.abrev} (${b.codigo})`).join(', ')}`);
  observaciones.push('Para identificar el banco exacto, ingresa el CCI (20 dígitos) o especifica el banco al registrar la cuenta del trabajador.');

  return {
    valido: true,
    tipo: 'cuenta',
    banco: bancosCompatibles.length === 1 ? { codigo: bancosCompatibles[0].codigo, nombre: bancosCompatibles[0].nombre, abrev: bancosCompatibles[0].abrev } : undefined,
    errores,
    observaciones,
    formatoLimpio: limpio,
  };
}

// Validación de DNI peruano
export interface ResultadoDNI {
  valido: boolean;
  dni: string;
  formato: boolean;
  mensaje: string;
  consultado: boolean;
  titular?: {
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
  };
  fuente?: string;
  observaciones: string[];
}

export function validarFormatoDNI(dni: string): { valido: boolean; mensaje: string; limpio: string } {
  const limpio = dni.replace(/\D/g, '');
  if (limpio.length === 0) {
    return { valido: false, mensaje: 'DNI vacío', limpio: '' };
  }
  if (limpio.length !== 8) {
    return { valido: false, mensaje: `DNI debe tener 8 dígitos (tiene ${limpio.length})`, limpio };
  }
  // Rango válido de DNIs peruanos (no oficiales pero referencia práctica)
  const dniNum = parseInt(limpio);
  if (dniNum < 1000000) {
    return { valido: false, mensaje: 'DNI fuera de rango válido (debe iniciar con 01 o superior)', limpio };
  }
  return { valido: true, mensaje: 'Formato de DNI válido (8 dígitos)', limpio };
}

// Consulta de DNI con múltiples proveedores y fallback automático
// 1. apisperu.com (si hay token configurado) — 1000 consultas gratis/mes, datos RENIEC
// 2. apiperu.dev (si hay token configurado) — alternativa
// 3. Base de datos local de trabajadores (para demostración sin internet)
// 4. Fallback: solo validación de formato

export interface ResultadoConsultaDNI {
  exito: boolean;
  titular?: { nombres: string; apellidoPaterno: string; apellidoMaterno: string };
  fuente: string;
  mensaje: string;
  requiereToken?: boolean;
}

// Consulta vía apisperu.com (requiere token gratuito de apisperu.com)
async function consultarApisperu(dni: string, token: string): Promise<ResultadoConsultaDNI> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://dniruc.apisperu.com/api/v1/dni/${dni}?token=${token}`, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { exito: false, fuente: 'apisperu.com', mensaje: `Error HTTP ${res.ok ? '' : res.status}` };
    }
    const data = await res.json();
    if (data && data.nombres) {
      return {
        exito: true,
        titular: {
          nombres: data.nombres || '',
          apellidoPaterno: data.apellidoPaterno || '',
          apellidoMaterno: data.apellidoMaterno || '',
        },
        fuente: 'apisperu.com (RENIEC)',
        mensaje: 'Titular encontrado vía RENIEC (apisperu.com)',
      };
    }
    return { exito: false, fuente: 'apisperu.com', mensaje: 'DNI no encontrado en RENIEC' };
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      return { exito: false, fuente: 'apisperu.com', mensaje: 'Tiempo de espera agotado (10s)' };
    }
    return { exito: false, fuente: 'apisperu.com', mensaje: `Error: ${e?.message || 'desconocido'}` };
  }
}

// Consulta vía apiperu.dev (requiere token)
async function consultarApiPeruDev(dni: string, token: string): Promise<ResultadoConsultaDNI> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://apiperu.dev/api/dni/${dni}?api_token=${token}`, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { exito: false, fuente: 'apiperu.dev', mensaje: `Error HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data?.success && data?.data) {
      return {
        exito: true,
        titular: {
          nombres: data.data.nombres || '',
          apellidoPaterno: data.data.apellido_paterno || '',
          apellidoMaterno: data.data.apellido_materno || '',
        },
        fuente: 'apiperu.dev (RENIEC)',
        mensaje: 'Titular encontrado vía RENIEC (apiperu.dev)',
      };
    }
    return { exito: false, fuente: 'apiperu.dev', mensaje: 'DNI no encontrado' };
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      return { exito: false, fuente: 'apiperu.dev', mensaje: 'Tiempo de espera agotado (10s)' };
    }
    return { exito: false, fuente: 'apiperu.dev', mensaje: `Error: ${e?.message || 'desconocido'}` };
  }
}

// Consulta local en la base de datos de trabajadores (para demostración sin internet)
// Útil cuando no hay token configurado o el sandbox no tiene salida a internet
async function consultarBaseLocal(dni: string): Promise<ResultadoConsultaDNI> {
  try {
    // Importación dinámica para evitar problemas de SSR
    const { db } = await import('@/lib/db');
    const t = await db.trabajador.findFirst({ where: { dni } });
    if (t) {
      return {
        exito: true,
        titular: {
          nombres: t.nombres,
          apellidoPaterno: t.apellidoPaterno,
          apellidoMaterno: t.apellidoMaterno,
        },
        fuente: 'Base de datos local (trabajadores registrados)',
        mensaje: 'DNI encontrado en base de datos local de trabajadores del sistema',
      };
    }
    return {
      exito: false,
      fuente: 'Base de datos local',
      mensaje: 'DNI no encontrado en base local. Para consulta RENIEC configura un token de apisperu.com (gratis, 1000 consultas/mes).',
      requiereToken: true,
    };
  } catch (e: any) {
    return {
      exito: false,
      fuente: 'Base de datos local',
      mensaje: 'Error consultando base local. Para consulta RENIEC configura un token.',
      requiereToken: true,
    };
  }
}

export async function consultarDNI(dni: string, tokenApisperu?: string, tokenApiPeruDev?: string): Promise<ResultadoConsultaDNI> {
  // 1. Intentar con apisperu.com si hay token
  if (tokenApisperu) {
    const r = await consultarApisperu(dni, tokenApisperu);
    if (r.exito) return r;
  }
  // 2. Intentar con apiperu.dev si hay token
  if (tokenApiPeruDev) {
    const r = await consultarApiPeruDev(dni, tokenApiPeruDev);
    if (r.exito) return r;
  }
  // 3. Fallback: base de datos local de trabajadores
  return await consultarBaseLocal(dni);
}

// Mantener compatibilidad con el nombre anterior
export const consultarDNIEssalud = consultarDNI;
