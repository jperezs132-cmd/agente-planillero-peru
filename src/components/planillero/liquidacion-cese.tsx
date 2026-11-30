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
  empresa: { razonSocial: string; ruc: string; regimen: string };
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
    fetch('/api/trabajadores')
      .then(r => r.json())
      .then(data => {
        setTrabajadores(data);
        setLoading(false);
      });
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
    const win = window.open('', '', 'width=900,height=1000');
    if (!win) return;
    const t = trabajador;
    const c = calculo;
    win.document.write(`
      <html><head><title>Liquidación por Cese - ${nombreCompleto(t)}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px;color:#222}
        h1{text-align:center;font-size:18px;margin:0 0 5px;color:#0a7d28}
        h2{text-align:center;font-size:14px;font-weight:normal;margin:0 0 20px;color:#666}
        .empresa{text-align:center;margin-bottom:20px}
        .empresa h3{font-size:16px;margin:0 0 2px}
        .empresa p{font-size:11px;color:#666;margin:0}
        .datos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px}
        .datos div{border:1px solid #ddd;padding:8px;border-radius:4px}
        .datos label{display:block;font-size:10px;color:#666;text-transform:uppercase}
        .datos strong{font-size:13px}
        table{width:100%;border-collapse:collapse;margin:10px 0}
        th,td{padding:8px;text-align:left;border-bottom:1px solid #eee;font-size:12px}
        th{background:#f5f5f5;font-weight:bold}
        .right{text-align:right}
        .total{font-weight:bold;background:#e8f5e9;font-size:14px}
        .neto{font-weight:bold;font-size:16px;background:#0a7d28;color:white;padding:10px}
        .firma{margin-top:60px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
        .firma div{text-align:center;font-size:11px}
        .linea{border-top:1px solid #333;margin:30px 0 5px}
        .tipo-cese{background:#fef3c7;padding:5px;border-left:3px solid #f59e0b;font-size:11px;margin:10px 0}
        .sello{text-align:center;margin-top:20px;color:#999;font-size:10px}
      </style></head><body>
      <h1>LIQUIDACIÓN DE BENEFICIOS SOCIALES</h1>
      <h2>Por Cese de Trabajador</h2>
      <div class="empresa">
        <h3>${t.empresa.razonSocial}</h3>
        <p>RUC: ${t.empresa.ruc} · Régimen: ${t.empresa.regimen}</p>
      </div>
      <div class="datos">
        <div><label>Trabajador</label><strong>${nombreCompleto(t)}</strong></div>
        <div><label>DNI</label><strong>${t.dni}</strong></div>
        <div><label>Cargo</label><strong>${t.cargo || '-'}</strong></div>
        <div><label>Fecha de Ingreso</label><strong>${new Date(t.fechaIngreso).toLocaleDateString('es-PE')}</strong></div>
        <div><label>Fecha de Cese</label><strong>${new Date(fechaCese).toLocaleDateString('es-PE')}</strong></div>
        <div><label>Tiempo de Servicio</label><strong>${c.anosServicio} año(s), ${c.mesesServicio % 12} mes(es)</strong></div>
        <div><label>Remuneración Mensual</label><strong>S/ ${c.sueldo.toFixed(2)}</strong></div>
        <div><label>Asignación Familiar</label><strong>S/ ${c.asigFam.toFixed(2)}</strong></div>
      </div>
      <div class="tipo-cese">
        <strong>Tipo de Cese:</strong> ${
          tipoCese === 'renuncia' ? 'Renuncia voluntaria' :
          tipoCese === 'despido_justo' ? 'Despido por causa justa' :
          tipoCese === 'despido_arbitrario' ? 'Despido arbitrario (genera indemnización)' :
          tipoCese === 'vencimiento' ? 'Vencimiento de plazo determinado' : 'Acuerdo mutuo'
        }
      </div>
      <table>
        <tr><th>Concepto</th><th>Cálculo</th><th class="right">Monto (S/)</th></tr>
        <tr><td>Remuneración días trabajados del mes</td><td>${c.diasMesCese} días × S/ ${c.remuneracionDiaria.toFixed(2)}</td><td class="right">${c.remuneracionDiasMes.toFixed(2)}</td></tr>
        <tr><td>CTS trunca</td><td>${c.diasDesdeUltimoDeposito} días desde último depósito</td><td class="right">${c.ctsTrunca.toFixed(2)}</td></tr>
        <tr><td>Gratificación trunca</td><td>${c.mesesSemestreActual} meses × S/ ${(c.sueldo / 6).toFixed(2)}</td><td class="right">${c.gratifTrunca.toFixed(2)}</td></tr>
        <tr><td>Vacaciones truncas</td><td>${c.diasVacTruncas.toFixed(2)} días</td><td class="right">${c.vacTruncas.toFixed(2)}</td></tr>
        ${c.indemnizacion > 0 ? `<tr style="background:#fef3c7"><td>Indemnización despido arbitrario (Art. 34 LPCL)</td><td>1.5 × ${c.sueldo.toFixed(2)} × ${c.anosServicio} años</td><td class="right">${c.indemnizacion.toFixed(2)}</td></tr>` : ''}
        <tr class="total"><td colspan="2">TOTAL BRUTO</td><td class="right">${c.total.toFixed(2)}</td></tr>
        <tr><td colspan="2">(-) Adelantos / otros descuentos</td><td class="right">${c.adelantos.toFixed(2)}</td></tr>
        <tr class="neto"><td colspan="2">NETO A PAGAR</td><td class="right">S/ ${c.netoPagar.toFixed(2)}</td></tr>
      </table>
      <p style="font-size:11px;color:#666;margin:15px 0">
        La liquidación se realiza conforme a las normas laborales peruanas vigentes (D.S. 001-97-TR TUO LPCL, D.L. 728, Ley 27735, D.S. 001-97-TR TUO CTS).
        El pago debe efectuarse dentro de las 48 horas siguientes al cese (Art. 40 TUO CTS).
      </p>
      <div class="firma">
        <div><div class="linea"></div>EMPLEADOR<br>${t.empresa.razonSocial}</div>
        <div><div class="linea"></div>TRABAJADOR<br>${nombreCompleto(t)}<br>DNI: ${t.dni}</div>
      </div>
      <div class="sello">Documento generado por Agente Planillero Perú · ${new Date().toLocaleDateString('es-PE')}</div>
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
                      (-) {trabajador.regimenPension === 'afp' ? `AFP 10% (solo sobre días trabajados)` : trabajador.regimenPension === 'onp' ? `ONP 13% (solo sobre días trabajados)` : 'Sin descuento pensionario'}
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
