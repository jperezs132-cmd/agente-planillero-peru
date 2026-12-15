'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Printer, User, Calendar, Calculator, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { apiFetchArray } from '@/lib/api-fetch';

interface TrabajadorInfo {
  id: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  dni: string;
  cargo: string | null;
  remuneracion: number;
  fechaIngreso: string;
  regimenPension: string;
  afp: string | null;
  asignacionFamiliar: boolean;
  hijos: number;
  empresa: { razonSocial: string; ruc: string; regimen: string; direccion?: string | null; representante?: string | null };
}

function nombreCompleto(t: TrabajadorInfo): string {
  return `${t.apellidoPaterno} ${t.apellidoMaterno}, ${t.nombres}`.trim();
}

export function LiquidacionCese() {
  const [trabajadores, setTrabajadores] = useState<TrabajadorInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [trabSeleccionado, setTrabSeleccionado] = useState<string>('');
  const [fechaCese, setFechaCese] = useState(new Date().toISOString().slice(0, 10));
  const [tipoCese, setTipoCese] = useState<'renuncia' | 'despido_justo' | 'despido_arbitrario' | 'vencimiento' | 'mutuo'>('renuncia');

  // Cargar trabajadores
  useMemo(() => {
    apiFetchArray('/api/trabajadores')
      .then(data => {
        setTrabajadores(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const trabajador = trabajadores.find(t => t.id === trabSeleccionado);

  // Cálculo de liquidación conforme a normativa peruana vigente
  // Fuentes: D.S. 001-97-TR (CTS), Ley 27735 (Gratificaciones), D.S. 012-2021-TR (Vacaciones), Art. 34 LPCL (Indemnización)
  const calculo = useMemo(() => {
    if (!trabajador) return null;
    // Parsear fechas de forma segura (manejar tanto ISO como date strings)
    const fiStr = typeof trabajador.fechaIngreso === 'string' ? trabajador.fechaIngreso.split('T')[0] : new Date(trabajador.fechaIngreso).toISOString().split('T')[0];
    const fi = new Date(fiStr + 'T00:00:00');
    const fc = new Date(fechaCese + 'T00:00:00');
    if (isNaN(fi.getTime()) || isNaN(fc.getTime()) || fc < fi) return null;

    // === TIEMPO DE SERVICIO ===
    let anosServicio = fc.getFullYear() - fi.getFullYear();
    let mesesServicio = (fc.getFullYear() - fi.getFullYear()) * 12 + (fc.getMonth() - fi.getMonth());
    if (fc.getDate() < fi.getDate()) {
      mesesServicio--;
      if (mesesServicio < 0) { anosServicio--; mesesServicio += 12; }
    }
    anosServicio = Math.floor(mesesServicio / 12);

    // === REMUNERACIÓN COMPUTABLE (RC) ===
    // RC = sueldo básico + asignación familiar (NO incluye gratif, CTS, ni horas extras que no sean regulares)
    const sueldo = trabajador.remuneracion;
    const asigFam = trabajador.asignacionFamiliar ? 123 : 0; // 10% RMV vigente
    const remuneracionComputable = sueldo + asigFam;

    // ============================================================
    // 1. REMUNERACIÓN DE DÍAS TRABAJADOS DEL MES DE CESE
    // Fórmula: (Sueldo / 30) × días trabajados
    // NOTA: Los días se cuentan desde el 1 hasta el día del cese
    // ============================================================
    const diasMesCese = fc.getDate();
    const remuneracionDiaria = sueldo / 30;
    const remuneracionDiasMes = Math.round(remuneracionDiaria * diasMesCese * 100) / 100;

    // ============================================================
    // 2. CTS TRUNCA
    // Base legal: D.S. 001-97-TR (TUO Ley de CTS), Art. 5 y 7
    // Fórmula oficial:
    //   CTS = (RC ÷ 12 × meses completos) + (RC ÷ 360 × días adicionales)
    // Donde RC = sueldo + asig. familiar + 1/6 de gratificación
    // NOTA: El 1/6 de gratificación se incluye en la base de CTS
    // ============================================================

    // Calcular último depósito de CTS (15 mayo o 15 noviembre)
    // Regla: si el cese es ANTES del 15 del mes de depósito, el último depósito es el anterior
    const mesCese = fc.getMonth() + 1; // 1-12
    let ultimoDepositoCTS: Date;
    if (mesCese <= 4 || (mesCese === 5 && fc.getDate() < 15)) {
      // Antes del 15 de mayo → último depósito fue 15 de noviembre del año anterior
      ultimoDepositoCTS = new Date(fc.getFullYear() - 1, 10, 15);
    } else if (mesCese <= 10 || (mesCese === 11 && fc.getDate() < 15)) {
      // Entre 15 mayo y 14 noviembre → último depósito fue 15 de mayo
      ultimoDepositoCTS = new Date(fc.getFullYear(), 4, 15);
    } else {
      // Desde 15 noviembre → último depósito fue 15 de noviembre
      ultimoDepositoCTS = new Date(fc.getFullYear(), 10, 15);
    }

    // Calcular meses completos y días adicionales desde último depósito
    const periodoInicioCTS = new Date(ultimoDepositoCTS);
    periodoInicioCTS.setDate(periodoInicioCTS.getDate() + 1); // día siguiente al depósito

    let mesesCTS = (fc.getFullYear() - periodoInicioCTS.getFullYear()) * 12 + (fc.getMonth() - periodoInicioCTS.getMonth());
    let diasCTS = fc.getDate() - periodoInicioCTS.getDate();
    if (diasCTS < 0) {
      mesesCTS--;
      const diasMesAnterior = new Date(fc.getFullYear(), fc.getMonth(), 0).getDate();
      diasCTS += diasMesAnterior;
    }
    if (mesesCTS < 0) mesesCTS = 0;
    const diasDesdeUltimoDeposito = mesesCTS * 30 + Math.max(0, diasCTS);

    // Base CTS = RC + 1/6 de gratificación
    // El 1/6 de gratificación = (sueldo + asig) / 6 (un sexto de la remuneración computable)
    const unSextoGratif = remuneracionComputable / 6;
    const remuneracionComputableCTS = remuneracionComputable + unSextoGratif;

    // CTS trunca = (RC_CTS / 12 × meses completos) + (RC_CTS / 360 × días adicionales)
    const ctsMeses = Math.round((remuneracionComputableCTS / 12) * mesesCTS * 100) / 100;
    const ctsDias = Math.round((remuneracionComputableCTS / 360) * Math.max(0, diasCTS) * 100) / 100;
    const ctsTrunca = Math.round((ctsMeses + ctsDias) * 100) / 100;

    // ============================================================
    // 3. GRATIFICACIÓN TRUNCA + BONIFICACIÓN EXTRAORDINARIA
    // Base legal: Ley 27735, D.S. 005-2002-TR
    // Fórmula oficial:
    //   Gratif trunca = (RC ÷ 6) × meses calendario completos del semestre
    //   Bonificación extraordinaria = Gratif trunca × 9% (EsSalud) o 6.75% (EPS)
    //   Total = Gratif trunca + Bonificación
    // NOTA: Solo cuentan meses CALENDARIO COMPLETOS (del día 1 al último día del mes)
    // Semestres: enero-junio (paga julio) | julio-diciembre (paga diciembre)
    // ============================================================

    // Determinar semestre: si cese en enero-junio → semestre 1, julio-diciembre → semestre 2
    const semestre = mesCese <= 6 ? 1 : 2;

    // Calcular meses calendario completos del semestre actual
    // Un mes es completo si se trabajó del día 1 al último día del mes
    let mesesCompletosSemestre = 0;
    const inicioSemestre = semestre === 1 ? new Date(fc.getFullYear(), 0, 1) : new Date(fc.getFullYear(), 6, 1);
    for (let fecha = new Date(inicioSemestre); fecha <= fc; fecha.setMonth(fecha.getMonth() + 1)) {
      const mesIter = fecha.getMonth();
      const anioIter = fecha.getFullYear();
      // Verificar si ese mes fue completo: ingresó antes o el día 1 del mes Y cese después del último día
      const ultimoDiaMes = new Date(anioIter, mesIter + 1, 0).getDate();
      const ingresoAntesInicio = fi <= new Date(anioIter, mesIter, 1);
      const ceseDespuesFin = fc >= new Date(anioIter, mesIter + 1, 0);
      if (ingresoAntesInicio && ceseDespuesFin) {
        mesesCompletosSemestre++;
      }
    }

    // Gratificación trunca = (RC ÷ 6) × meses completos
    const gratifTruncaBase = Math.round((remuneracionComputable / 6) * mesesCompletosSemestre * 100) / 100;

    // Bonificación extraordinaria 9% (EsSalud) — se calcula SOBRE la gratificación trunca
    const bonifExtraordinaria = Math.round(gratifTruncaBase * 0.09 * 100) / 100;
    const gratifTrunca = Math.round((gratifTruncaBase + bonifExtraordinaria) * 100) / 100;

    // ============================================================
    // 4. VACACIONES TRUNCAS
    // Base legal: D.S. 012-2021-TR (TUO Ley de Vacaciones), Art. 12
    // Fórmula oficial:
    //   Vacaciones truncas = (RC ÷ 12 × meses completos) + (RC ÷ 360 × días adicionales)
    // Donde RC = sueldo + asignación familiar (NO incluye 1/6 de gratif)
    // NOTA: 30 días de vacaciones por cada año completo (360 días)
    // ============================================================

    // Calcular desde el último aniversario (o fecha de ingreso si < 1 año)
    const ultimoAniversario = new Date(fi.getFullYear() + Math.floor((mesesServicio) / 12), fi.getMonth(), fi.getDate());
    if (ultimoAniversario > fc) {
      ultimoAniversario.setFullYear(ultimoAniversario.getFullYear() - 1);
    }

    // Meses completos desde último aniversario
    let mesesVac = (fc.getFullYear() - ultimoAniversario.getFullYear()) * 12 + (fc.getMonth() - ultimoAniversario.getMonth());
    let diasVac = fc.getDate() - ultimoAniversario.getDate();
    if (diasVac < 0) {
      mesesVac--;
      const diasMesAnteriorVac = new Date(fc.getFullYear(), fc.getMonth(), 0).getDate();
      diasVac += diasMesAnteriorVac;
    }
    if (mesesVac < 0) mesesVac = 0;

    // Días de vacaciones que le corresponden = meses × 30/12 + días × 30/360
    const diasVacCorrespondientes = Math.round((mesesVac * 30 / 12 + Math.max(0, diasVac) * 30 / 360) * 100) / 100;

    // Vacaciones truncas = (RC / 12 × meses) + (RC / 360 × días)
    const vacMeses = Math.round((remuneracionComputable / 12) * mesesVac * 100) / 100;
    const vacDias = Math.round((remuneracionComputable / 360) * Math.max(0, diasVac) * 100) / 100;
    const vacTruncas = Math.round((vacMeses + vacDias) * 100) / 100;

    // ============================================================
    // 5. INDEMNIZACIÓN POR DESPIDO ARBITRARIO
    // Base legal: Art. 34 LPCL (D.S. 001-97-TR TUO LPCL)
    // Fórmula: 1.5 × remuneración computable × años de servicio
    // Tope: 12 remuneraciones mensuales
    // NOTA: La remuneración para este cálculo es la COMPUTABLE (sueldo + asig. familiar)
    // ============================================================
    let indemnizacion = 0;
    if (tipoCese === 'despido_arbitrario') {
      indemnizacion = Math.min(1.5 * remuneracionComputable * anosServicio, 12 * remuneracionComputable);
      indemnizacion = Math.round(indemnizacion * 100) / 100;
    }

    // ============================================================
    // NOTA SOBRE AFP EN LIQUIDACIÓN
    // Los beneficios sociales (CTS, gratificación, vacaciones truncas) NO están
    // afectos a descuento de AFP. Solo se retiene AFP sobre la remuneración
    // de los días trabajados del mes de cese.
    // Base legal: Art. 9 Ley 25897 (SPP) — aportes solo sobre remuneraciones
    // ============================================================

    // AFP sobre días trabajados del mes (si el trabajador está en AFP)
    const descuentoAFP = trabajador.regimenPension === 'afp' ? Math.round(remuneracionDiasMes * 0.10 * 100) / 100 : 0;
    const descuentoONP = trabajador.regimenPension === 'onp' ? Math.round(remuneracionDiasMes * 0.13 * 100) / 100 : 0;
    // Quinta categoría sobre días trabajados (si corresponde)
    const quintaCategoria = 0; // Simplificación: se calcula aparte

    // Total liquidación (beneficios sociales + remuneración días)
    const total = Math.round((remuneracionDiasMes + ctsTrunca + gratifTrunca + vacTruncas + indemnizacion) * 100) / 100;

    // Descuentos: AFP/ONP solo sobre remuneración de días trabajados (NO sobre beneficios)
    const totalDescuentos = Math.round((descuentoAFP + descuentoONP + quintaCategoria) * 100) / 100;
    const netoPagar = Math.round((total - totalDescuentos) * 100) / 100;

    return {
      // Tiempo de servicio
      anosServicio, mesesServicio, diasMesCese,
      diasDesdeUltimoDeposito, mesesCTS, diasCTS,
      mesesCompletosSemestre, semestre,
      mesesVac, diasVac, diasVacCorrespondientes,
      // Remuneración
      sueldo, asigFam, remuneracionComputable, unSextoGratif, remuneracionComputableCTS,
      // Conceptos
      remuneracionDiasMes,
      ctsMeses, ctsDias, ctsTrunca,
      gratifTruncaBase, bonifExtraordinaria, gratifTrunca,
      vacMeses, vacDias, vacTruncas,
      indemnizacion,
      // Descuentos (solo sobre remuneración de días, NO sobre beneficios sociales)
      descuentoAFP, descuentoONP, quintaCategoria, totalDescuentos,
      // Total
      total, netoPagar,
    };
  }, [trabajador, fechaCese, tipoCese]);

  function imprimir() {
    if (!trabajador || !calculo) return;
    const win = window.open('', '', 'width=850,height=1100');
    if (!win) return;
    const t = trabajador;
    const c = calculo;
    const nombreTrab = nombreCompleto(t);
    // Convertir monto a letras (simplificado)
    function montoLetras(n: number): string {
      const entero = Math.floor(n);
      const decimal = Math.round((n - entero) * 100);
      function conv(num: number): string {
        if (num === 0) return 'cero';
        const u = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
        const e = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve'];
        const d = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
        const c = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
        if (num < 10) return u[num];
        if (num < 20) return e[num - 10];
        if (num < 100) { const dd = Math.floor(num/10), rr = num%10; return rr === 0 ? d[dd] : `${d[dd]} y ${u[rr]}`; }
        if (num < 1000) { const cc = Math.floor(num/100), rr = num%100; return rr === 0 ? (num===100?'cien':c[cc]) : `${c[cc]} ${conv(rr)}`; }
        if (num < 1000000) { const mm = Math.floor(num/1000), rr = num%1000; const p = mm===1?'mil':conv(mm)+' mil'; return rr === 0 ? p : `${p} ${conv(rr)}`; }
        return num.toString();
      }
      return `${conv(entero)} con ${String(decimal).padStart(2, '0')}/100`;
    }
    const motivoCese = tipoCese === 'renuncia' ? 'RENUNCIA' : tipoCese === 'despido_justo' ? 'DESPIDO JUSTIFICADO' : tipoCese === 'despido_arbitrario' ? 'DESPIDO ARBITRARIO' : tipoCese === 'vencimiento' ? 'VENCIMIENTO DE PLAZO' : 'ACUERDO MUTUO';
    const fiStr = typeof t.fechaIngreso === 'string' ? t.fechaIngreso.split('T')[0] : new Date(t.fechaIngreso).toISOString().split('T')[0];
    const fi = new Date(fiStr + 'T00:00:00');
    const fc = new Date(fechaCese + 'T00:00:00');
    const diasTotales = Math.floor((fc.getTime() - fi.getTime()) / (1000 * 60 * 60 * 24));

    win.document.write(`
      <html><head><title>Liquidacion de Beneficios Sociales - ${nombreTrab}</title>
      <style>
        @page { margin: 1.5cm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', Arial, serif; font-size: 11px; color: #222; padding: 15px; line-height: 1.5; }
        .doc { width: 100%; max-width: 750px; margin: 0 auto; }
        .logo { display: inline-block; background: #222; color: white; padding: 5px 15px; border-radius: 15px; font-size: 11px; font-weight: bold; margin-bottom: 10px; }
        .titulo { text-align: center; font-size: 14px; font-weight: bold; text-decoration: underline; margin: 10px 0 15px; }
        .seccion { font-size: 12px; font-weight: bold; text-decoration: underline; margin: 15px 0 5px; color: #333; }
        table { width: 100%; border-collapse: collapse; margin: 5px 0; }
        td { padding: 3px 6px; font-size: 11px; border: 1px solid #ccc; }
        .label-cell { font-weight: bold; width: 200px; background: #f5f5f5; }
        .value-cell { font-weight: bold; }
        .right { text-align: right; }
        .center { text-align: center; }
        .calc-table td { border: 1px solid #999; }
        .calc-table .factor { width: 50px; text-align: center; }
        .calc-table .multi { width: 20px; text-align: center; }
        .calc-table .base { width: 100px; text-align: right; }
        .calc-table .equals { width: 20px; text-align: center; }
        .calc-table .result { width: 100px; text-align: right; font-weight: bold; }
        .recuadro { display: inline-block; border: 1px solid #333; padding: 2px 8px; font-weight: bold; }
        .total-box { border: 2px solid #333; padding: 5px 10px; text-align: right; font-weight: bold; font-size: 12px; margin: 5px 0; }
        .gran-total { border: 3px double #333; padding: 8px; text-align: right; font-weight: bold; font-size: 14px; margin: 10px 0; background: #f0f0f0; }
        .conformidad { margin: 20px 0; text-align: justify; font-size: 11px; line-height: 1.8; }
        .lugar-fecha { margin: 15px 0; font-size: 11px; }
        .firmas { margin-top: 40px; display: flex; justify-content: space-between; padding: 0 30px; }
        .firma-box { width: 250px; text-align: center; }
        .firma-line { border-top: 1px solid #333; margin-top: 40px; padding-top: 5px; font-size: 10px; font-weight: bold; }
        .sello { text-align: center; margin-top: 15px; font-size: 9px; color: #999; }
        .subseccion { font-weight: bold; font-size: 11px; margin: 8px 0 3px; }
        .pendiente { font-size: 10px; margin: 3px 0; }
      </style></head><body>
      <div class="doc">

        <div class="logo">${t.empresa.razonSocial}</div>

        <div class="titulo">"LIQUIDACION DE BENEFICIOS SOCIALES"</div>

        <!-- I. DATOS GENERALES -->
        <div class="seccion">I. DATOS GENERALES DEL TRABAJADOR</div>
        <table>
          <tr><td class="label-cell">Apellidos y Nombres :</td><td class="value-cell">${nombreTrab}</td></tr>
          <tr><td class="label-cell">DNI :</td><td class="value-cell">${t.dni}</td></tr>
          <tr><td class="label-cell">Cargo :</td><td class="value-cell">${t.cargo || '-'}</td></tr>
          <tr><td class="label-cell">Fecha de ingreso :</td><td class="value-cell">${fi.toLocaleDateString('es-PE')}</td></tr>
          <tr><td class="label-cell">Fecha de cese :</td><td class="value-cell">${fc.toLocaleDateString('es-PE')}</td></tr>
          <tr><td class="label-cell">Motivo de cese :</td><td class="value-cell">${motivoCese}</td></tr>
          <tr><td class="label-cell">Remuneracion mensual :</td><td class="value-cell">S/ ${c.sueldo.toFixed(2)}</td></tr>
          <tr><td class="label-cell">Tiempo de servicio :</td><td class="value-cell">${c.anosServicio} Año, ${c.mesesServicio % 12} Meses, 0 Días</td></tr>
          <tr><td class="label-cell">- En días :</td><td class="value-cell">${diasTotales}</td></tr>
        </table>

        <!-- II. CTS -->
        <div class="seccion">II. COMPENSACION POR TIEMPO DE SERVICIOS (C.T.S.) - [ ${c.mesesCTS * 30 + Math.max(0, c.diasCTS)} días ]</div>
        <div class="subseccion">Remuneracion computable:</div>
        <table>
          <tr><td class="label-cell">Sueldo Basico :</td><td class="right">S/ ${c.sueldo.toFixed(2)}</td></tr>
          <tr><td class="label-cell">Asignacion Familiar :</td><td class="right">${c.asigFam > 0 ? 'S/ ' + c.asigFam.toFixed(2) : '-'}</td></tr>
          <tr><td class="label-cell">Gratificacion Ordinaria (1/6) :</td><td class="right">S/ ${c.unSextoGratif.toFixed(2)}</td></tr>
          <tr><td class="label-cell">Total computable :</td><td class="right"><span class="recuadro">S/ ${c.remuneracionComputableCTS.toFixed(2)}</span></td></tr>
        </table>
        <div class="pendiente">PERIODO PENDIENTE: del ${new Date(c.mesesCTS > 0 ? fi.getFullYear() : fi).toLocaleDateString('es-PE')} al ${fc.toLocaleDateString('es-PE')}</div>
        <table class="calc-table">
          <tr><td>Por los meses</td><td class="factor">${c.mesesCTS}</td><td class="multi">x</td><td class="base">${c.remuneracionComputableCTS.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.ctsMeses.toFixed(2)}</td></tr>
          <tr><td>Por los días</td><td class="factor">${Math.max(0, c.diasCTS)}</td><td class="multi">x</td><td class="base">${c.remuneracionComputableCTS.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.ctsDias.toFixed(2)}</td></tr>
        </table>
        <div class="total-box">Total CTS por pagar: S/ ${c.ctsTrunca.toFixed(2)}</div>

        <!-- III. VACACIONES -->
        <div class="seccion">III. VACACIONES - [ Vencidas 0 años | Truncas ${c.mesesVac} Meses ${Math.max(0, c.diasVac)} días ]</div>
        <div class="subseccion">Remuneracion computable:</div>
        <table>
          <tr><td class="label-cell">Sueldo Basico :</td><td class="right">S/ ${c.sueldo.toFixed(2)}</td></tr>
          <tr><td class="label-cell">Asignacion Familiar :</td><td class="right">${c.asigFam > 0 ? 'S/ ' + c.asigFam.toFixed(2) : '-'}</td></tr>
          <tr><td class="label-cell">Total computable :</td><td class="right"><span class="recuadro">S/ ${c.remuneracionComputable.toFixed(2)}</span></td></tr>
        </table>
        <table class="calc-table">
          <tr><td>Vacaciones vencidas (años)</td><td class="factor">0</td><td class="multi">x</td><td class="base">${c.remuneracionComputable.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ 0.00</td></tr>
          <tr><td>Vacaciones truncas (meses)</td><td class="factor">${c.mesesVac}</td><td class="multi">x</td><td class="base">${c.remuneracionComputable.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.vacMeses.toFixed(2)}</td></tr>
          <tr><td>Vacaciones truncas (días)</td><td class="factor">${Math.max(0, c.diasVac)}</td><td class="multi">x</td><td class="base">${c.remuneracionComputable.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.vacDias.toFixed(2)}</td></tr>
        </table>
        <div class="total-box">Total Vacaciones por pagar: S/ ${c.vacTruncas.toFixed(2)}</div>

        <!-- IV. GRATIFICACIONES -->
        <div class="seccion">IV. GRATIFICACIONES - [ ${c.mesesCompletosSemestre} meses completos ]</div>
        <div class="subseccion">Remuneracion computable:</div>
        <table>
          <tr><td class="label-cell">Sueldo Basico :</td><td class="right">S/ ${c.sueldo.toFixed(2)}</td></tr>
          <tr><td class="label-cell">Asignacion Familiar :</td><td class="right">${c.asigFam > 0 ? 'S/ ' + c.asigFam.toFixed(2) : '-'}</td></tr>
          <tr><td class="label-cell">Total computable :</td><td class="right"><span class="recuadro">S/ ${c.remuneracionComputable.toFixed(2)}</span></td></tr>
        </table>
        <table class="calc-table">
          <tr><td>Gratificaciones truncas (meses)</td><td class="factor">${c.mesesCompletosSemestre}</td><td class="multi">x</td><td class="base">${(c.remuneracionComputable / 6).toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.gratifTruncaBase.toFixed(2)}</td></tr>
        </table>
        <table>
          <tr><td>Bonificacion Proporcional Por: Esalud</td><td class="right">9.00%</td><td class="equals">=</td><td class="result">S/ ${c.bonifExtraordinaria.toFixed(2)}</td></tr>
        </table>
        <div class="total-box">Total Gratificaciones por pagar: S/ ${c.gratifTrunca.toFixed(2)}</div>

        ${c.indemnizacion > 0 ? `
        <!-- V. INDEMNIZACION -->
        <div class="seccion">V. INDEMNIZACION POR DESPIDO ARBITRARIO</div>
        <table class="calc-table">
          <tr><td>Art. 34 LPCL (1.5 x RC x años)</td><td class="factor">1.5 x ${c.anosServicio}</td><td class="multi">x</td><td class="base">${c.remuneracionComputable.toFixed(2)}</td><td class="equals">=</td><td class="result">S/ ${c.indemnizacion.toFixed(2)}</td></tr>
        </table>
        <div class="total-box">Total Indemnizacion: S/ ${c.indemnizacion.toFixed(2)}</div>
        ` : ''}

        <!-- DESCUENTOS -->
        <div class="seccion">${c.indemnizacion > 0 ? 'VI' : 'V'}. DESCUENTOS</div>
        <table>
          <tr><td class="label-cell">Remuneracion dias trabajados :</td><td class="right">S/ ${c.remuneracionDiasMes.toFixed(2)}</td></tr>
        </table>

        ${t.regimenPension === 'afp' ? `
        <div class="subseccion">FONDO DE PENSIONES - ${t.afp || 'AFP'}</div>
        <table class="calc-table">
          <tr><td>Fondo</td><td class="factor">10.00%</td><td class="multi">=</td><td class="result">S/ ${c.descuentoAFP.toFixed(2)}</td></tr>
          <tr><td>Seguro (Prima)</td><td class="factor">1.37%</td><td class="multi">=</td><td class="result">S/ ${(c.descuentoAFP * 0.137).toFixed(2)}</td></tr>
          <tr><td>Comision</td><td class="factor">${t.afp === 'Integra' ? '1.55%' : t.afp === 'Habitat' ? '1.47%' : t.afp === 'Prima' ? '1.60%' : '1.69%'}</td><td class="multi">=</td><td class="result">S/ ${(c.descuentoAFP * (t.afp === 'Integra' ? 0.155 : t.afp === 'Habitat' ? 0.147 : t.afp === 'Prima' ? 0.160 : 0.169)).toFixed(2)}</td></tr>
          <tr><td>ONP</td><td class="factor">0.00%</td><td class="multi">=</td><td class="result">S/ 0.00</td></tr>
          <tr><td colspan="3" class="label-cell">Subtotal :</td><td class="result"><span class="recuadro">S/ ${(c.descuentoAFP + c.descuentoAFP * 0.137 + c.descuentoAFP * (t.afp === 'Integra' ? 0.155 : t.afp === 'Habitat' ? 0.147 : t.afp === 'Prima' ? 0.160 : 0.169)).toFixed(2)}</span></td></tr>
        </table>
        ` : t.regimenPension === 'onp' ? `
        <div class="subseccion">SISTEMA NACIONAL DE PENSIONES (ONP)</div>
        <table class="calc-table">
          <tr><td>ONP</td><td class="factor">13.00%</td><td class="multi">=</td><td class="result">S/ ${c.descuentoONP.toFixed(2)}</td></tr>
          <tr><td colspan="3" class="label-cell">Subtotal :</td><td class="result"><span class="recuadro">S/ ${c.descuentoONP.toFixed(2)}</span></td></tr>
        </table>
        ` : ''}

        <table>
          <tr><td class="label-cell">RETENCION QUINTA CATEGORIA :</td><td class="right"><span class="recuadro">S/ ${c.quintaCategoria.toFixed(2)}</span></td></tr>
        </table>
        <div class="total-box">Total descuentos: S/ ${c.totalDescuentos.toFixed(2)}</div>

        <!-- TOTAL -->
        <div class="gran-total">
          Total Liquidacion por beneficios sociales: S/ ${c.netoPagar.toFixed(2)}
        </div>

        <!-- CONFORMIDAD -->
        <div class="conformidad">
          Recibi de ${t.empresa.razonSocial} la suma de <strong>${montoLetras(c.netoPagar)} Soles</strong>,
          por concepto de la liquidacion por beneficios sociales a la fecha de mi cese,
          encontrandose conforme por lo que firmo la presente liquidacion en señal de conformidad.
        </div>

        <div class="lugar-fecha">
          ${t.empresa.direccion ? t.empresa.direccion.split(',').pop()?.trim() || 'Lima' : 'Lima'},
          ${fc.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>

        <!-- FIRMAS -->
        <div class="firmas">
          <div class="firma-box">
            <div class="firma-line">FIRMA DEL EMPLEADOR</div>
            <div style="font-size:9px;color:#666;margin-top:3px">${t.empresa.representante || ''}<br>${t.empresa.razonSocial}<br>RUC: ${t.empresa.ruc}</div>
          </div>
          <div class="firma-box">
            <div class="firma-line">${nombreTrab}</div>
            <div style="font-size:9px;color:#666;margin-top:3px">DNI: ${t.dni}<br>TRABAJADOR</div>
          </div>
        </div>

        <div class="sello">
          Documento generado por Agente Planillero Peru · ${new Date().toLocaleDateString('es-PE')}<br>
          Conforme al D.S. 001-97-TR (TUO CTS), Ley 27735, D.S. 012-2021-TR, Art. 34 LPCL<br>
          Pago dentro de las 48 horas siguientes al cese (Art. 40 TUO CTS)
        </div>

      </div>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6" /> Liquidación por Cese
        </h2>
        <p className="text-sm text-muted-foreground">Cálculo automático de beneficios sociales al finalizar la relación laboral</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="h-4 w-4" /> Datos del Cese
          </CardTitle>
          <CardDescription>Selecciona el trabajador y la fecha de cese para calcular la liquidación</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Trabajador *</Label>
              {loading ? (
                <div className="text-sm text-muted-foreground">Cargando trabajadores...</div>
              ) : (
                <Select value={trabSeleccionado} onValueChange={setTrabSeleccionado}>
                  <SelectTrigger><SelectValue placeholder="Selecciona trabajador" /></SelectTrigger>
                  <SelectContent>
                    {trabajadores.map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        {nombreCompleto(t)} — {t.empresa.razonSocial}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label>Fecha de Cese *</Label>
              <Input type="date" value={fechaCese} onChange={e => setFechaCese(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tipo de Cese</Label>
            <Select value={tipoCese} onValueChange={(v) => setTipoCese(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="renuncia">Renuncia voluntaria</SelectItem>
                <SelectItem value="despido_justo">Despido por causa justa</SelectItem>
                <SelectItem value="despido_arbitrario">Despido arbitrario (genera indemnización)</SelectItem>
                <SelectItem value="vencimiento">Vencimiento de plazo determinado</SelectItem>
                <SelectItem value="mutuo">Acuerdo mutuo</SelectItem>
              </SelectContent>
            </Select>
            {tipoCese === 'despido_arbitrario' && (
              <Alert className="border-amber-200 bg-amber-50">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <AlertDescription className="text-xs text-amber-700">
                  El despido arbitrario genera indemnización de <strong>1.5 remuneraciones por año</strong> (Art. 34 LPCL), tope 12 remuneraciones.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {trabajador && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
              <div className="text-sm font-semibold text-blue-900 mb-1 flex items-center gap-2">
                <User className="h-4 w-4" /> {nombreCompleto(trabajador)}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div><span className="text-blue-700">DNI:</span> <span className="font-medium">{trabajador.dni}</span></div>
                <div><span className="text-blue-700">Cargo:</span> <span className="font-medium">{trabajador.cargo || '-'}</span></div>
                <div><span className="text-blue-700">Ingreso:</span> <span className="font-medium">{new Date(trabajador.fechaIngreso).toLocaleDateString('es-PE')}</span></div>
                <div><span className="text-blue-700">Sueldo:</span> <span className="font-medium">S/ {trabajador.remuneracion.toFixed(2)}</span></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {calculo && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Tiempo de Servicio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <div className="text-2xl font-bold text-slate-800">{calculo.anosServicio}</div>
                  <div className="text-xs text-slate-600 uppercase">Años</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <div className="text-2xl font-bold text-slate-800">{calculo.mesesServicio % 12}</div>
                  <div className="text-xs text-slate-600 uppercase">Meses</div>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 text-center">
                  <div className="text-2xl font-bold text-emerald-700">{calculo.mesesCTS}</div>
                  <div className="text-xs text-emerald-700 uppercase">Meses CTS</div>
                </div>
                <div className="rounded-lg bg-amber-50 p-3 text-center">
                  <div className="text-2xl font-bold text-amber-700">{calculo.mesesCompletosSemestre}</div>
                  <div className="text-xs text-amber-700 uppercase">Meses gratif</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white rounded-t-lg">
              <CardTitle className="text-base text-white">Detalle de Liquidación</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-emerald-50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Cálculo</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Remuneración días trabajados */}
                  <TableRow>
                    <TableCell className="text-xs font-medium">Remuneración días trabajados del mes</TableCell>
                    <TableCell className="text-xs font-mono">{calculo.diasMesCese} días × S/ {(calculo.sueldo / 30).toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.remuneracionDiasMes.toFixed(2)}</TableCell>
                  </TableRow>

                  {/* CTS Trunca - con detalle de fórmula */}
                  <TableRow className="bg-emerald-50/30">
                    <TableCell className="text-xs font-medium text-emerald-800">
                      CTS trunca
                      <div className="text-[9px] text-emerald-600 mt-0.5">D.S. 001-97-TR · RC = S/ {calculo.remuneracionComputable.toFixed(2)} + 1/6 (S/ {calculo.unSextoGratif.toFixed(2)})</div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-emerald-700">
                      ({calculo.remuneracionComputableCTS.toFixed(2)} ÷ 12 × {calculo.mesesCTS} meses) + (÷ 360 × {calculo.diasCTS} días)
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono font-bold text-emerald-700">S/ {calculo.ctsTrunca.toFixed(2)}</TableCell>
                  </TableRow>

                  {/* Gratificación Trunca + Bonificación */}
                  <TableRow className="bg-amber-50/30">
                    <TableCell className="text-xs font-medium text-amber-800">
                      Gratificación trunca
                      <div className="text-[9px] text-amber-600 mt-0.5">Ley 27735 · Semestre {calculo.semestre} · {calculo.mesesCompletosSemestre} meses completos</div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-amber-700">
                      Base: S/ {(calculo.remuneracionComputable / 6).toFixed(2)} × {calculo.mesesCompletosSemestre}
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.gratifTruncaBase.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow className="bg-amber-50/20">
                    <TableCell className="text-xs pl-6 text-amber-700">+ Bonificación extraordinaria 9%</TableCell>
                    <TableCell className="text-xs font-mono text-amber-600">S/ {calculo.gratifTruncaBase.toFixed(2)} × 9%</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.bonifExtraordinaria.toFixed(2)}</TableCell>
                  </TableRow>

                  {/* Vacaciones Truncas */}
                  <TableRow className="bg-purple-50/30">
                    <TableCell className="text-xs font-medium text-purple-800">
                      Vacaciones truncas
                      <div className="text-[9px] text-purple-600 mt-0.5">D.S. 012-2021-TR · {calculo.mesesVac} meses + {calculo.diasVac} días = {calculo.diasVacCorrespondientes} días vac.</div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-purple-700">
                      (S/ {calculo.remuneracionComputable.toFixed(2)} ÷ 12 × {calculo.mesesVac}) + (÷ 360 × {calculo.diasVac})
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono font-bold text-purple-700">S/ {calculo.vacTruncas.toFixed(2)}</TableCell>
                  </TableRow>

                  {/* Indemnización */}
                  {calculo.indemnizacion > 0 && (
                    <TableRow className="bg-red-50">
                      <TableCell className="text-xs font-medium text-red-900">
                        Indemnización despido arbitrario
                        <div className="text-[9px] text-red-600 mt-0.5">Art. 34 LPCL · RC = S/ {calculo.remuneracionComputable.toFixed(2)}</div>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-red-800">1.5 × S/ {calculo.remuneracionComputable.toFixed(2)} × {calculo.anosServicio} años</TableCell>
                      <TableCell className="text-xs text-right font-mono font-bold text-red-900">S/ {calculo.indemnizacion.toFixed(2)}</TableCell>
                    </TableRow>
                  )}

                  {/* Total Bruto */}
                  <TableRow className="bg-emerald-100 border-t-2 border-emerald-400">
                    <TableCell className="text-sm font-bold text-emerald-900" colSpan={2}>TOTAL BRUTO (beneficios sociales + remuneración)</TableCell>
                    <TableCell className="text-sm text-right font-bold text-emerald-900 font-mono">S/ {calculo.total.toFixed(2)}</TableCell>
                  </TableRow>

                  {/* Descuentos - AFP/ONP solo sobre remuneración de días */}
                  <TableRow>
                    <TableCell className="text-xs text-muted-foreground" colSpan={2}>
                      (-) {trabajador?.regimenPension === 'afp' ? `AFP 10% (solo sobre días trabajados)` : trabajador?.regimenPension === 'onp' ? `ONP 13% (solo sobre días trabajados)` : 'Sin descuento pensionario'}
                      <div className="text-[9px]">Los beneficios sociales (CTS, gratif, vac.) NO están afectos a AFP/ONP</div>
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {(calculo.descuentoAFP + calculo.descuentoONP).toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow className="bg-gradient-to-r from-emerald-600 to-teal-600">
                    <TableCell className="text-base font-bold text-white" colSpan={2}>NETO A PAGAR AL TRABAJADOR</TableCell>
                    <TableCell className="text-lg text-right font-bold text-white font-mono">S/ {calculo.netoPagar.toFixed(2)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={imprimir} className="flex-1">
              <Printer className="mr-2 h-4 w-4" /> Imprimir / Guardar PDF
            </Button>
          </div>

          <Alert className="border-blue-200 bg-blue-50">
            <AlertTriangle className="h-4 w-4 text-blue-700" />
            <AlertTitle className="text-sm text-blue-900">Recordatorio legal</AlertTitle>
            <AlertDescription className="text-xs text-blue-700">
              El pago de la liquidación debe efectuarse dentro de las <strong>48 horas siguientes al cese</strong> (Art. 40 TUO CTS).
              El incumplimiento genera multa. La liquidación incluye: días trabajados del mes, CTS trunca, gratificación trunca,
              vacaciones truncas, y según el tipo de cese, indemnización por despido arbitrario.
            </AlertDescription>
          </Alert>
        </>
      )}
    </div>
  );
}
