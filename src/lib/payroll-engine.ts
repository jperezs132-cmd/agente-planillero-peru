// Motor de cálculo de planilla peruano
// Soporta 6 regímenes: general728, agrario, construccion, cas, microempresa, jornal
// Tasas vigentes 2026 (UIT 5,500 - D.S. 301-2025-EF, RMV 1,230 desde 1 oct 2026)
// AFP prima 1.37% (reducida por Ley 32123), comisiones SBS nov 2026

// Tasas: fuente única en ./tasas
import { TASAS_2026, ANIO_VIGENCIA, AGRARIO, CAS, MYPE, BONIFICACION_EXTRAORDINARIA } from './tasas';
import { betaAgraria, porcentajeCas, validarPisoSalarial } from './reglas-regimen';
export { TASAS_2026 };

// Alias para compatibilidad con código existente
export const TASAS_2025 = TASAS_2026;

export type Regimen = 'general728' | 'agrario' | 'construccion' | 'cas' | 'microempresa' | 'pequenaEmpresa' | 'jornal';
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
  betaAgraria: number;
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
  const piso = validarPisoSalarial(regimen, remuneracionMensual);
  if (!piso.ok) detalles.push(`⚠ ${piso.mensaje}`);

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
    // 15 días de remuneración al cierre de faena (NORMA POR VERIFICAR: la Ley 31047 no es la ley agraria)
    const bono = remuneracionDiaria * 15;
    bonificaciones += bono;
    detalles.push(`Bono por cierre de faena (norma por verificar): 15 días × S/ ${remuneracionDiaria.toFixed(2)} = S/ ${bono.toFixed(2)}`);
  }

  // BETA agraria: 30% de la RMV, NO remunerativa (no entra a AFP/ONP ni EsSalud)
  let beta = 0;
  if (regimen === 'agrario') {
    beta = betaAgraria(diasLaborados);
    detalles.push(`BETA (30% RMV, no remunerativa): S/ ${beta.toFixed(2)}`);
  }

  // 5. Total ingresos
  const totalIngresos = Math.round((remuneracionBasica + asignacionFamiliar + horasExtrasMonto + bonificaciones + beta) * 100) / 100;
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
  essalud = Math.round(baseImponible * tasaEssalud * 100) / 100;
  detalles.push(`Essalud (${(tasaEssalud * 100).toFixed(0)}%): Base remunerativa S/ ${baseImponible.toFixed(2)} × ${(tasaEssalud * 100).toFixed(0)}% = S/ ${essalud.toFixed(2)}${regimen === 'agrario' ? ' (Ley 31969: 6% hasta dic 2028)' : ''}`);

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
    betaAgraria: beta,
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
  gratificaciones: { monto: number; meses: string; bonificacionExtraordinaria?: number } | null;
  vacaciones: number;
  utilidades: number;
  liquidacion: number;
  detalles: string[];
}

export function calcularBeneficiosSociales(
  regimen: Regimen,
  remuneracionMensual: number,
  mesesTrabajados: number, // meses completos trabajados en el semestre (CTS) o año (gratificación)
  diasVacacionesParam?: number, // por defecto según régimen: 30 (15 en micro y pequeña empresa)
  diasCese = 0, // días desde último devengamiento
  utilidadesAnuales = 0,
  anio: number = ANIO_VIGENCIA, // año fiscal (la escala CAS depende del año)
  tieneAsignacionFamiliar = false
): BeneficiosResult {
  const detalles: string[] = [];
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const remuneracionDiaria = remuneracionMensual / 30;
  const regimenesConAsignacion: Regimen[] = ['general728', 'agrario', 'construccion', 'jornal'];
  const asignacionFamiliarMensual =
    tieneAsignacionFamiliar && regimenesConAsignacion.includes(regimen) ? TASAS_2025.ASIGNACION_FAMILIAR_MENSUAL : 0;
  // Base computable: remuneración + asignación familiar (solo si el trabajador la percibe)
  const baseComputable = remuneracionMensual + asignacionFamiliarMensual;
  const esMype = regimen === 'microempresa' || regimen === 'pequenaEmpresa';
  const diasVacaciones = diasVacacionesParam ?? (esMype ? MYPE.VACACIONES_DIAS : 30);

  let cts = 0;
  let gratificaciones: { monto: number; meses: string; bonificacionExtraordinaria?: number } | null = null;
  let vacaciones = 0;
  let utilidades = 0;
  let liquidacion = 0;

  // ---------------- CTS ----------------
  if (regimen === 'general728' || regimen === 'construccion' || regimen === 'jornal' || regimen === 'pequenaEmpresa') {
    // CTS = (remuneración computable + 1/6 de la gratificación) / 12 por mes
    const baseAportable = baseComputable + baseComputable / 6;
    const factor = regimen === 'pequenaEmpresa' ? MYPE.CTS_FACTOR : 1;
    cts = r2((baseAportable / 12) * mesesTrabajados * factor);
    detalles.push(`CTS${factor < 1 ? ' (pequeña empresa: 50%)' : ''}: Base S/ ${baseAportable.toFixed(2)} ÷ 12 × ${mesesTrabajados} meses${factor < 1 ? ' × 50%' : ''} = S/ ${cts.toFixed(2)}`);
  } else if (regimen === 'agrario') {
    // Ley 31110: 9.72% de la remuneración básica (si no se prorratea en la remuneración diaria)
    cts = r2(remuneracionMensual * AGRARIO.CTS * mesesTrabajados);
    detalles.push(`CTS agraria (9.72% de la RB): S/ ${remuneracionMensual.toFixed(2)} × 9.72% × ${mesesTrabajados} meses = S/ ${cts.toFixed(2)}`);
  } else if (regimen === 'cas') {
    // Ley 32563 / D.S. 142-2026-EF: base progresiva por año de servicios; se paga solo al cese
    const pct = porcentajeCas(anio);
    cts = r2(remuneracionMensual * pct * (mesesTrabajados / 12));
    detalles.push(`CTS CAS ${anio} (${(pct * 100).toFixed(0)}% de la remuneración por año de servicios, se paga al cese): S/ ${cts.toFixed(2)}`);
  } else {
    detalles.push('CTS: No aplica para microempresa');
  }

  // ---------------- Gratificaciones (julio y diciembre) ----------------
  if (regimen === 'general728' || regimen === 'construccion' || regimen === 'jornal' || regimen === 'pequenaEmpresa') {
    const factor = regimen === 'pequenaEmpresa' ? MYPE.GRATIFICACION_FACTOR : 1;
    const grat = r2(baseComputable * factor * (mesesTrabajados / 6));
    // Bonificación extraordinaria = aporte a EsSalud (9%) calculado sobre la gratificación
    const bonif = r2(grat * BONIFICACION_EXTRAORDINARIA);
    gratificaciones = {
      monto: r2(grat + bonif),
      meses: mesesTrabajados >= 6 ? '6 (completa)' : `${mesesTrabajados} (prorrateada)`,
      bonificacionExtraordinaria: bonif,
    };
    detalles.push(`Gratificación${factor < 1 ? ' (pequeña empresa: media remuneración)' : ''}: S/ ${grat.toFixed(2)} + bonificación extraordinaria 9% S/ ${bonif.toFixed(2)} = S/ ${gratificaciones.monto.toFixed(2)}`);
  } else if (regimen === 'agrario') {
    const grat = r2(remuneracionMensual * AGRARIO.GRATIFICACION * mesesTrabajados);
    gratificaciones = { monto: grat, meses: mesesTrabajados >= 6 ? '6 (completa)' : `${mesesTrabajados} (prorrateada)` };
    detalles.push(`Gratificación agraria (16.66% de la RB): S/ ${remuneracionMensual.toFixed(2)} × 16.66% × ${mesesTrabajados} meses = S/ ${grat.toFixed(2)}`);
  } else if (regimen === 'cas') {
    // Ley 32563 / D.S. 142-2026-EF. No remunerativa. En 2026 el mínimo es S/ 300.
    const pct = porcentajeCas(anio);
    let base = remuneracionMensual * pct;
    if (anio === 2026) base = Math.max(base, CAS.GRATIFICACION_MINIMO_2026);
    const grat = r2(base * (mesesTrabajados / 6));
    gratificaciones = { monto: grat, meses: mesesTrabajados >= 6 ? '6 (completa)' : `${mesesTrabajados} (proporcional)` };
    detalles.push(`Gratificación CAS ${anio} (${(pct * 100).toFixed(0)}% de la remuneración${anio === 2026 ? ', mínimo S/ 300' : ''}): S/ ${grat.toFixed(2)}`);
  } else {
    detalles.push('Gratificaciones: No aplica para microempresa');
  }

  // ---------------- Vacaciones ----------------
  vacaciones = r2(remuneracionDiaria * diasVacaciones);
  detalles.push(`Vacaciones: ${diasVacaciones} días × S/ ${remuneracionDiaria.toFixed(2)} = S/ ${vacaciones.toFixed(2)}`);

  // Utilidades (valores por verificar para micro/pequeña empresa)
  const tasasUtilidades: Record<Regimen, number> = {
    general728: 0.10,
    agrario: 0.075, // Ley 31110: 7.5% en 2024-2026, 10% desde 2027
    construccion: 0.20,
    cas: 0,
    microempresa: 0,
    pequenaEmpresa: 0,
    jornal: 0.10,
  };
  const tasaUtil = tasasUtilidades[regimen];
  if (tasaUtil > 0 && utilidadesAnuales > 0) {
    utilidades = r2(utilidadesAnuales * tasaUtil);
    detalles.push(`Utilidades (${(tasaUtil * 100).toFixed(1)}% Renta Anual): S/ ${utilidadesAnuales.toFixed(2)} × ${(tasaUtil * 100).toFixed(1)}% = S/ ${utilidades.toFixed(2)}`);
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
    label: 'Régimen Agrario (Ley 31110)',
    descripcion: 'Trabajadores del agro. Remuneración diaria con gratificación y CTS prorrateadas, BETA 30% RMV (no remunerativa), EsSalud 6% hasta 2028.',
    baseLegal: 'Ley 31110, Reglamento D.S. 005-2021-MIDAGRI, Ley 31969',
  },
  construccion: {
    label: 'Construcción Civil',
    descripcion: 'Trabajadores de obra. BUC, bonificaciones por horas extras elevadas, movilidad.',
    baseLegal: 'Decreto Supremo 011-2019-TR, Convenios de Construcción Civil',
  },
  cas: {
    label: 'CAS (Sector Público)',
    descripcion: 'Contratación Administrativa de Servicios. Gratificaciones y CTS progresivas desde 2026 (10% en 2026 hasta 100% en 2030). Sin utilidades.',
    baseLegal: 'D.Leg. 1057, Ley 32563, Ley 32732, D.S. 142-2026-EF',
  },
  microempresa: {
    label: 'Microempresa (Ley 28015)',
    descripcion: 'Ventas hasta 150 UIT e inscrita en REMYPE. Sin CTS ni gratificaciones; 15 días de vacaciones.',
    baseLegal: 'TUO Ley MYPE (D.S. 013-2013-PRODUCE), D.Leg. 1086',
  },
  pequenaEmpresa: {
    label: 'Pequeña Empresa (REMYPE)',
    descripcion: 'Ventas de 150 a 1,700 UIT e inscrita en REMYPE. Media gratificación, CTS del 50% y 15 días de vacaciones.',
    baseLegal: 'TUO Ley MYPE (D.S. 013-2013-PRODUCE), D.Leg. 1086',
  },
  jornal: {
    label: 'Jornal Diario',
    descripcion: 'Pago por día trabajado. Aplica a trabajadores eventuales y obreros.',
    baseLegal: 'Aplican normas del régimen general; remuneración por jornada diaria',
  },
};
