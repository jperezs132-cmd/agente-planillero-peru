// Test del motor V2 con diferentes regímenes y fechas
import { calcularPlanillaPorRegimen, REGIMENES_INFO } from '../src/lib/payroll-engine-v2';

console.log('=== TEST MOTOR V2 ===\n');

// Test 1: Régimen general con rango de fechas (diciembre 2026 - tiene 3 feriados)
console.log('TEST 1: General 728, mensual S/ 3,000, diciembre 2026 (1-31)');
const r1 = calcularPlanillaPorRegimen({
  regimen: 'general728',
  tipoTrabajador: 'mensual',
  remuneracion: 3000,
  periodo: { fechaInicio: '2026-12-01', fechaFin: '2026-12-31' },
  horasSemanales: 48,
  sistemaPension: 'afp',
  afp: 'Habitat',
  tieneAsignacionFamiliar: false,
  mesActual: 12,
  gratificacionesPercibidas: 6000, // 2 gratificaciones
});
console.log(`Días totales: ${r1.diasCalculados}, laborables: ${r1.diasLaborables}, no laborables: ${r1.diasNoLaborables}, feriados: ${r1.feriadosEnPeriodo.length}`);
console.log(`Feriados: ${r1.feriadosEnPeriodo.map(f => f.nombre).join(', ')}`);
console.log(`Remuneración básica: S/ ${r1.remuneracionBasica.toFixed(2)} (debería ser ~S/ ${(3000/30*r1.diasLaborables).toFixed(2)})`);
console.log(`Neto: S/ ${r1.netoPagar.toFixed(2)}`);
console.log(`Costo empleador: S/ ${r1.costoTotalEmpleador.toFixed(2)}`);
console.log(`Retención 5ta: S/ ${r1.retencion5ta.toFixed(2)}`);
console.log('');

// Test 2: Jornal - pago por día
console.log('TEST 2: Jornal diario S/ 100/día, 22 días laborables');
const r2 = calcularPlanillaPorRegimen({
  regimen: 'jornal',
  tipoTrabajador: 'jornal',
  remuneracion: 100, // diario
  periodo: { diasLaborados: 22 },
  sistemaPension: 'afp',
  afp: 'Integra',
  tieneAsignacionFamiliar: true,
  mesActual: 11,
});
console.log(`Días trabajados: ${r2.diasLaborables}, días descanso: ${r2.diasNoLaborables}, total a pagar: ${r2.diasCalculados}`);
console.log(`Remuneración básica: S/ ${r2.remuneracionBasica.toFixed(2)} (debería ser 100 × ${r2.diasCalculados})`);
console.log(`Asignación familiar: S/ ${r2.asignacionFamiliar.toFixed(2)}`);
console.log(`Neto: S/ ${r2.netoPagar.toFixed(2)}`);
console.log('');

// Test 3: CAS - sin CTS, sin gratificaciones
console.log('TEST 3: CAS, mensual S/ 3,500');
const r3 = calcularPlanillaPorRegimen({
  regimen: 'cas',
  tipoTrabajador: 'mensual',
  remuneracion: 3500,
  periodo: { diasLaborados: 30 },
  sistemaPension: 'afp',
  afp: 'Habitat',
  tieneAsignacionFamiliar: false, // CAS no reconoce
  mesActual: 11,
});
console.log(`Remuneración básica: S/ ${r3.remuneracionBasica.toFixed(2)}`);
console.log(`AFP obligatorio: S/ ${r3.afpTotal.toFixed(2)}`);
console.log(`ONP: S/ ${r3.onp.toFixed(2)} (debería ser 0)`);
console.log(`Asignación familiar: S/ ${r3.asignacionFamiliar.toFixed(2)} (debería ser 0)`);
console.log(`Neto: S/ ${r3.netoPagar.toFixed(2)}`);
console.log(`Warnings: ${r3.warnings.join('; ')}`);
console.log('');

// Test 4: Agrario - tasa reducida
console.log('TEST 4: Agrario, mensual S/ 2,400, con bono cierre faena');
const r4 = calcularPlanillaPorRegimen({
  regimen: 'agrario',
  tipoTrabajador: 'mensual',
  remuneracion: 2400,
  periodo: { diasLaborados: 30 },
  sistemaPension: 'afp',
  afp: 'Prima',
  tieneAsignacionFamiliar: true,
  bonoCierreFaena: true,
  mesActual: 11,
});
console.log(`EsSalud: S/ ${r4.essalud.toFixed(2)} (debería ser 4% no 9%)`);
console.log(`Bono cierre faena incluido en bonificaciones: S/ ${r4.bonificaciones.toFixed(2)} (debería incluir 15 × 80 = 1200)`);
console.log(`Neto: S/ ${r4.netoPagar.toFixed(2)}`);
console.log(`Costo empleador: S/ ${r4.costoTotalEmpleador.toFixed(2)}`);
console.log('');

// Test 5: Construcción civil con BUC
console.log('TEST 5: Construcción civil, S/ 2,850 + BUC S/ 14.50/día');
const r5 = calcularPlanillaPorRegimen({
  regimen: 'construccion',
  tipoTrabajador: 'mensual',
  remuneracion: 2850,
  periodo: { diasLaborados: 30 },
  sistemaPension: 'afp',
  afp: 'Integra',
  tieneAsignacionFamiliar: true,
  bonificacionUnificada: 14.50,
  mesActual: 11,
});
console.log(`BUC total: S/ ${(14.50 * 30).toFixed(2)} (incluido en bonificaciones: S/ ${r5.bonificaciones.toFixed(2)})`);
console.log(`EsSalud: S/ ${r5.essalud.toFixed(2)}`);
console.log(`Neto: S/ ${r5.netoPagar.toFixed(2)}`);
console.log(`Warnings: ${r5.warnings.join('; ')}`);
console.log('');

// Test 6: Microempresa
console.log('TEST 6: Microempresa, S/ 1,230 (RMV)');
const r6 = calcularPlanillaPorRegimen({
  regimen: 'microempresa',
  tipoTrabajador: 'mensual',
  remuneracion: 1230,
  periodo: { diasLaborados: 30 },
  sistemaPension: 'onp',
  tieneAsignacionFamiliar: false,
  mesActual: 11,
});
console.log(`Remuneración básica: S/ ${r6.remuneracionBasica.toFixed(2)}`);
console.log(`ONP: S/ ${r6.onp.toFixed(2)}`);
console.log(`EsSalud: S/ ${r6.essalud.toFixed(2)}`);
console.log(`Neto: S/ ${r6.netoPagar.toFixed(2)}`);
console.log(`Warnings: ${r6.warnings.join('; ')}`);
console.log('');

// Test 7: Trabajador con 5ta categoría (remuneración alta)
console.log('TEST 7: Trabajador S/ 5,000, mes noviembre (5ta categoría)');
const r7 = calcularPlanillaPorRegimen({
  regimen: 'general728',
  tipoTrabajador: 'mensual',
  remuneracion: 5000,
  periodo: { diasLaborados: 30 },
  sistemaPension: 'afp',
  afp: 'Habitat',
  tieneAsignacionFamiliar: false,
  mesActual: 11,
  gratificacionesPercibidas: 10000,
});
console.log(`Remuneración básica: S/ ${r7.remuneracionBasica.toFixed(2)}`);
console.log(`Retención 5ta: S/ ${r7.retencion5ta.toFixed(2)} (debería ser > 0)`);
console.log(`Detalles 5ta:`);
r7.detalles.filter(d => d.includes('5ta') || d.includes('Tramo') || d.includes('Proyección') || d.includes('Renta') || d.includes('Retención')).forEach(d => console.log(`  ${d}`));
console.log(`Neto: S/ ${r7.netoPagar.toFixed(2)}`);
