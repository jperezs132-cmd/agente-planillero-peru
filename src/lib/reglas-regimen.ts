// Reglas específicas por régimen laboral (funciones puras, sin acceso a fecha del sistema)
import { TASAS_2026, AGRARIO, MINERO_ADICIONAL_RMV, CAS } from './tasas'

const r2 = (n: number) => Math.round(n * 100) / 100

// Agrario: remuneración diaria = (RB + gratificación 16.66% + CTS 9.72%) / 30, cuando se prorratean
export function remuneracionDiariaAgraria(remuneracionBasicaMensual: number): number {
  const rb = remuneracionBasicaMensual
  return r2((rb + rb * AGRARIO.GRATIFICACION + rb * AGRARIO.CTS) / 30)
}

// BETA: 30% de la RMV (no remunerativa), proporcional a los días
export function betaAgraria(diasLaborados = 30): number {
  return r2(((TASAS_2026.RMV * AGRARIO.BETA_SOBRE_RMV) / 30) * diasLaborados)
}

// CAS: porcentaje de la remuneración que corresponde por gratificación y CTS en cada año
export function porcentajeCas(anio: number): number {
  if (anio < 2026) return 0
  if (anio > 2030) return 1
  return CAS.PORCENTAJE_POR_ANIO[anio]
}

type RegimenPiso = 'general728' | 'agrario' | 'construccion' | 'cas' | 'microempresa' | 'pequenaEmpresa' | 'jornal'

// Piso salarial mensual (jornada completa). null = no aplica (construcción civil se rige por jornales de convenio)
export function pisoSalarial(regimen: RegimenPiso, opciones?: { minero?: boolean }): number | null {
  if (regimen === 'construccion') return null
  if (opciones?.minero) return r2(TASAS_2026.RMV * (1 + MINERO_ADICIONAL_RMV))
  return TASAS_2026.RMV
}

export function validarPisoSalarial(
  regimen: RegimenPiso,
  remuneracionMensual: number,
  opciones?: { minero?: boolean }
): { ok: boolean; piso: number | null; mensaje: string } {
  const piso = pisoSalarial(regimen, opciones)
  if (piso === null) return { ok: true, piso, mensaje: '' }
  if (remuneracionMensual + 0.005 >= piso) return { ok: true, piso, mensaje: '' }
  return {
    ok: false,
    piso,
    mensaje: `La remuneración (S/ ${remuneracionMensual.toFixed(2)}) es menor al mínimo legal de S/ ${piso.toFixed(2)}`,
  }
}
