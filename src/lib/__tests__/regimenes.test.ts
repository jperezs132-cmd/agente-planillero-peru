import { describe, it, expect } from 'vitest'
import { calcularPlanilla, calcularBeneficiosSociales, type InputCalculo } from '../payroll-engine'
import {
  remuneracionDiariaAgraria,
  betaAgraria,
  porcentajeCas,
  pisoSalarial,
  validarPisoSalarial,
} from '../reglas-regimen'

// Valores calculados A MANO a partir de las normas (D.S. 015-2026-TR, Ley 31110, Ley 31969,
// TUO Ley MYPE, Ley 32563 y D.S. 142-2026-EF). RMV = 1,230.
const base: InputCalculo = {
  regimen: 'general728',
  remuneracionMensual: 1230,
  diasLaborados: 30,
  horasExtras25: 0,
  horasExtras35: 0,
  horasExtras100: 0,
  horasNormalesMes: 240,
  sistemaPension: 'onp',
  tieneAsignacionFamiliar: false,
  otrosHaberes: 0,
  otrosDescuentos: 0,
}

describe('reglas por régimen (funciones puras)', () => {
  it('agrario: remuneración diaria con RMV = (1,230 + 16.66% + 9.72%) / 30 = 51.82', () => {
    expect(remuneracionDiariaAgraria(1230)).toBe(51.82)
  })
  it('agrario: BETA = 30% de la RMV = 369 mensual (12.30 diario)', () => {
    expect(betaAgraria(30)).toBe(369)
    expect(betaAgraria(15)).toBe(184.5)
  })
  it('CAS: porcentaje por año (10% 2026 → 100% 2030)', () => {
    expect(porcentajeCas(2025)).toBe(0)
    expect(porcentajeCas(2026)).toBe(0.1)
    expect(porcentajeCas(2027)).toBe(0.2)
    expect(porcentajeCas(2028)).toBe(0.3)
    expect(porcentajeCas(2029)).toBe(0.5)
    expect(porcentajeCas(2030)).toBe(1)
    expect(porcentajeCas(2035)).toBe(1)
  })
  it('piso salarial: RMV; minería RMV+25% = 1,537.50; construcción no aplica', () => {
    expect(pisoSalarial('general728')).toBe(1230)
    expect(pisoSalarial('cas')).toBe(1230)
    expect(pisoSalarial('general728', { minero: true })).toBe(1537.5)
    expect(pisoSalarial('construccion')).toBeNull()
  })
  it('validarPisoSalarial detecta sueldos bajo la RMV', () => {
    expect(validarPisoSalarial('microempresa', 1130).ok).toBe(false)
    expect(validarPisoSalarial('microempresa', 1230).ok).toBe(true)
  })
})

describe('calcularPlanilla: agrario', () => {
  const r = calcularPlanilla({ ...base, regimen: 'agrario' })
  it('suma la BETA (no remunerativa) a los ingresos', () => {
    expect(r.betaAgraria).toBe(369)
    expect(r.totalIngresos).toBe(1599)
  })
  it('ONP y EsSalud se calculan solo sobre lo remunerativo (sin BETA)', () => {
    expect(r.onp).toBeCloseTo(159.9, 2) // 1,230 × 13%
    expect(r.essalud).toBeCloseTo(73.8, 2) // 1,230 × 6%
  })
  it('neto = ingresos - ONP', () => {
    expect(r.netoPagar).toBeCloseTo(1599 - 159.9, 2)
  })
})

describe('calcularPlanilla: aviso de piso salarial', () => {
  it('advierte si el sueldo es menor a la RMV', () => {
    const r = calcularPlanilla({ ...base, remuneracionMensual: 1000 })
    expect(r.detalles.some((d) => d.includes('⚠'))).toBe(true)
  })
  it('no advierte con la RMV', () => {
    expect(calcularPlanilla(base).detalles.some((d) => d.includes('⚠'))).toBe(false)
  })
})

describe('calcularBeneficiosSociales', () => {
  it('general: gratificación 1,230 + bonificación extraordinaria 9% (110.70) = 1,340.70', () => {
    const b = calcularBeneficiosSociales('general728', 1230, 6)
    expect(b.gratificaciones?.bonificacionExtraordinaria).toBeCloseTo(110.7, 2)
    expect(b.gratificaciones?.monto).toBeCloseTo(1340.7, 2)
  })
  it('general con asignación familiar: base 1,353, bonificación 121.77, total 1,474.77', () => {
    const b = calcularBeneficiosSociales('general728', 1230, 6, undefined, 0, 0, 2026, true)
    expect(b.gratificaciones?.bonificacionExtraordinaria).toBeCloseTo(121.77, 2)
    expect(b.gratificaciones?.monto).toBeCloseTo(1474.77, 2)
    // CTS: (1,353 + 1,353/6) / 12 × 6 = 789.25
    expect(b.cts).toBeCloseTo(789.25, 2)
  })
  it('pequeña empresa: media gratificación (615 + 9% = 670.35) y media CTS (358.75)', () => {
    const b = calcularBeneficiosSociales('pequenaEmpresa', 1230, 6)
    expect(b.gratificaciones?.monto).toBeCloseTo(670.35, 2)
    expect(b.cts).toBeCloseTo(358.75, 2) // (1,230 + 205) / 12 × 6 × 50%
  })
  it('pequeña y micro: 15 días de vacaciones por defecto', () => {
    expect(calcularBeneficiosSociales('pequenaEmpresa', 1230, 12).vacaciones).toBe(615)
    expect(calcularBeneficiosSociales('microempresa', 1230, 12).vacaciones).toBe(615)
    expect(calcularBeneficiosSociales('general728', 1230, 12).vacaciones).toBe(1230)
  })
  it('microempresa: sin CTS ni gratificaciones', () => {
    const b = calcularBeneficiosSociales('microempresa', 1230, 6)
    expect(b.cts).toBe(0)
    expect(b.gratificaciones).toBeNull()
  })
  it('agrario: CTS 9.72% y gratificación 16.66% de la RB (6 meses)', () => {
    const b = calcularBeneficiosSociales('agrario', 1230, 6)
    expect(b.cts).toBeCloseTo(717.34, 2) // 1,230 × 9.72% × 6
    expect(b.gratificaciones?.monto).toBeCloseTo(1229.51, 2) // 1,230 × 16.66% × 6
  })
  it('CAS 2026: gratificación 10% con mínimo S/ 300; CTS 10% por año', () => {
    expect(calcularBeneficiosSociales('cas', 3000, 6, undefined, 0, 0, 2026).gratificaciones?.monto).toBe(300)
    expect(calcularBeneficiosSociales('cas', 2000, 6, undefined, 0, 0, 2026).gratificaciones?.monto).toBe(300) // 10% = 200 → mínimo 300
    expect(calcularBeneficiosSociales('cas', 3000, 12, undefined, 0, 0, 2026).cts).toBe(300)
  })
  it('CAS 2027: 20% sin mínimo; CTS 20% por año', () => {
    expect(calcularBeneficiosSociales('cas', 5000, 6, undefined, 0, 0, 2027).gratificaciones?.monto).toBe(1000)
    expect(calcularBeneficiosSociales('cas', 5000, 24, undefined, 0, 0, 2027).cts).toBe(2000)
  })
})
