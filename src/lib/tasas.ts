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
