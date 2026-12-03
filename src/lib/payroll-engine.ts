// Motor de cálculo de planilla peruano
// Soporta 6 regímenes: general728, agrario, construccion, cas, microempresa, jornal
// Tasas vigentes 2026 (UIT 5,500 - D.S. 301-2025-EF, RMV 1,230 desde 1 oct 2026)
// AFP prima 1.37% (reducida por Ley 32123), comisiones SBS nov 2026

export const TASAS_2026 = {
  ONP: 0.13,
  AFP_APORTACION: 0.10,
  AFP_PRIMA: 0.0137, // Reducida por Ley 32123 (antes 1.77%)
  AFP_COMISION: {
    Integra: 0.0155,
    Habitat: 0.0147,
    Prima: 0.0160,
    Profuturo: 0.0169, // Actualizada nov 2026 (antes 1.60%)
  },
  ESSALUD_GENERAL: 0.09,
  ESSALUD_AGRARIO: 0.04,
  ESSALUD_VIDA: 0.015,
  SENATI: 0.0075,
  ASIGNACION_FAMILIAR_MENSUAL: 123.00, // 10% de RMV vigente (S/ 1,230)
  RMV: 1230.00, // Vigente desde 1 oct 2026
  UIT: 5500.00, // D.S. 301-2025-EF
  REM_MAX_ASEGURABLE: 12732.70, // SBS nov 2026
  GRATIFICACION: 0.16666666666666666, // 1/6 de remuneración
  CTS_FACTOR: 0.16666666666666666 + 0.08333333333333333, // un sueldo + 1/6
} as const;

// Alias para compatibilidad con código existente
export const TASAS_2025 = TASAS_2026;

export type Regimen = 'general728' | 'agrario' | 'construccion' | 'cas' | 'microempresa' | 'jornal';
export type SistemaPension = 'onp' | 'afp' | 'ninguno';

export interface InputCalculo {
  regimen: Regimen;
  remuneracionMensual: number;     // sueldo base mensual
  diasLaborados: number;            // días del mes trabajados
  horasExtras25: number;            // horas extras al 25%
  horasExtras35: number;            // horas extras al 35%
  horasExtras100: number;           // horas extras al 100% (domingo/festivo)
  horasNormalesMes: number;         // total horas normales del mes
  sistemaPension: SistemaPension;
  afp?: 'Integra' | 'Habitat' | 'Prima' | 'Profuturo';
  tieneAsignacionFamiliar: boolean;
  otrosHaberes: number;             // bonos, gratificaciones extraordinarias
  otrosDescuentos: number;          // adelantos, descuentos judiciales
  bonificacionUnificada?: number;   // solo construcción civil
  bonoCierreFaena?: boolean;        // solo agrario
  esIndustrial?: boolean;           // aplica SENATI
}

export interface ResultadoCalculo {
  remuneracionBasica: number;
  asignacionFamiliar: number;
  horasExtrasMonto: number;
  bonificaciones: number;
  totalIngresos: number;
  onp: number;
  afpAporte: number;
  afpPrima: number;
  afpComision: number;
  afpTotal: number;
  retencion5ta: number;
  otrosDescuentos: number;
  totalDescuentos: number;
  essalud: number;
  essaludVida: number;
  senati: number;
  totalAportacionesEmpleador: number;
  netoPagar: number;
  costoTotalEmpleador: number;
  detalles: string[];
}

// Valor hora extra según régimen
function valorHoraExtra(
  remuneracionMensual: number,
  horasSemanales: number,
  tipo: '25' | '35' | '100'
): { valorHora: number; factor: number } {
  // Valor hora normal = remuneración / 4.333 / horas semanales
  // Para 48h semanales: ~remuneración/208.0 (mes)
  const horasMes = (horasSemanales / 7) * 30; // ~205.7 para 48h
  const valorHoraNormal = remuneracionMensual / horasMes;
  const factorMap = { '25': 1.25, '35': 1.35, '100': 2.00 };
  const factor = factorMap[tipo];
  return { valorHora: valorHoraNormal * factor, factor };
}

// Cálculo de retención de 5ta categoría (Régimen SUNAT)
// Fórmula: retención = ((renta_neta_proyectada_anual - 7 UIT) * escala) / 12
// Deducción 7 UIT = S/ 38,500 (UIT 2026 = S/ 5,500)
function calcularRetencion5ta(
  remuneracionBruta: number,
  ingresoProyectadoAnual: number
): number {
  // UIT 2026: S/ 5,500 → 7 UIT exoneradas = S/ 38,500
  const uit = TASAS_2026.UIT;
  const deduccion7UIT = uit * 7; // S/ 38,500
  const rentaNeta = Math.max(0, ingresoProyectadoAnual - deduccion7UIT);
  // Escala progresiva vigente (Art. 53 LIR, RS SUNAT):
  // Hasta 5 UIT: 8%
  // 5-20 UIT: 14% - 0.30 UIT
  // 20-35 UIT: 17% - 0.90 UIT
  // 35-45 UIT: 20% - 1.95 UIT
  // >45 UIT: 30% - 6.45 UIT
  let impuestoAnual = 0;
  if (rentaNeta <= 0) {
    impuestoAnual = 0;
  } else if (rentaNeta <= 5 * uit) {
    impuestoAnual = rentaNeta * 0.08;
  } else if (rentaNeta <= 20 * uit) {
    impuestoAnual = rentaNeta * 0.14 - 0.30 * uit;
  } else if (rentaNeta <= 35 * uit) {
    impuestoAnual = rentaNeta * 0.17 - 0.90 * uit;
  } else if (rentaNeta <= 45 * uit) {
    impuestoAnual = rentaNeta * 0.20 - 1.95 * uit;
  } else {
    impuestoAnual = rentaNeta * 0.30 - 6.45 * uit;
  }
  const retencionMensual = Math.max(0, impuestoAnual / 12);
  // Si la remuneración bruta es baja, no aplica retención
  // 7 UIT / 12 meses ≈ S/ 3,208 mensual (umbral aprox)
  if (remuneracionBruta < 3208) return 0;
  return Math.round(retencionMensual * 100) / 100;
}

export function calcularPlanilla(input: InputCalculo): ResultadoCalculo {
  const detalles: string[] = [];
  const {
    regimen,
    remuneracionMensual,
    diasLaborados,
    horasExtras25,
    horasExtras35,
    horasExtras100,
    horasNormalesMes = 0,
    sistemaPension,
    afp,
    tieneAsignacionFamiliar,
    otrosHaberes,
    otrosDescuentos,
    bonificacionUnificada = 0,
    bonoCierreFaena = false,
    esIndustrial = false,
  } = input;

  // 1. Remuneración básica prorrateada por días
  const remuneracionDiaria = remuneracionMensual / 30;
  const remuneracionBasica = Math.round(remuneracionDiaria * diasLaborados * 100) / 100;
  detalles.push(`Remuneración básica: S/ ${remuneracionMensual.toFixed(2)} ÷ 30 días × ${diasLaborados} días = S/ ${remuneracionBasica.toFixed(2)}`);

  // 2. Asignación familiar (sólo si régimen la reconoce y tiene hijos)
  // Microempresa: no aplica. CAS: no aplica. Agrario/728/Construcción/Jornal: aplica.
  let asignacionFamiliar = 0;
  const regimenesConAsignacion: Regimen[] = ['general728', 'agrario', 'construccion', 'jornal'];
  if (tieneAsignacionFamiliar && regimenesConAsignacion.includes(regimen)) {
    asignacionFamiliar = Math.round((TASAS_2025.ASIGNACION_FAMILIAR_MENSUAL / 30) * diasLaborados * 100) / 100;
    detalles.push(`Asignación familiar (10% RMV): S/ ${TASAS_2025.ASIGNACION_FAMILIAR_MENSUAL.toFixed(2)} ÷ 30 × ${diasLaborados} = S/ ${asignacionFamiliar.toFixed(2)}`);
  }

  // 3. Horas extras
  let horasExtrasMonto = 0;
  const horasSemanales = 48;
  if (horasExtras25 > 0) {
    const { valorHora } = valorHoraExtra(remuneracionMensual, horasSemanales, '25');
    horasExtrasMonto += valorHora * horasExtras25;
    detalles.push(`Horas extras al 25%: ${horasExtras25}h × S/ ${valorHora.toFixed(2)} = S/ ${(valorHora * horasExtras25).toFixed(2)}`);
  }
  if (horasExtras35 > 0) {
    const { valorHora } = valorHoraExtra(remuneracionMensual, horasSemanales, '35');
    horasExtrasMonto += valorHora * horasExtras35;
    detalles.push(`Horas extras al 35%: ${horasExtras35}h × S/ ${valorHora.toFixed(2)} = S/ ${(valorHora * horasExtras35).toFixed(2)}`);
  }
  if (horasExtras100 > 0) {
    const { valorHora } = valorHoraExtra(remuneracionMensual, horasSemanales, '100');
    horasExtrasMonto += valorHora * horasExtras100;
    detalles.push(`Horas extras al 100%: ${horasExtras100}h × S/ ${valorHora.toFixed(2)} = S/ ${(valorHora * horasExtras100).toFixed(2)}`);
  }

  // 4. Bonificaciones específicas por régimen
  let bonificaciones = otrosHaberes;
  if (regimen === 'construccion' && bonificacionUnificada > 0) {
    bonificaciones += bonificacionUnificada;
    detalles.push(`Bonificación Unificada de Construcción (BUC): S/ ${bonificacionUnificada.toFixed(2)}`);
  }
  if (regimen === 'agrario' && bonoCierreFaena) {
    // 15 días de remuneración al cierre de faena (Ley 31047)
    const bono = remuneracionDiaria * 15;
    bonificaciones += bono;
    detalles.push(`Bono por cierre de faena (Ley 31047): 15 días × S/ ${remuneracionDiaria.toFixed(2)} = S/ ${bono.toFixed(2)}`);
  }

  // 5. Total ingresos
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + horasExtrasMonto + bonificaciones) * 100) / 100;
  detalles.push(`TOTAL INGRESOS: S/ ${totalIngresos.toFixed(2)}`);

  // 6. Descuentos al trabajador
  let onp = 0;
  let afpAporte = 0;
  let afpPrima = 0;
  let afpComision = 0;
  let afpTotal = 0;

  // Base imponible AFP/ONP = TODO lo remunerativo del mes
  // Incluye: remuneración básica + asignación familiar + horas extras + bonificaciones remunerativas
  // NO incluye: CTS, movilidad, adelantos, BETA (agrario)
  const baseImponible = remuneracionBasica + asignacionFamiliar + horasExtrasMonto + bonificaciones;

  if (sistemaPension === 'onp') {
    onp = Math.round(baseImponible * TASAS_2025.ONP * 100) / 100;
    detalles.push(`ONP (13%): Base S/ ${baseImponible.toFixed(2)} × 13% = S/ ${onp.toFixed(2)}`);
  } else if (sistemaPension === 'afp' && afp) {
    afpAporte = Math.round(baseImponible * TASAS_2025.AFP_APORTACION * 100) / 100;
    afpPrima = Math.round(baseImponible * TASAS_2025.AFP_PRIMA * 100) / 100;
    afpComision = Math.round(baseImponible * TASAS_2025.AFP_COMISION[afp] * 100) / 100;
    afpTotal = afpAporte + afpPrima + afpComision;
    detalles.push(`AFP ${afp}: Base S/ ${baseImponible.toFixed(2)} → Aporte 10% (S/ ${afpAporte.toFixed(2)}) + Prima 1.37% (S/ ${afpPrima.toFixed(2)}) + Comisión ${((TASAS_2025.AFP_COMISION[afp])*100).toFixed(2)}% (S/ ${afpComision.toFixed(2)}) = S/ ${afpTotal.toFixed(2)}`);
  }

  // 7. Retención 5ta categoría
  // Microempresa y CAS no suelen tener retención por niveles de remuneración
  let retencion5ta = 0;
  if (regimen !== 'microempresa') {
    const proyeccionAnual = totalIngresos * 12;
    retencion5ta = calcularRetencion5ta(totalIngresos, proyeccionAnual);
    if (retencion5ta > 0) {
      detalles.push(`Retención 5ta categoría (proyección anual S/ ${proyeccionAnual.toFixed(0)}): S/ ${retencion5ta.toFixed(2)}`);
    }
  }

  const totalDescuentos = Math.round((onp + afpTotal + retencion5ta + otrosDescuentos) * 100) / 100;
  if (otrosDescuentos > 0) {
    detalles.push(`Otros descuentos: S/ ${otrosDescuentos.toFixed(2)}`);
  }
  detalles.push(`TOTAL DESCUENTOS: S/ ${totalDescuentos.toFixed(2)}`);

  // 8. Aportaciones del empleador
  let essalud = 0;
  let essaludVida = 0;
  let senati = 0;

  const tasaEssalud = regimen === 'agrario' ? TASAS_2025.ESSALUD_AGRARIO : TASAS_2025.ESSALUD_GENERAL;
  essalud = Math.round(totalIngresos * tasaEssalud * 100) / 100;
  detalles.push(`Essalud (${(tasaEssalud * 100).toFixed(0)}%): S/ ${totalIngresos.toFixed(2)} × ${(tasaEssalud * 100).toFixed(0)}% = S/ ${essalud.toFixed(2)}${regimen === 'agrario' ? ' (tasa reducida Ley 31047)' : ''}`);

  // Essalud Vida aplica a empresas con >100 trabajadores; lo mostramos como opcional
  // Para simplificar, lo dejamos en 0 por defecto

  if (esIndustrial && regimen !== 'microempresa') {
    senati = Math.round(totalIngresos * TASAS_2025.SENATI * 100) / 100;
    detalles.push(`SENATI (0.75% — empresas industriales): S/ ${senati.toFixed(2)}`);
  }

  const totalAportacionesEmpleador = Math.round((essalud + essaludVida + senati) * 100) / 100;

  // 9. Neto a pagar
  const netoPagar = Math.round((totalIngresos - totalDescuentos) * 100) / 100;
  detalles.push(`NETO A PAGAR: S/ ${totalIngresos.toFixed(2)} - S/ ${totalDescuentos.toFixed(2)} = S/ ${netoPagar.toFixed(2)}`);

  // 10. Costo total empleador
  const costoTotalEmpleador = Math.round((totalIngresos + totalAportacionesEmpleador) * 100) / 100;

  return {
    remuneracionBasica,
    asignacionFamiliar,
    horasExtrasMonto: Math.round(horasExtrasMonto * 100) / 100,
    bonificaciones,
    totalIngresos,
    onp,
    afpAporte,
    afpPrima,
    afpComision,
    afpTotal,
    retencion5ta,
    otrosDescuentos,
    totalDescuentos,
    essalud,
    essaludVida,
    senati,
    totalAportacionesEmpleador,
    netoPagar,
    costoTotalEmpleador,
    detalles,
  };
}

// Beneficios sociales
export interface BeneficiosResult {
  cts: number;
  gratificaciones: { monto: number; meses: string } | null;
  vacaciones: number;
  utilidades: number;
  liquidacion: number;
  detalles: string[];
}

export function calcularBeneficiosSociales(
  regimen: Regimen,
  remuneracionMensual: number,
  mesesTrabajados: number, // meses completos trabajados en el semestre (CTS) o año (gratificación)
  diasVacaciones: number = 30,
  diasCese = 0, // días desde último devengamiento
  utilidadesAnuales = 0
): BeneficiosResult {
  const detalles: string[] = [];
  const remuneracionDiaria = remuneracionMensual / 30;
  const asignacionFamiliarMensual = TASAS_2025.ASIGNACION_FAMILIAR_MENSUAL;
  const baseCTS = remuneracionMensual + asignacionFamiliarMensual;
  const baseCTSdiaria = baseCTS / 30;

  let cts = 0;
  let gratificaciones: { monto: number; meses: string } | null = null;
  let vacaciones = 0;
  let utilidades = 0;
  let liquidacion = 0;

  // CTS: 1 sueldo + 1/6 (gratificación) por año = 1/12 por mes
  // Regímenes con CTS: general728, agrario (parcial), construccion, jornal
  const regimenesConCTS: Regimen[] = ['general728', 'agrario', 'construccion', 'jornal'];
  if (regimenesConCTS.includes(regimen)) {
    // 1/12 de (remuneración + asignación + 1/6 gratificación) por mes
    const gratificacionAportable = remuneracionMensual / 6; // 1/6 de remuneración como aporte CTS
    const baseAportable = remuneracionMensual + asignacionFamiliarMensual + gratificacionAportable;
    cts = Math.round((baseAportable / 12) * mesesTrabajados * 100) / 100;
    detalles.push(`CTS: Base aportable S/ ${baseAportable.toFixed(2)} ÷ 12 meses × ${mesesTrabajados} meses = S/ ${cts.toFixed(2)}`);
    if (regimen === 'agrario') {
      detalles.push('Nota: Trabajadores agrarios con contrato anterior a 2022 mantienen CTS; nuevos contratos tienen bonificación por cierre de faena en lugar de CTS.');
    }
  } else {
    detalles.push(`CTS: No aplica para régimen ${regimen} (${regimen === 'cas' ? 'CAS no tiene CTS según DL 1057' : regimen === 'microempresa' ? 'Microempresa no tiene CTS según Ley 28015' : ''})`);
  }

  // Gratificaciones: julio y diciembre
  // Regímenes con gratificación: general728, agrario, construccion, jornal
  const regimenesConGratificacion: Regimen[] = ['general728', 'agrario', 'construccion', 'jornal'];
  if (regimenesConGratificacion.includes(regimen)) {
    // 1 sueldo + 1/6 (bono extraordinario) si laboró los 6 meses
    const gratificacionCompleta = remuneracionMensual + (remuneracionMensual / 6);
    const gratificacion = Math.round((gratificacionCompleta * mesesTrabajados / 6) * 100) / 100;
    gratificaciones = { monto: gratificacion, meses: mesesTrabajados >= 6 ? '6 (completa)' : `${mesesTrabajados} (prorrateada)` };
    detalles.push(`Gratificación (${mesesTrabajados >= 6 ? 'completa' : 'prorrateada'}): S/ ${gratificacionCompleta.toFixed(2)} × ${mesesTrabajados}/6 = S/ ${gratificacion.toFixed(2)}`);
  } else {
    detalles.push(`Gratificaciones: No aplica para régimen ${regimen}`);
  }

  // Vacaciones: 30 días por año, 2.5 días por mes
  const regimenesConVacaciones: Regimen[] = ['general728', 'agrario', 'construccion', 'jornal', 'cas'];
  if (regimenesConVacaciones.includes(regimen)) {
    vacaciones = Math.round(remuneracionDiaria * diasVacaciones * 100) / 100;
    detalles.push(`Vacaciones: ${diasVacaciones} días × S/ ${remuneracionDiaria.toFixed(2)} = S/ ${vacaciones.toFixed(2)}`);
  } else {
    detalles.push(`Vacaciones: Microempresa no tiene vacaciones pagadas según Ley 28015`);
  }

  // Utilidades: general728 10%, agrario 5%, construccion 20%, microempresa y CAS no
  const tasasUtilidades: Record<Regimen, number> = {
    general728: 0.10,
    agrario: 0.05,
    construccion: 0.20,
    cas: 0,
    microempresa: 0,
    jornal: 0.10,
  };
  const tasaUtil = tasasUtilidades[regimen];
  if (tasaUtil > 0 && utilidadesAnuales > 0) {
    utilidades = Math.round(utilidadesAnuales * tasaUtil * 100) / 100;
    detalles.push(`Utilidades (${(tasaUtil * 100).toFixed(0)}% Renta Anual): S/ ${utilidadesAnuales.toFixed(2)} × ${(tasaUtil * 100).toFixed(0)}% = S/ ${utilidades.toFixed(2)}`);
  } else {
    detalles.push(`Utilidades: No aplica para régimen ${regimen}`);
  }

  // Liquidación por cese
  if (diasCese > 0 || mesesTrabajados > 0) {
    // CTS devengada + gratificación prorrateada + vacaciones truncas
    const ctsCese = cts;
    const gratCese = gratificaciones?.monto ?? 0;
    const vacTruncas = Math.round(remuneracionDiaria * (diasVacaciones * mesesTrabajados / 12) * 100) / 100;
    liquidacion = Math.round((ctsCese + gratCese + vacTruncas) * 100) / 100;
    detalles.push(`Liquidación por cese: CTS (S/ ${ctsCese.toFixed(2)}) + Gratificación trunca (S/ ${gratCese.toFixed(2)}) + Vacaciones truncas (S/ ${vacTruncas.toFixed(2)}) = S/ ${liquidacion.toFixed(2)}`);
  }

  return {
    cts,
    gratificaciones,
    vacaciones,
    utilidades,
    liquidacion,
    detalles,
  };
}

// Lista de regímenes disponibles con metadata
export const REGIMENES_INFO: Record<Regimen, { label: string; descripcion: string; baseLegal: string }> = {
  general728: {
    label: 'Régimen General (DL 728)',
    descripcion: 'Trabajadores del régimen privado común. Incluye CTS, gratificaciones, utilidades, vacaciones.',
    baseLegal: 'Decreto Legislativo 728, Ley de Productividad y Competitividad Laboral',
  },
  agrario: {
    label: 'Régimen Agrario (Ley 31047)',
    descripcion: 'Trabajadores del agro. Aportaciones reducidas, bonificación por cierre de faena, jornada acumulativa.',
    baseLegal: 'Ley 31047, Ley de Promoción Agraria',
  },
  construccion: {
    label: 'Construcción Civil',
    descripcion: 'Trabajadores de obra. BUC, bonificaciones por horas extras elevadas, movilidad.',
    baseLegal: 'Decreto Supremo 011-2019-TR, Convenios de Construcción Civil',
  },
  cas: {
    label: 'CAS (Sector Público)',
    descripcion: 'Contratación Administrativa de Servicios. Sin CTS, sin gratificaciones, sin utilidades.',
    baseLegal: 'Decreto Legislativo 1057, modificatorias',
  },
  microempresa: {
    label: 'Microempresa (Ley 28015)',
    descripcion: 'Hasta 10 trabajadores. Sin CTS, sin gratificaciones, sin utilidades.',
    baseLegal: 'Ley 28015, Ley de Formalización y Promoción de la Micro y Pequeña Empresa',
  },
  jornal: {
    label: 'Jornal Diario',
    descripcion: 'Pago por día trabajado. Aplica a trabajadores eventuales y obreros.',
    baseLegal: 'Aplican normas del régimen general; remuneración por jornada diaria',
  },
};
