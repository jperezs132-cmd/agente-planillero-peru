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

// Consulta a la API gratuita de EsSalud (Acreditación) - devuelve nombres del titular
// Esta API es pública y gratuita, usada para verificar asegurados
export async function consultarDNIEssalud(dni: string): Promise<{
  exito: boolean;
  titular?: { nombres: string; apellidoPaterno: string; apellidoMaterno: string };
  fuente: string;
  mensaje: string;
}> {
  try {
    // Endpoint histórico de EsSalud (acreditación de asegurados)
    const url = `https://ww4.essalud.gob.pe:7777/acredita/servlet/Cpreacreditacao?ppTipoDoc=1&ppNumDoc=${dni}&ppTipTrab=0&indSeg=0&indBus=1&x=15&y=13&txCodRes=0`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml',
        'Accept-Language': 'es-PE,es;q=0.9',
      },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { exito: false, fuente: 'EsSalud', mensaje: `Error HTTP ${res.status} al consultar EsSalud` };
    }
    const html = await res.text();
    // Parsear el HTML de respuesta. EsSalud devuelve los datos en formato HTML.
    // Buscar campos típicos: "APELLIDO PATERNO", "APELLIDO MATERNO", "NOMBRES"
    const extraer = (regex: RegExp): string | null => {
      const m = html.match(regex);
      if (!m || !m[1]) return null;
      return decodeHtmlEntities(m[1].trim());
    };

    const apellidoPaterno = extraer(/APELLIDO\s*PATERNO[:\s]*<\/?[^>]*>\s*([^<]+)/i)
      || extraer(/apellidoPaterno['"\s>:]+([^<"'&]+)/i);
    const apellidoMaterno = extraer(/APELLIDO\s*MATERNO[:\s]*<\/?[^>]*>\s*([^<]+)/i)
      || extraer(/apellidoMaterno['"\s>:]+([^<"'&]+)/i);
    const nombres = extraer(/NOMBRES[:\s]*<\/?[^>]*>\s*([^<]+)/i)
      || extraer(/nombres['"\s>:]+([^<"'&]+)/i);

    if (apellidoPaterno || apellidoMaterno || nombres) {
      return {
        exito: true,
        titular: {
          nombres: nombres || '',
          apellidoPaterno: apellidoPaterno || '',
          apellidoMaterno: apellidoMaterno || '',
        },
        fuente: 'EsSalud (Acreditación de Asegurados)',
        mensaje: 'Titular encontrado en registro de EsSalud',
      };
    }

    // Si no encontramos los datos, puede que el DNI no exista o no esté asegurado
    if (html.includes('no se encontraron datos') || html.includes('No existe')) {
      return { exito: false, fuente: 'EsSalud', mensaje: 'DNI no encontrado en registros de EsSalud (puede no estar asegurado o no existir)' };
    }

    return { exito: false, fuente: 'EsSalud', mensaje: 'Respuesta recibida pero no se pudo extraer el nombre. El DNI puede no estar asegurado en EsSalud.' };
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      return { exito: false, fuente: 'EsSalud', mensaje: 'Tiempo de espera agotado consultando EsSalud (8s). Intenta de nuevo.' };
    }
    return { exito: false, fuente: 'EsSalud', mensaje: `Error de conexión: ${e?.message || 'desconocido'}` };
  }
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í')
    .replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú')
    .replace(/&Aacute;/g, 'Á').replace(/&Eacute;/g, 'É').replace(/&Iacute;/g, 'Í')
    .replace(/&Oacute;/g, 'Ó').replace(/&Uacute;/g, 'Ú')
    .replace(/&ntilde;/g, 'ñ').replace(/&Ntilde;/g, 'Ñ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ').trim();
}
