import { describe, it, expect } from 'vitest'
import { calcularPlanilla, type InputCalculo } from '../payroll-engine'
import { TASAS_2026 } from '../tasas'

// Valores esperados calculados A MANO (no copiados de la salida del programa).
const base: InputCalculo = {
  regimen: 'general728',
  remuneracionMensual: 3000,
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

describe('tasas (fuente única)', () => {
  it('RMV vigente desde 01/10/2026 (D.S. 015-2026-TR)', () => {
    expect(TASAS_2026.RMV).toBe(1230)
  })
  it('asignación familiar = 10% de la RMV', () => {
    expect(TASAS_2026.ASIGNACION_FAMILIAR_MENSUAL).toBe(123)
    expect(TASAS_2026.ASIGNACION_FAMILIAR_DIARIA).toBe(4.1)
  })
  it('EsSalud agrario 6% (Ley 31969, 2024-2028)', () => {
    expect(TASAS_2026.ESSALUD_AGRARIO).toBe(0.06)
  })
})

describe('calcularPlanilla (v1, motor que guarda las planillas)', () => {
  it('728, S/ 3,000, ONP: neto 2,610 y EsSalud 270', () => {
    const r = calcularPlanilla(base)
    expect(r.totalIngresos).toBe(3000)
    expect(r.onp).toBe(390) // 13%
    expect(r.retencion5ta).toBe(0)
    expect(r.netoPagar).toBe(2610)
    expect(r.essalud).toBe(270) // 9%
    expect(r.costoTotalEmpleador).toBe(3270)
  })

  it('728, S/ 3,000, AFP Integra + asignación familiar', () => {
    const r = calcularPlanilla({ ...base, sistemaPension: 'afp', afp: 'Integra', tieneAsignacionFamiliar: true })
    expect(r.asignacionFamiliar).toBe(123)
    expect(r.totalIngresos).toBe(3123)
    expect(r.afpAporte).toBeCloseTo(312.3, 2) // 10%
    expect(r.afpPrima).toBeCloseTo(42.79, 2) // 1.37%
    expect(r.afpComision).toBeCloseTo(48.41, 2) // 1.55%
    expect(r.netoPagar).toBeCloseTo(3123 - 403.5, 2)
    expect(r.essalud).toBeCloseTo(281.07, 2)
  })

  it('prorratea por días laborados (15 de 30)', () => {
    expect(calcularPlanilla({ ...base, diasLaborados: 15 }).remuneracionBasica).toBe(1500)
  })

  it('agrario: EsSalud al 6%', () => {
    const r = calcularPlanilla({ ...base, regimen: 'agrario', remuneracionMensual: 2000 })
    expect(r.essalud).toBe(120)
  })

  it('5ta categoría, tramo 5-20 UIT (método del motor: ingreso del mes × 12)', () => {
    // 10,000×12 = 120,000; renta neta = 120,000 - 38,500 = 81,500
    // impuesto = 81,500×14% - 0.30×5,500 = 9,760; mensual = 9,760/12 = 813.33
    const r = calcularPlanilla({ ...base, remuneracionMensual: 10000 })
    expect(r.retencion5ta).toBeCloseTo(813.33, 2)
    expect(r.netoPagar).toBeCloseTo(10000 - 1300 - 813.33, 2)
  })

  it('el neto nunca es negativo con ingresos positivos', () => {
    for (const sueldo of [1230, 2500, 5000, 10000, 30000]) {
      expect(calcularPlanilla({ ...base, remuneracionMensual: sueldo }).netoPagar).toBeGreaterThan(0)
    }
  })

  // ---------------------------------------------------------------------
  // PENDIENTES: requieren confirmar el criterio con un contador/laboralista.
  // Se dejan como todo para que no se pierdan (ver docs/AUDITORIA.md).
  // ---------------------------------------------------------------------
  it.todo('5ta: la proyección anual debe incluir las 2 gratificaciones (hoy usa ingreso del mes × 12)')
  it.todo('5ta: umbral de retención hoy fijo en S/ 3,208 (con 14 sueldos sería ≈ S/ 2,750)')
  it.todo('5ta: aplicar según mes (divisores 12/9/8/5/4/1) descontando lo ya retenido')
  it.todo('Valor hora extra: v1 usa divisor 205.7 h, v2 208 h; la práctica común es sueldo/30/8 = 240 h')
  it.todo('v2: periodo.mesCompleto usa la fecha actual del servidor (no determinista)')
  it.todo('v2: un trabajador mensual se paga solo por días no domingo (24/30) con mesCompleto')
  it.todo('v2: mesActual por defecto = mes de hoy; en diciembre retiene el impuesto anual completo')
  it.todo('Unificar v1 y v2 en un solo motor')
})
