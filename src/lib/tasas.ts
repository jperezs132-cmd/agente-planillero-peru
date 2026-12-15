// ============================================================================
// FUENTE ÚNICA DE TASAS Y PARÁMETROS LEGALES
// Todos los motores de cálculo importan desde aquí. Al cambiar una norma,
// se actualiza SOLO este archivo (y se añade la fuente y la fecha de vigencia).
// Los valores marcados "POR VERIFICAR" no fueron contrastados con la norma.
// ============================================================================

const RMV = 1230.0 // D.S. 015-2026-TR (El Peruano, 28/09/2026), vigente desde 01/10/2026.
// El decreto prevé un 2.º tramo a S/ 1,300 en el 1.er semestre de 2027 (otro D.S.).

const ASIGNACION_FAMILIAR_MENSUAL = Math.round(RMV * 10) / 100 // 10% de la RMV = 123.00

export const TASAS_2026 = {
  ONP: 0.13, // D.L. 19990
  AFP_APORTACION: 0.1, // aporte obligatorio al fondo
  AFP_PRIMA: 0.0137, // POR VERIFICAR (prima de seguro AFP)
  AFP_COMISION: {
    // POR VERIFICAR: comisiones sobre remuneración asegurable
    Integra: 0.0155,
    Habitat: 0.0147,
    Prima: 0.016,
    Profuturo: 0.0169,
  },
  ESSALUD_GENERAL: 0.09, // Ley 26790
  // Ley 31969: sector agrario aporta 6% de enero 2024 a diciembre 2028 (Ley 31110 preveía escala hasta 9%).
  ESSALUD_AGRARIO: 0.06,
  ESSALUD_VIDA: 0.015, // POR VERIFICAR
  SENATI: 0.0075, // POR VERIFICAR
  RMV,
  RMV_DIARIA: Math.round((RMV / 30) * 100) / 100,
  ASIGNACION_FAMILIAR_MENSUAL,
  ASIGNACION_FAMILIAR_DIARIA: Math.round((ASIGNACION_FAMILIAR_MENSUAL / 30) * 100) / 100,
  UIT: 5500.0, // D.S. 301-2025-EF (según el código original; POR VERIFICAR)
  REM_MAX_ASEGURABLE: 12732.7, // POR VERIFICAR (tope SBS)
  GRATIFICACION: 1 / 6,
  CTS_FACTOR: 1 / 6 + 1 / 12,
  HORAS_SEMANALES: 48,
  HORAS_DIARIAS: 8,
  DIAS_MES: 30,
} as const

// ---------------------------------------------------------------------------
// Parámetros por régimen (investigados en fuentes oficiales y prensa jurídica, dic 2026)
// ---------------------------------------------------------------------------
export const ANIO_VIGENCIA = 2026

// Bonificación extraordinaria sobre la gratificación: equivale al aporte a EsSalud (9%; 6.75% si EPS).
export const BONIFICACION_EXTRAORDINARIA = 0.09

// Agrario (Ley 31110 y su reglamento D.S. 005-2021-MIDAGRI)
export const AGRARIO = {
  GRATIFICACION: 0.1666, // % de la remuneración básica (prorrateo mensual)
  CTS: 0.0972, // % de la remuneración básica (prorrateo mensual)
  BETA_SOBRE_RMV: 0.3, // Bonificación Especial por Trabajo Agrario: 30% de la RMV, no remunerativa
} as const

// Minería: remuneración mínima = RMV + 25% (S/ 1,537.50 con RMV 1,230)
export const MINERO_ADICIONAL_RMV = 0.25

// CAS: Ley 32563, Ley 32732 (40.ª DCF) y D.S. 142-2026-EF.
// Gratificaciones (julio y diciembre) y CTS (se paga al cese) crecen por año hasta 100% en 2030.
export const CAS = {
  PORCENTAJE_POR_ANIO: { 2026: 0.1, 2027: 0.2, 2028: 0.3, 2029: 0.5, 2030: 1.0 } as Record<number, number>,
  GRATIFICACION_MINIMO_2026: 300, // piso solo para el año fiscal 2026
} as const

// Micro y pequeña empresa (TUO Ley MYPE, D.S. 013-2013-PRODUCE; D.Leg. 1086). Requiere inscripción en REMYPE.
export const MYPE = {
  GRATIFICACION_FACTOR: 0.5, // pequeña empresa: media remuneración
  CTS_FACTOR: 0.5, // pequeña empresa: 15 días por año (50% del régimen general)
  VACACIONES_DIAS: 15,
} as const

// Construcción civil: convenio colectivo vigente del 01/01/2026 al 31/12/2026
export const CONSTRUCCION_2026 = {
  JORNAL_BASICO: { operario: 89.3, oficial: 69.75, peon: 62.8 },
  FONDO_CAPACITACION: 0.0045, // sobre el jornal básico diario
  VIGENTE_HASTA: '2026-12-31',
} as const
