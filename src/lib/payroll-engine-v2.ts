// Motor de cálculo de planilla peruano V2
// Cálculos separados por régimen con lógica específica para cada uno
// Soporta: días, meses, o rango de fechas (calcula días laborables reales)
// Jornada estándar: 48 horas semanales (DS 007-2002-TR)

import { TODOS_FERIADOS, esDomingo, obtenerFeriado } from './feriados-pe';

export const TASAS_2026 = {
  ONP: 0.13,
  AFP_APORTACION: 0.10,
  AFP_PRIMA: 0.0137, // Ley 32123
  AFP_COMISION: {
    Integra: 0.0155,
    Habitat: 0.0147,
    Prima: 0.0160,
    Profuturo: 0.0169,
  },
  ESSALUD_GENERAL: 0.09,
  ESSALUD_AGRARIO: 0.04,
  SENATI: 0.0075,
  ASIGNACION_FAMILIAR_DIARIA: 4.10, // 10% RMV / 30 (S/ 123 / 30)
  ASIGNACION_FAMILIAR_MENSUAL: 123.00,
  RMV: 1230.00,
  RMV_DIARIA: 41.00,
  UIT: 5500.00,
  HORAS_SEMANALES: 48,
  HORAS_DIARIAS: 8,
  DIAS_MES: 30,
} as const;

export type Regimen = 'general728' | 'agrario' | 'construccion' | 'cas' | 'microempresa' | 'jornal';
export type SistemaPension = 'onp' | 'afp' | 'ninguno';
export type TipoTrabajador = 'mensual' | 'jornal' | 'quincenal';

// Período de cálculo: puede ser días directos o rango de fechas
export interface PeriodoCalculo {
  // Opción 1: días directos
  diasLaborados?: number;
  // Opción 2: rango de fechas (YYYY-MM-DD)
  fechaInicio?: string;
  fechaFin?: string;
  // Opción 3: mensual (un mes completo)
  mesCompleto?: boolean;
}

export interface InputCalculoPlanilla {
  regimen: Regimen;
  tipoTrabajador: TipoTrabajador; // mensual, jornal, quincenal
  remuneracion: number; // según tipoTrabajador (mensual o diaria)
  periodo: PeriodoCalculo;
  horasSemanales?: number; // default 48
  sistemaPension: SistemaPension;
  afp?: 'Integra' | 'Habitat' | 'Prima' | 'Profuturo';
  tieneAsignacionFamiliar: boolean;
  // Horas extras
  horasExtras25?: number;
  horasExtras35?: number;
  horasExtras100?: number; // domingos/feriados
  // Otros
  otrosHaberes?: number;
  otrosDescuentos?: number;
  bonificacionUnificada?: number; // construcción civil
  bonoCierreFaena?: boolean; // agrario
  esIndustrial?: boolean;
  // Para 5ta categoría: mes actual (1-12) para usar fórmula SUNAT correcta
  mesActual?: number; // 1=enero, 12=diciembre
  // Gratificaciones percibidas en el ejercicio actual
  gratificacionesPercibidas?: number;
}

export interface ResultadoCalculo {
  // Periodo
  diasCalculados: number;
  diasLaborables: number; // sin domingos ni feriados
  diasNoLaborables: number; // domingos + feriados
  feriadosEnPeriodo: Array<{ fecha: string; nombre: string }>;
  // Haberes
  remuneracionBasica: number;
  asignacionFamiliar: number;
  horasExtrasMonto: number;
  horasExtrasDetalle: { tipo: string; horas: number; valorUnitario: number; monto: number }[];
  bonificaciones: number;
  totalIngresos: number;
  // Descuentos
  onp: number;
  afpAporte: number;
  afpPrima: number;
  afpComision: number;
  afpTotal: number;
  retencion5ta: number;
  otrosDescuentos: number;
  totalDescuentos: number;
  // Aportaciones empleador
  essalud: number;
  essaludVida: number;
  senati: number;
  totalAportacionesEmpleador: number;
  // Neto y costo
  netoPagar: number;
  costoTotalEmpleador: number;
  // Metadata
  valorHoraNormal: number;
  valorDiaNormal: number;
  detalles: string[];
  warnings: string[];
}

// ============ FUNCIONES AUXILIARES ============

// Calcula días laborables, no laborables y feriados en un rango
export function calcularDiasPeriodo(periodo: PeriodoCalculo): {
  diasCalculados: number;
  diasLaborables: number;
  diasNoLaborables: number;
  feriadosEnPeriodo: Array<{ fecha: string; nombre: string }>;
  domingosEnPeriodo: number;
} {
  let fechaInicio: Date;
  let fechaFin: Date;

  if (periodo.fechaInicio && periodo.fechaFin) {
    fechaInicio = new Date(periodo.fechaInicio + 'T00:00:00');
    fechaFin = new Date(periodo.fechaFin + 'T00:00:00');
  } else if (periodo.diasLaborados !== undefined) {
    // Si son días directos, asumimos que son días laborables (no se cuentan no laborables)
    return {
      diasCalculados: periodo.diasLaborados,
      diasLaborables: periodo.diasLaborados,
      diasNoLaborables: 0,
      feriadosEnPeriodo: [],
      domingosEnPeriodo: 0,
    };
  } else if (periodo.mesCompleto) {
    const hoy = new Date();
    fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    fechaFin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
  } else {
    return { diasCalculados: 30, diasLaborables: 30, diasNoLaborables: 0, feriadosEnPeriodo: [], domingosEnPeriodo: 0 };
  }

  let diasLaborables = 0;
  let diasNoLaborables = 0;
  let domingos = 0;
  const feriados: Array<{ fecha: string; nombre: string }> = [];
  const current = new Date(fechaInicio);

  while (current <= fechaFin) {
    const feriado = obtenerFeriado(current);
    const domingo = esDomingo(current);
    if (feriado) {
      diasNoLaborables++;
      feriados.push({
        fecha: current.toISOString().slice(0, 10),
        nombre: feriado.nombre,
      });
    } else if (domingo) {
      diasNoLaborables++;
      domingos++;
    } else {
      diasLaborables++;
    }
    current.setDate(current.getDate() + 1);
  }

  return {
    diasCalculados: diasLaborables + diasNoLaborables,
    diasLaborables,
    diasNoLaborables,
    feriadosEnPeriodo: feriados,
    domingosEnPeriodo: domingos,
  };
}

// Valor hora ordinaria según tipo de trabajador
function calcularValorHora(remuneracion: number, tipo: TipoTrabajador, horasSemanales: number): number {
  if (tipo === 'jornal') {
    // Jornal: remuneración diaria / 8 horas (jornada estándar)
    return remuneracion / TASAS_2026.HORAS_DIARIAS;
  }
  // Mensual/quincenal: remuneración mensual / (horas semanales × 4.333)
  const horasMensuales = horasSemanales * 4.333;
  return remuneracion / horasMensuales;
}

// Valor día ordinario
function calcularValorDia(remuneracion: number, tipo: TipoTrabajador): number {
  if (tipo === 'jornal') {
    return remuneracion; // ya es diario
  }
  return remuneracion / TASAS_2026.DIAS_MES;
}

// Cálculo correcto de retención 5ta categoría según fórmula SUNAT
// Documento: Orientación SUNAT 3071 - Cálculo del Impuesto Renta 5ta categoría
function calcularRetencion5taCategoria(
  remuneracionMensualBruta: number,
  mesActual: number, // 1-12
  gratificacionesPercibidas: number,
  totalIngresosMes: number,
): { retencion: number; detalles: string[] } {
  const detalles: string[] = [];
  const uit = TASAS_2026.UIT;
  const deduccion7UIT = uit * 7; // S/ 38,500

  // PASO 1: Proyectar ingreso anual completo
  // Fórmula SUNAT: remuneración mensual × 12 meses + gratificaciones + extras
  // (Se proyecta el AÑO completo, no solo meses restantes)
  const proyeccionAnual = (remuneracionMensualBruta * 12) + gratificacionesPercibidas;

  detalles.push(`Proyección anual: S/ ${remuneracionMensualBruta.toFixed(2)} × 12 meses + S/ ${gratificacionesPercibidas.toFixed(2)} gratificaciones = S/ ${proyeccionAnual.toFixed(2)}`);

  // PASO 2: Si no supera 7 UIT, no hay retención
  if (proyeccionAnual <= deduccion7UIT) {
    detalles.push(`Proyección anual (S/ ${proyeccionAnual.toFixed(2)}) ≤ 7 UIT (S/ ${deduccion7UIT.toFixed(2)}) → NO aplica retención`);
    return { retencion: 0, detalles };
  }

  // PASO 3: Renta neta = proyección - 7 UIT
  const rentaNeta = proyeccionAnual - deduccion7UIT;
  detalles.push(`Renta neta: S/ ${proyeccionAnual.toFixed(2)} - S/ ${deduccion7UIT.toFixed(2)} (7 UIT) = S/ ${rentaNeta.toFixed(2)}`);

  // PASO 4: Aplicar escala progresiva (Art. 53 LIR)
  let impuestoAnual = 0;
  let tramoAplicado = '';
  if (rentaNeta <= 5 * uit) {
    impuestoAnual = rentaNeta * 0.08;
    tramoAplicado = `Tramo 1 (hasta 5 UIT = S/ ${(5 * uit).toFixed(0)}): ${rentaNeta.toFixed(2)} × 8%`;
  } else if (rentaNeta <= 20 * uit) {
    impuestoAnual = rentaNeta * 0.14 - 0.30 * uit;
    tramoAplicado = `Tramo 2 (5-20 UIT): ${rentaNeta.toFixed(2)} × 14% - S/ ${(0.30 * uit).toFixed(2)}`;
  } else if (rentaNeta <= 35 * uit) {
    impuestoAnual = rentaNeta * 0.17 - 0.90 * uit;
    tramoAplicado = `Tramo 3 (20-35 UIT): ${rentaNeta.toFixed(2)} × 17% - S/ ${(0.90 * uit).toFixed(2)}`;
  } else if (rentaNeta <= 45 * uit) {
    impuestoAnual = rentaNeta * 0.20 - 1.95 * uit;
    tramoAplicado = `Tramo 4 (35-45 UIT): ${rentaNeta.toFixed(2)} × 20% - S/ ${(1.95 * uit).toFixed(2)}`;
  } else {
    impuestoAnual = rentaNeta * 0.30 - 6.45 * uit;
    tramoAplicado = `Tramo 5 (>45 UIT): ${rentaNeta.toFixed(2)} × 30% - S/ ${(6.45 * uit).toFixed(2)}`;
  }
  detalles.push(`${tramoAplicado} = S/ ${impuestoAnual.toFixed(2)} (impuesto anual)`);

  // PASO 5: Retención mensual según mes (fórmula SUNAT)
  // El divisor cambia según el mes para distribuir el impuesto anual
  let divisor: number;
  let detalleDivisor = '';
  switch (mesActual) {
    case 1: case 2: case 3:
      divisor = 12;
      detalleDivisor = 'Ene-Mar: impuesto anual / 12';
      break;
    case 4:
      divisor = 9;
      detalleDivisor = 'Abr: impuesto anual / 9 (después de retener Ene-Mar)';
      break;
    case 5: case 6: case 7:
      divisor = 8;
      detalleDivisor = 'May-Jul: impuesto anual / 8';
      break;
    case 8:
      divisor = 5;
      detalleDivisor = 'Ago: impuesto anual / 5';
      break;
    case 9: case 10: case 11:
      divisor = 4;
      detalleDivisor = 'Sep-Nov: impuesto anual / 4';
      break;
    case 12:
      divisor = 1;
      detalleDivisor = 'Dic: regularización anual';
      break;
    default:
      divisor = 12;
  }

  const retencionMensual = Math.max(0, impuestoAnual / divisor);
  detalles.push(`${detalleDivisor} = S/ ${retencionMensual.toFixed(2)}`);

  return { retencion: Math.round(retencionMensual * 100) / 100, detalles };
}

// Cálculo de horas extras con detalle
function calcularHorasExtras(
  valorHoraNormal: number,
  horas25: number,
  horas35: number,
  horas100: number,
): { monto: number; detalle: Array<{ tipo: string; horas: number; valorUnitario: number; monto: number }> } {
  const detalle: Array<{ tipo: string; horas: number; valorUnitario: number; monto: number }> = [];
  let monto = 0;

  if (horas25 > 0) {
    const valor = valorHoraNormal * 1.25;
    const sub = valor * horas25;
    detalle.push({ tipo: 'Extras al 25%', horas: horas25, valorUnitario: valor, monto: sub });
    monto += sub;
  }
  if (horas35 > 0) {
    const valor = valorHoraNormal * 1.35;
    const sub = valor * horas35;
    detalle.push({ tipo: 'Extras al 35%', horas: horas35, valorUnitario: valor, monto: sub });
    monto += sub;
  }
  if (horas100 > 0) {
    const valor = valorHoraNormal * 2.00;
    const sub = valor * horas100;
    detalle.push({ tipo: 'Extras al 100% (domingo/feriado)', horas: horas100, valorUnitario: valor, monto: sub });
    monto += sub;
  }

  return { monto: Math.round(monto * 100) / 100, detalle };
}

// ============ CÁLCULOS POR RÉGIMEN (SEPARADOS) ============

// Régimen General (DL 728) - estándar
function calcularGeneral728(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  const valorDia = calcularValorDia(input.remuneracion, input.tipoTrabajador);
  const valorHora = calcularValorHora(input.remuneracion, input.tipoTrabajador, horasSemanales);

  detalles.push(`Régimen General (DL 728) · Tipo: ${input.tipoTrabajador}`);
  detalles.push(`Valor día: S/ ${valorDia.toFixed(4)} · Valor hora normal: S/ ${valorHora.toFixed(4)} (${horasSemanales}h/semana)`);

  // 1. Remuneración básica prorrateada por días laborables
  const remuneracionBasica = Math.round(valorDia * diasInfo.diasLaborables * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${valorDia.toFixed(4)} × ${diasInfo.diasLaborables} días laborables = S/ ${remuneracionBasica.toFixed(2)}`);

  // 2. Asignación familiar prorrateada por días
  let asignacionFamiliar = 0;
  if (input.tieneAsignacionFamiliar) {
    const asigDia = TASAS_2026.ASIGNACION_FAMILIAR_DIARIA;
    asignacionFamiliar = Math.round(asigDia * diasInfo.diasLaborables * 100) / 100;
    detalles.push(`Asignación familiar: S/ ${asigDia.toFixed(2)}/día × ${diasInfo.diasLaborables} días = S/ ${asignacionFamiliar.toFixed(2)}`);
  }

  // 3. Horas extras
  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);
  if (he.monto > 0) {
    detalles.push(`Horas extras: S/ ${he.monto.toFixed(2)}`);
  }

  // 4. Otros haberes y bonificaciones
  const bonificaciones = input.otrosHaberes || 0;

  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + he.monto + bonificaciones) * 100) / 100;

  // 5. Descuentos al trabajador
  const baseImponible = remuneracionBasica + asignacionFamiliar + he.monto;
  let onp = 0, afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;

  if (input.sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2026.ONP * 100) / 100;
    detalles.push(`ONP 13%: S/ ${baseImponible.toFixed(2)} × 13% = S/ ${onp.toFixed(2)}`);
  } else if (input.sistemaPension === 'afp' && input.afp) {
    afpAporte = Math.round(baseImponible * TASAS_2026.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2026.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2026.AFP_COMISION[input.afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
    detalles.push(`AFP ${input.afp}: Aporte 10% (S/ ${afpAporte.toFixed(2)}) + Prima 1.37% (S/ ${afpPrima.toFixed(2)}) + Comisión ${((TASAS_2026.AFP_COMISION[input.afp]) * 100).toFixed(2)}% (S/ ${afpComision.toFixed(2)}) = S/ ${afpTotal.toFixed(2)}`);
  }

  // 6. Retención 5ta categoría con fórmula SUNAT correcta
  const remuneracionMensualEquivalente = input.tipoTrabajador === 'jornal'
    ? valorDia * 30
    : input.remuneracion;
  const ret5ta = calcularRetencion5taCategoria(
    remuneracionMensualEquivalente,
    input.mesActual || new Date().getMonth() + 1,
    input.gratificacionesPercibidas || 0,
    totalIngresos,
  );
  detalles.push(...ret5ta.detalles);

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((onp + afpTotal + ret5ta.retencion + otrosDescuentos) * 100) / 100;

  // 7. Aportaciones del empleador
  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_GENERAL * 100) / 100;
  detalles.push(`EsSalud 9% (empleador): S/ ${totalIngresos.toFixed(2)} × 9% = S/ ${essalud.toFixed(2)}`);

  let senati = 0;
  if (input.esIndustrial) {
    senati = Math.round(totalIngresos * TASAS_2026.SENATI * 100) / 100;
    detalles.push(`SENATI 0.75% (industrial): S/ ${senati.toFixed(2)}`);
  }

  const totalAportacionesEmpleador = Math.round((essalud + senati) * 100) / 100;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  return {
    diasCalculados: diasInfo.diasCalculados,
    diasLaborables: diasInfo.diasLaborables,
    diasNoLaborables: diasInfo.diasNoLaborables,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo,
    remuneracionBasica,
    asignacionFamiliar,
    horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle,
    bonificaciones,
    totalIngresos,
    onp,
    afpAporte,
    afpPrima,
    afpComision,
    afpTotal,
    retencion5ta: ret5ta.retencion,
    otrosDescuentos,
    totalDescuentos,
    essalud,
    essaludVida: 0,
    senati,
    totalAportacionesEmpleador,
    netoPagar,
    costoTotalEmpleador,
    valorHoraNormal: valorHora,
    valorDiaNormal: valorDia,
    detalles,
    warnings,
  };
}

// Régimen Agrario - tasa reducida EsSalud 4%, bono cierre faena, jornada acumulativa
function calcularAgrario(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  const valorDia = calcularValorDia(input.remuneracion, input.tipoTrabajador);
  const valorHora = calcularValorHora(input.remuneracion, input.tipoTrabajador, horasSemanales);

  detalles.push(`Régimen Agrario (Ley 31047) · EsSalud reducido 4% · Jornada acumulativa permitida`);
  detalles.push(`Valor día: S/ ${valorDia.toFixed(4)} · Valor hora: S/ ${valorHora.toFixed(4)}`);

  // Remuneración por días
  const remuneracionBasica = Math.round(valorDia * diasInfo.diasLaborables * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${valorDia.toFixed(2)} × ${diasInfo.diasLaborables} días laborables = S/ ${remuneracionBasica.toFixed(2)}`);

  let asignacionFamiliar = 0;
  if (input.tieneAsignacionFamiliar) {
    asignacionFamiliar = Math.round(TASAS_2026.ASIGNACION_FAMILIAR_DIARIA * diasInfo.diasLaborables * 100) / 100;
    detalles.push(`Asignación familiar: S/ ${asignacionFamiliar.toFixed(2)}`);
  }

  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);

  // BONIFICACIÓN POR CIERRE DE FAENA - 15 días de remuneración (Ley 31047 art. 13)
  let bonoCierre = 0;
  if (input.bonoCierreFaena) {
    bonoCierre = Math.round(valorDia * 15 * 100) / 100;
    detalles.push(`Bono por cierre de faena (Ley 31047 art. 13): 15 días × S/ ${valorDia.toFixed(2)} = S/ ${bonoCierre.toFixed(2)}`);
    warnings.push('Bono por cierre de faena reemplaza CTS para trabajadores contratados después de Ley 31198');
  }

  const bonificaciones = (input.otrosHaberes || 0) + bonoCierre;
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + he.monto + bonificaciones) * 100) / 100;

  // Descuentos
  const baseImponible = remuneracionBasica + asignacionFamiliar + he.monto;
  let onp = 0, afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;

  if (input.sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2026.ONP * 100) / 100;
  } else if (input.sistemaPension === 'afp' && input.afp) {
    afpAporte = Math.round(baseImponible * TASAS_2026.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2026.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2026.AFP_COMISION[input.afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
  }

  const remuneracionMensualEquivalente = input.tipoTrabajador === 'jornal' ? valorDia * 30 : input.remuneracion;
  const ret5ta = calcularRetencion5taCategoria(remuneracionMensualEquivalente, input.mesActual || new Date().getMonth() + 1, input.gratificacionesPercibidas || 0, totalIngresos);

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((onp + afpTotal + ret5ta.retencion + otrosDescuentos) * 100) / 100;

  // EsSalud REDUCIDO 4% (Ley 31047 art. 9)
  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_AGRARIO * 100) / 100;
  detalles.push(`EsSalud 4% (tasa reducida agraria Ley 31047 art. 9): S/ ${totalIngresos.toFixed(2)} × 4% = S/ ${essalud.toFixed(2)}`);

  const totalAportacionesEmpleador = essalud;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  return {
    diasCalculados: diasInfo.diasCalculados, diasLaborables: diasInfo.diasLaborables, diasNoLaborables: diasInfo.diasNoLaborables,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo, remuneracionBasica, asignacionFamiliar, horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle, bonificaciones, totalIngresos, onp, afpAporte, afpPrima, afpComision, afpTotal,
    retencion5ta: ret5ta.retencion, otrosDescuentos, totalDescuentos, essalud, essaludVida: 0, senati: 0,
    totalAportacionesEmpleador, netoPagar, costoTotalEmpleador, valorHoraNormal: valorHora, valorDiaNormal: valorDia,
    detalles, warnings,
  };
}

// Construcción Civil - BUC, utilidades 20%, sobretiempos especiales
function calcularConstruccion(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  const valorDia = calcularValorDia(input.remuneracion, input.tipoTrabajador);
  const valorHora = calcularValorHora(input.remuneracion, input.tipoTrabajador, horasSemanales);

  detalles.push(`Construcción Civil · BUC por día · Utilidades 20% (mayor a general)`);

  const remuneracionBasica = Math.round(valorDia * diasInfo.diasLaborables * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${valorDia.toFixed(2)} × ${diasInfo.diasLaborables} días = S/ ${remuneracionBasica.toFixed(2)}`);

  let asignacionFamiliar = 0;
  if (input.tieneAsignacionFamiliar) {
    asignacionFamiliar = Math.round(TASAS_2026.ASIGNACION_FAMILIAR_DIARIA * diasInfo.diasLaborables * 100) / 100;
  }

  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);
  if (he.monto > 0) {
    detalles.push(`Horas extras construcción: 25% primeras 2h, 35% siguientes, 100% domingos/feriados`);
  }

  // BUC - Bonificación Unificada de Construcción (por día trabajado)
  const buc = input.bonificacionUnificada || 0;
  const bucTotal = Math.round(buc * diasInfo.diasLaborables * 100) / 100;
  if (buc > 0) {
    detalles.push(`BUC (Bonificación Unificada Construcción): S/ ${buc.toFixed(2)} × ${diasInfo.diasLaborables} días = S/ ${bucTotal.toFixed(2)}`);
  }

  const bonificaciones = (input.otrosHaberes || 0) + bucTotal;
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + he.monto + bonificaciones) * 100) / 100;

  // Descuentos (mismo que general)
  const baseImponible = remuneracionBasica + asignacionFamiliar + he.monto + bucTotal;
  let onp = 0, afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;
  if (input.sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2026.ONP * 100) / 100;
  } else if (input.sistemaPension === 'afp' && input.afp) {
    afpAporte = Math.round(baseImponible * TASAS_2026.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2026.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2026.AFP_COMISION[input.afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
  }

  const remuneracionMensualEquivalente = input.tipoTrabajador === 'jornal' ? valorDia * 30 : input.remuneracion;
  const ret5ta = calcularRetencion5taCategoria(remuneracionMensualEquivalente, input.mesActual || new Date().getMonth() + 1, input.gratificacionesPercibidas || 0, totalIngresos);

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((onp + afpTotal + ret5ta.retencion + otrosDescuentos) * 100) / 100;

  // EsSalud 9% (no tiene reducción)
  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_GENERAL * 100) / 100;
  detalles.push(`EsSalud 9%: S/ ${essalud.toFixed(2)}`);

  const totalAportacionesEmpleador = essalud;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  warnings.push('Utilidades en construcción civil: 20% de renta anual (mayor al régimen general 10%)');

  return {
    diasCalculados: diasInfo.diasCalculados, diasLaborables: diasInfo.diasLaborables, diasNoLaborables: diasInfo.diasNoLaborables,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo, remuneracionBasica, asignacionFamiliar, horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle, bonificaciones, totalIngresos, onp, afpAporte, afpPrima, afpComision, afpTotal,
    retencion5ta: ret5ta.retencion, otrosDescuentos, totalDescuentos, essalud, essaludVida: 0, senati: 0,
    totalAportacionesEmpleador, netoPagar, costoTotalEmpleador, valorHoraNormal: valorHora, valorDiaNormal: valorDia,
    detalles, warnings,
  };
}

// CAS (Sector Público) - SIN CTS, SIN gratificaciones, SIN utilidades, vacaciones 15 días
function calcularCAS(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  const valorDia = calcularValorDia(input.remuneracion, input.tipoTrabajador);
  const valorHora = calcularValorHora(input.remuneracion, input.tipoTrabajador, horasSemanales);

  detalles.push(`CAS (D.L. 1057) · SIN CTS · SIN Gratificaciones · SIN Utilidades · AFP obligatorio · Vacaciones 15 días`);

  const remuneracionBasica = Math.round(valorDia * diasInfo.diasLaborables * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${remuneracionBasica.toFixed(2)}`);

  // CAS: NO tiene asignación familiar
  if (input.tieneAsignacionFamiliar) {
    warnings.push('CAS no reconoce asignación familiar según D.L. 1057');
  }

  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);
  const bonificaciones = input.otrosHaberes || 0;
  const totalIngresos = Math.round((remuneracionBasica + he.monto + bonificaciones) * 100) / 100;

  // AFP OBLIGATORIO para CAS (no puede elegir ONP)
  let afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;
  const afp = input.afp || 'Habitat';
  afpAporte = Math.round(totalIngresos * TASAS_2026.AFP_APORTACION * 100) / 100;
  afpPrima = Math.round(totalIngresos * TASAS_2026.AFP_PRIMA * 100) / 100;
  afpComision = Math.round(totalIngresos * TASAS_2026.AFP_COMISION[afp] * 100) / 100;
  afpTotal = afpAporte + afpPrima + afpComision;
  detalles.push(`AFP ${afp} obligatorio CAS: S/ ${afpTotal.toFixed(2)}`);

  if (input.sistemaPension === 'onp') {
    warnings.push('CAS tiene AFP obligatorio, no se permite ONP');
  }

  const remuneracionMensualEquivalente = input.tipoTrabajador === 'jornal' ? valorDia * 30 : input.remuneracion;
  const ret5ta = calcularRetencion5taCategoria(remuneracionMensualEquivalente, input.mesActual || new Date().getMonth() + 1, input.gratificacionesPercibidas || 0, totalIngresos);

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((afpTotal + ret5ta.retencion + otrosDescuentos) * 100) / 100;

  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_GENERAL * 100) / 100;
  detalles.push(`EsSalud 9%: S/ ${essalud.toFixed(2)}`);

  const totalAportacionesEmpleador = essalud;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  warnings.push('CAS no recibe CTS, gratificaciones ni utilidades');
  warnings.push('Vacaciones CAS: 15 días por año (no 30)');

  return {
    diasCalculados: diasInfo.diasCalculados, diasLaborables: diasInfo.diasLaborables, diasNoLaborables: diasInfo.diasNoLaborables,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo, remuneracionBasica, asignacionFamiliar: 0, horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle, bonificaciones, totalIngresos, onp: 0, afpAporte, afpPrima, afpComision, afpTotal,
    retencion5ta: ret5ta.retencion, otrosDescuentos, totalDescuentos, essalud, essaludVida: 0, senati: 0,
    totalAportacionesEmpleador, netoPagar, costoTotalEmpleador, valorHoraNormal: valorHora, valorDiaNormal: valorDia,
    detalles, warnings,
  };
}

// Microempresa - SIN CTS, SIN gratificaciones, SIN utilidades, vacaciones 15 días
function calcularMicroempresa(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  const valorDia = calcularValorDia(input.remuneracion, input.tipoTrabajador);
  const valorHora = calcularValorHora(input.remuneracion, input.tipoTrabajador, horasSemanales);

  detalles.push(`Microempresa (Ley 28015) · SIN CTS · SIN Gratificaciones · SIN Utilidades · Vacaciones 15 días`);

  if (input.remuneracion < TASAS_2026.RMV) {
    warnings.push(`Remuneración (S/ ${input.remuneracion.toFixed(2)}) es menor a RMV vigente (S/ ${TASAS_2026.RMV})`);
  }

  const remuneracionBasica = Math.round(valorDia * diasInfo.diasLaborables * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${remuneracionBasica.toFixed(2)}`);

  // Microempresa SÍ reconoce asignación familiar
  let asignacionFamiliar = 0;
  if (input.tieneAsignacionFamiliar) {
    asignacionFamiliar = Math.round(TASAS_2026.ASIGNACION_FAMILIAR_DIARIA * diasInfo.diasLaborables * 100) / 100;
  }

  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);
  const bonificaciones = input.otrosHaberes || 0;
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + he.monto + bonificaciones) * 100) / 100;

  const baseImponible = remuneracionBasica + asignacionFamiliar + he.monto;
  let onp = 0, afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;
  if (input.sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2026.ONP * 100) / 100;
  } else if (input.sistemaPension === 'afp' && input.afp) {
    afpAporte = Math.round(baseImponible * TASAS_2026.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2026.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2026.AFP_COMISION[input.afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
  }

  // Microempresa: no suele tener retención 5ta (remuneraciones bajas)
  let retencion5ta = 0;
  if (input.remuneracion >= TASAS_2026.RMV * 2.5) {
    const ret5ta = calcularRetencion5taCategoria(input.remuneracion, input.mesActual || new Date().getMonth() + 1, 0, totalIngresos);
    retencion5ta = ret5ta.retencion;
  }

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((onp + afpTotal + retencion5ta + otrosDescuentos) * 100) / 100;

  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_GENERAL * 100) / 100;
  detalles.push(`EsSalud 9%: S/ ${essalud.toFixed(2)}`);

  const totalAportacionesEmpleador = essalud;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  warnings.push('Microempresa no entrega CTS, gratificaciones ni utilidades (Ley 28015)');
  warnings.push('Vacaciones microempresa: 15 días por año (no 30)');

  return {
    diasCalculados: diasInfo.diasCalculados, diasLaborables: diasInfo.diasLaborables, diasNoLaborables: diasInfo.diasNoLaborables,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo, remuneracionBasica, asignacionFamiliar, horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle, bonificaciones, totalIngresos, onp, afpAporte, afpPrima, afpComision, afpTotal,
    retencion5ta, otrosDescuentos, totalDescuentos, essalud, essaludVida: 0, senati: 0,
    totalAportacionesEmpleador, netoPagar, costoTotalEmpleador, valorHoraNormal: valorHora, valorDiaNormal: valorDia,
    detalles, warnings,
  };
}

// Jornal Diario - pago por día trabajado, RMV mínima diaria = RMV/30
function calcularJornal(input: InputCalculoPlanilla, diasInfo: ReturnType<typeof calcularDiasPeriodo>): ResultadoCalculo {
  const detalles: string[] = [];
  const warnings: string[] = [];
  const horasSemanales = input.horasSemanales || TASAS_2026.HORAS_SEMANALES;

  // Para jornal, la remuneración es DIARIA
  const remuneracionDiaria = input.remuneracion;
  const valorDia = remuneracionDiaria;
  const valorHora = remuneracionDiaria / TASAS_2026.HORAS_DIARIAS;

  detalles.push(`Jornal Diario · Pago por día trabajado · RMV diaria: S/ ${TASAS_2026.RMV_DIARIA}`);

  if (remuneracionDiaria < TASAS_2026.RMV_DIARIA) {
    warnings.push(`Jornal diario (S/ ${remuneracionDiaria.toFixed(2)}) es menor a RMV diaria (S/ ${TASAS_2026.RMV_DIARIA})`);
  }

  // Para jornal: se pagan los días efectivamente trabajados
  // Los días no laborables (domingos) se pagan como descanso semanal solo si trabajó la semana completa
  // Por simplicidad: usamos diasLaborables + un descanso por cada 6 días laborados
  const diasTrabajados = diasInfo.diasLaborables;
  const diasDescanso = Math.floor(diasTrabajados / 6); // 1 descanso por cada 6 días trabajados
  const diasAPagar = diasTrabajados + diasDescanso;

  detalles.push(`Días trabajados: ${diasTrabajados} · Días descanso (1 por cada 6): ${diasDescanso} · Total a pagar: ${diasAPagar} días`);

  const remuneracionBasica = Math.round(valorDia * diasAPagar * 100) / 100;
  detalles.push(`Remuneración: S/ ${valorDia.toFixed(2)} × ${diasAPagar} días = S/ ${remuneracionBasica.toFixed(2)}`);

  let asignacionFamiliar = 0;
  if (input.tieneAsignacionFamiliar) {
    const asigDia = TASAS_2026.ASIGNACION_FAMILIAR_DIARIA;
    asignacionFamiliar = Math.round(asigDia * diasAPagar * 100) / 100;
    detalles.push(`Asignación familiar: S/ ${asigDia.toFixed(2)}/día × ${diasAPagar} días = S/ ${asignacionFamiliar.toFixed(2)}`);
  }

  const he = calcularHorasExtras(valorHora, input.horasExtras25 || 0, input.horasExtras35 || 0, input.horasExtras100 || 0);
  if (he.monto > 0) {
    detalles.push(`Horas extras (valor hora jornal = S/ ${valorHora.toFixed(4)}): S/ ${he.monto.toFixed(2)}`);
  }

  const bonificaciones = input.otrosHaberes || 0;
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + he.monto + bonificaciones) * 100) / 100;

  // Descuentos
  const baseImponible = remuneracionBasica + asignacionFamiliar + he.monto;
  let onp = 0, afpAporte = 0, afpPrima = 0, afpComision = 0, afpTotal = 0;
  if (input.sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2026.ONP * 100) / 100;
    detalles.push(`ONP 13%: S/ ${onp.toFixed(2)}`);
  } else if (input.sistemaPension === 'afp' && input.afp) {
    afpAporte = Math.round(baseImponible * TASAS_2026.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2026.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2026.AFP_COMISION[input.afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
    detalles.push(`AFP ${input.afp}: S/ ${afpTotal.toFixed(2)}`);
  }

  // 5ta categoría: proyectar con remuneración mensual equivalente
  const remuneracionMensualEquivalente = valorDia * diasAPagar; // mes con días trabajados reales
  const ret5ta = calcularRetencion5taCategoria(remuneracionMensualEquivalente, input.mesActual || new Date().getMonth() + 1, input.gratificacionesPercibidas || 0, totalIngresos);

  const otrosDescuentos = input.otrosDescuentos || 0;
  const totalDescuentos = Math.round((onp + afpTotal + ret5ta.retencion + otrosDescuentos) * 100) / 100;

  const essalud = Math.round(totalIngresos * TASAS_2026.ESSALUD_GENERAL * 100) / 100;
  detalles.push(`EsSalud 9%: S/ ${essalud.toFixed(2)}`);

  const totalAportacionesEmpleador = essalud;
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  warnings.push('Jornal: se paga por días efectivamente trabajados + descanso semanal (1 por cada 6 días)');
  warnings.push('Día domingo trabajado: recargo del 100% (pago doble)');

  return {
    diasCalculados: diasAPagar, diasLaborables: diasTrabajados, diasNoLaborables: diasDescanso,
    feriadosEnPeriodo: diasInfo.feriadosEnPeriodo, remuneracionBasica, asignacionFamiliar, horasExtrasMonto: he.monto,
    horasExtrasDetalle: he.detalle, bonificaciones, totalIngresos, onp, afpAporte, afpPrima, afpComision, afpTotal,
    retencion5ta: ret5ta.retencion, otrosDescuentos, totalDescuentos, essalud, essaludVida: 0, senati: 0,
    totalAportacionesEmpleador, netoPagar, costoTotalEmpleador, valorHoraNormal: valorHora, valorDiaNormal: valorDia,
    detalles, warnings,
  };
}

// ============ FUNCIÓN PRINCIPAL: CALCULAR PLANILLA POR RÉGIMEN ============
export function calcularPlanillaPorRegimen(input: InputCalculoPlanilla): ResultadoCalculo {
  // Calcular días del periodo
  const diasInfo = calcularDiasPeriodo(input.periodo);

  // Dispatch a la función específica del régimen
  switch (input.regimen) {
    case 'general728':
      return calcularGeneral728(input, diasInfo);
    case 'agrario':
      return calcularAgrario(input, diasInfo);
    case 'construccion':
      return calcularConstruccion(input, diasInfo);
    case 'cas':
      return calcularCAS(input, diasInfo);
    case 'microempresa':
      return calcularMicroempresa(input, diasInfo);
    case 'jornal':
      return calcularJornal(input, diasInfo);
    default:
      return calcularGeneral728(input, diasInfo);
  }
}

// ============ INFO DE RÉGIMENES ============
export const REGIMENES_INFO: Record<Regimen, { label: string; descripcion: string; baseLegal: string; caracteristicas: string[] }> = {
  general728: {
    label: 'Régimen General (DL 728)',
    descripcion: 'Régimen privado común con todos los beneficios sociales',
    baseLegal: 'D.S. 05-95-TR (TUO DL 728)',
    caracteristicas: ['CTS: Sí', 'Gratificaciones: Sí (julio/diciembre)', 'Vacaciones: 30 días', 'Utilidades: 10%', 'EsSalud: 9%'],
  },
  agrario: {
    label: 'Régimen Agrario (Ley 31047)',
    descripcion: 'Sector agrario con tasa reducida y bono por cierre de faena',
    baseLegal: 'Ley 31047, Ley 31198',
    caracteristicas: ['CTS: Bono cierre faena (15 días)', 'Gratificaciones: Sí', 'Vacaciones: 30 días', 'Utilidades: 5%', 'EsSalud: 4% reducido'],
  },
  construccion: {
    label: 'Construcción Civil',
    descripcion: 'Trabajadores de obra con BUC y utilidades 20%',
    baseLegal: 'D.S. 011-2019-TR',
    caracteristicas: ['CTS: Sí', 'Gratificaciones: Sí', 'Vacaciones: 30 días', 'Utilidades: 20%', 'BUC: por día trabajado'],
  },
  cas: {
    label: 'CAS (Sector Público)',
    descripcion: 'Sector público sin CTS ni gratificaciones',
    baseLegal: 'D.L. 1057',
    caracteristicas: ['CTS: NO', 'Gratificaciones: NO', 'Vacaciones: 15 días', 'Utilidades: NO', 'AFP: obligatorio'],
  },
  microempresa: {
    label: 'Microempresa (Ley 28015)',
    descripcion: 'Hasta 10 trabajadores, sin CTS ni gratificaciones',
    baseLegal: 'Ley 28015',
    caracteristicas: ['CTS: NO', 'Gratificaciones: NO', 'Vacaciones: 15 días', 'Utilidades: NO', 'EsSalud: 9%'],
  },
  jornal: {
    label: 'Jornal Diario',
    descripcion: 'Pago por día trabajado, RMV mínima diaria',
    baseLegal: 'Normas régimen general aplicables',
    caracteristicas: ['Pago: por día', 'CTS: Sí', 'Gratificaciones: Sí', 'Vacaciones: 30 días', 'EsSalud: 9%'],
  },
};

// Compatibilidad con versión anterior
export const TASAS_2025 = TASAS_2026;
