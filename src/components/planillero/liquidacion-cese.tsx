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
  nombreCompleto: string;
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

  // Cálculo de liquidación
  const calculo = useMemo(() => {
    if (!trabajador) return null;
    const fi = new Date(trabajador.fechaIngreso);
    const fc = new Date(fechaCese);
    if (fc < fi) return null;

    // Calcular tiempo de servicio
    const anosServicio = fc.getFullYear() - fi.getFullYear();
    const mesesServicio = (fc.getFullYear() - fi.getFullYear()) * 12 + (fc.getMonth() - fi.getMonth());
    const diasMesCese = fc.getDate();
    const diasDelMes = new Date(fc.getFullYear(), fc.getMonth() + 1, 0).getDate();

    // Días para CTS (acumulados desde el último depósito semestral: mayo o noviembre)
    const mesCese = fc.getMonth() + 1;
    const ultimoDepositoCTS = mesCese <= 5 ? new Date(fc.getFullYear(), 4, 15) : new Date(fc.getFullYear(), 10, 15);
    const diasDesdeUltimoDeposito = Math.floor((fc.getTime() - ultimoDepositoCTS.getTime()) / (1000 * 60 * 60 * 24));

    // Remuneración
    const sueldo = trabajador.remuneracion;
    const asigFam = trabajador.asignacionFamiliar ? 123 : 0; // 10% RMV
    const remuneracionTotal = sueldo + asigFam;

    // 1. Días laborados del mes de cese
    const remuneracionDiaria = sueldo / 30;
    const remuneracionDiasMes = Math.round(remuneracionDiaria * diasMesCese * 100) / 100;

    // 2. CTS trunca
    // CTS = (remuneración + asig + 1/6 gratif) / 360 × días desde último depósito
    const gratifAportable = sueldo / 6; // 1/6 de remuneración
    const baseCTS = remuneracionTotal + gratifAportable;
    const ctsTrunca = Math.round((baseCTS / 360) * diasDesdeUltimoDeposito * 100) / 100;

    // 3. Gratificación trunca
    // Gratif semestral: enero-junio (paga julio) o julio-diciembre (paga diciembre)
    const mesesSemestreActual = mesCese <= 6 ? mesCese : mesCese - 6;
    const gratifCompleta = sueldo + (sueldo / 6); // 1 sueldo + 1/6
    const gratifTrunca = Math.round((gratifCompleta / 6) * mesesSemestreActual * 100) / 100;

    // 4. Vacaciones truncas
    // Vacaciones: 30 días por año. Truncas = meses trabajados / 12 × 30 días
    const mesesPeriodoActual = (fc.getMonth() - fi.getMonth() + 12) % 12;
    const diasVacTruncas = Math.round((mesesPeriodoActual / 12) * 30 * 100) / 100;
    const vacTruncas = Math.round(remuneracionDiaria * diasVacTruncas * 100) / 100;

    // 5. Indemnización por despido arbitrario (solo si aplica)
    // Art. 34 LPCL: 1.5 remuneraciones por año, fracción prorrateada, tope 12 remuneraciones
    let indemnizacion = 0;
    if (tipoCese === 'despido_arbitrario') {
      indemnizacion = Math.min(1.5 * sueldo * anosServicio, 12 * sueldo);
      indemnizacion = Math.round(indemnizacion * 100) / 100;
    }

    // Total liquidación
    const total = Math.round((remuneracionDiasMes + ctsTrunca + gratifTrunca + vacTruncas + indemnizacion) * 100) / 100;

    // Descuentos pendientes (adelantos, etc.) — simplificación: 0
    const adelantos = 0;
    const netoPagar = Math.round((total - adelantos) * 100) / 100;

    return {
      anosServicio, mesesServicio, diasMesCese, diasDelMes,
      diasDesdeUltimoDeposito, mesesSemestreActual, mesesPeriodoActual, diasVacTruncas,
      sueldo, asigFam, remuneracionTotal, remuneracionDiaria,
      remuneracionDiasMes, ctsTrunca, gratifTrunca, vacTruncas, indemnizacion,
      total, adelantos, netoPagar,
    };
  }, [trabajador, fechaCese, tipoCese]);

  function imprimir() {
    if (!trabajador || !calculo) return;
    const win = window.open('', '', 'width=900,height=1000');
    if (!win) return;
    const t = trabajador;
    const c = calculo;
    win.document.write(`
      <html><head><title>Liquidación por Cese - ${t.nombreCompleto}</title>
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
        <div><label>Trabajador</label><strong>${t.nombreCompleto}</strong></div>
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
        <div><div class="linea"></div>TRABAJADOR<br>${t.nombreCompleto}<br>DNI: ${t.dni}</div>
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
                        {t.nombreCompleto} — {t.empresa.razonSocial}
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
                <User className="h-4 w-4" /> {trabajador.nombreCompleto}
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
                  <div className="text-2xl font-bold text-emerald-700">{calculo.diasDesdeUltimoDeposito}</div>
                  <div className="text-xs text-emerald-700 uppercase">Días p/ CTS</div>
                </div>
                <div className="rounded-lg bg-amber-50 p-3 text-center">
                  <div className="text-2xl font-bold text-amber-700">{calculo.mesesSemestreActual}</div>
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
                  <TableRow>
                    <TableCell className="text-xs font-medium">Remuneración días trabajados</TableCell>
                    <TableCell className="text-xs font-mono">{calculo.diasMesCese} días × S/ {calculo.remuneracionDiaria.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.remuneracionDiasMes.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs font-medium">CTS trunca</TableCell>
                    <TableCell className="text-xs font-mono">{calculo.diasDesdeUltimoDeposito} días desde último depósito</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.ctsTrunca.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs font-medium">Gratificación trunca</TableCell>
                    <TableCell className="text-xs font-mono">{calculo.mesesSemestreActual} meses del semestre</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.gratifTrunca.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs font-medium">Vacaciones truncas</TableCell>
                    <TableCell className="text-xs font-mono">{calculo.diasVacTruncas.toFixed(2)} días</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.vacTruncas.toFixed(2)}</TableCell>
                  </TableRow>
                  {calculo.indemnizacion > 0 && (
                    <TableRow className="bg-amber-50">
                      <TableCell className="text-xs font-medium text-amber-900">Indemnización despido arbitrario</TableCell>
                      <TableCell className="text-xs font-mono text-amber-800">1.5 × S/ {calculo.sueldo.toFixed(2)} × {calculo.anosServicio} años</TableCell>
                      <TableCell className="text-xs text-right font-mono font-bold text-amber-900">S/ {calculo.indemnizacion.toFixed(2)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-emerald-100 border-t-2 border-emerald-400">
                    <TableCell className="text-sm font-bold text-emerald-900" colSpan={2}>TOTAL BRUTO</TableCell>
                    <TableCell className="text-sm text-right font-bold text-emerald-900 font-mono">S/ {calculo.total.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs text-muted-foreground" colSpan={2}>(-) Adelantos / descuentos pendientes</TableCell>
                    <TableCell className="text-xs text-right font-mono">S/ {calculo.adelantos.toFixed(2)}</TableCell>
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
