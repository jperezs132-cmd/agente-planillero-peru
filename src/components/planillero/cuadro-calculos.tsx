'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, FileSpreadsheet, Printer, TrendingUp, TrendingDown, Wallet, Gift, User } from 'lucide-react';
import { toast } from 'sonner';
import { calcularPlanilla, calcularBeneficiosSociales, REGIMENES_INFO, TASAS_2026, type Regimen } from '@/lib/payroll-engine';

export function CuadroCalculos() {
  const [form, setForm] = useState({
    regimen: 'general728' as Regimen,
    remuneracion: 3000,
    diasLaborados: 30,
    horasExtras25: 0,
    horasExtras35: 0,
    horasExtras100: 0,
    sistemaPension: 'afp' as 'onp' | 'afp' | 'ninguno',
    afp: 'Habitat' as 'Integra' | 'Habitat' | 'Prima' | 'Profuturo',
    tieneAsignacionFamiliar: false,
    otrosHaberes: 0,
    otrosDescuentos: 0,
    bonificacionUnificada: 0,
    bonoCierreFaena: false,
    esIndustrial: false,
    // Para beneficios sociales
    mesesTrabajadosCTS: 6,
    mesesTrabajadosGratificacion: 6,
    diasVacaciones: 30,
    utilidadesAnuales: 0,
    diasCese: 0,
  });

  // Cálculo principal
  const calculo = useMemo(() => calcularPlanilla({
    regimen: form.regimen,
    remuneracionMensual: form.remuneracion,
    diasLaborados: form.diasLaborados,
    horasExtras25: form.horasExtras25,
    horasExtras35: form.horasExtras35,
    horasExtras100: form.horasExtras100,
    horasNormalesMes: 208,
    sistemaPension: form.sistemaPension,
    afp: form.afp,
    tieneAsignacionFamiliar: form.tieneAsignacionFamiliar,
    otrosHaberes: form.otrosHaberes,
    otrosDescuentos: form.otrosDescuentos,
    bonificacionUnificada: form.bonificacionUnificada,
    bonoCierreFaena: form.bonoCierreFaena,
    esIndustrial: form.esIndustrial,
  }), [form]);

  // Cálculo de beneficios sociales
  const beneficios = useMemo(() => calcularBeneficiosSociales(
    form.regimen,
    form.remuneracion,
    form.mesesTrabajadosCTS,
    form.diasVacaciones,
    form.diasCese,
    form.utilidadesAnuales
  ), [form]);

  const fmt = (n: number) => `S/ ${n.toFixed(2)}`;
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

  function imprimir() {
    const win = window.open('', '', 'width=1000,height=900');
    if (!win) return;
    win.document.write(`
      <html><head><title>Cuadro de Cálculos Planilla</title>
      <style>
        body{font-family:Arial,sans-serif;padding:20px;color:#222}
        h1{font-size:18px;margin:0 0 5px;color:#0a7d28}
        h2{font-size:14px;margin:15px 0 8px;background:#f0f0f0;padding:5px;border-left:3px solid #0a7d28}
        h3{font-size:11px;margin:0;color:#666}
        table{width:100%;border-collapse:collapse;margin-bottom:10px;font-size:12px}
        th,td{padding:5px 8px;border:1px solid #ddd;text-align:left}
        th{background:#f5f5f5;font-weight:bold}
        .right{text-align:right}
        .total{font-weight:bold;background:#e8f5e9}
        .grand{font-weight:bold;font-size:14px;background:#0a7d28;color:white}
        .desc{color:#999;font-size:10px}
      </style></head><body>
      <h1>CUADRO DE CÁLCULOS DE PLANILLA</h1>
      <h3>Régimen: ${REGIMENES_INFO[form.regimen].label} · RMV S/ 1,230 · UIT S/ 5,500 · AFP Prima 1.37%</h3>

      <h2>1. INGRESOS DEL TRABAJADOR</h2>
      <table>
        <tr><th>Concepto</th><th>Base</th><th>Tasa</th><th class="right">Monto</th></tr>
        <tr><td>Remuneración básica</td><td>${form.remuneracion}/30 días</td><td>× ${form.diasLaborados}</td><td class="right">${fmt(calculo.remuneracionBasica)}</td></tr>
        ${calculo.asignacionFamiliar > 0 ? `<tr><td>Asignación familiar</td><td>S/ ${TASAS_2026.ASIGNACION_FAMILIAR_MENSUAL}</td><td>× ${form.diasLaborados}/30</td><td class="right">${fmt(calculo.asignacionFamiliar)}</td></tr>` : ''}
        ${calculo.horasExtrasMonto > 0 ? `<tr><td>Horas extras</td><td>25%: ${form.horasExtras25}h · 35%: ${form.horasExtras35}h · 100%: ${form.horasExtras100}h</td><td>-</td><td class="right">${fmt(calculo.horasExtrasMonto)}</td></tr>` : ''}
        ${calculo.bonificaciones > 0 ? `<tr><td>Bonificaciones</td><td>-</td><td>-</td><td class="right">${fmt(calculo.bonificaciones)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL INGRESOS</td><td></td><td></td><td class="right">${fmt(calculo.totalIngresos)}</td></tr>
      </table>

      <h2>2. DESCUENTOS AL TRABAJADOR</h2>
      <table>
        <tr><th>Concepto</th><th>Base imponible</th><th>Tasa</th><th class="right">Monto</th></tr>
        ${calculo.onp > 0 ? `<tr><td>ONP</td><td>${fmt(calculo.totalIngresos)}</td><td>13%</td><td class="right">${fmt(calculo.onp)}</td></tr>` : ''}
        ${calculo.afpTotal > 0 ? `
          <tr><td>AFP Aporte obligatorio</td><td>${fmt(calculo.totalIngresos)}</td><td>10.00%</td><td class="right">${fmt(calculo.afpAporte)}</td></tr>
          <tr><td>AFP Prima de seguro</td><td>${fmt(calculo.totalIngresos)}</td><td>1.37%</td><td class="right">${fmt(calculo.afpPrima)}</td></tr>
          <tr><td>AFP Comisión ${form.afp}</td><td>${fmt(calculo.totalIngresos)}</td><td>${pct(TASAS_2026.AFP_COMISION[form.afp])}</td><td class="right">${fmt(calculo.afpComision)}</td></tr>
        ` : ''}
        ${calculo.retencion5ta > 0 ? `<tr><td>Retención 5ta categoría</td><td>Proyección anual</td><td>Esc. progresiva</td><td class="right">${fmt(calculo.retencion5ta)}</td></tr>` : ''}
        ${calculo.otrosDescuentos > 0 ? `<tr><td>Otros descuentos</td><td>-</td><td>-</td><td class="right">${fmt(calculo.otrosDescuentos)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL DESCUENTOS</td><td></td><td></td><td class="right">${fmt(calculo.totalDescuentos)}</td></tr>
      </table>

      <h2>3. APORTACIONES DEL EMPLEADOR</h2>
      <table>
        <tr><th>Concepto</th><th>Base</th><th>Tasa</th><th class="right">Monto</th></tr>
        <tr><td>EsSalud ${form.regimen === 'agrario' ? '(tasa reducida)' : ''}</td><td>${fmt(calculo.totalIngresos)}</td><td>${form.regimen === 'agrario' ? '4%' : '9%'}</td><td class="right">${fmt(calculo.essalud)}</td></tr>
        ${calculo.senati > 0 ? `<tr><td>SENATI</td><td>${fmt(calculo.totalIngresos)}</td><td>0.75%</td><td class="right">${fmt(calculo.senati)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL APORTES EMPLEADOR</td><td></td><td></td><td class="right">${fmt(calculo.totalAportacionesEmpleador)}</td></tr>
      </table>

      <h2>4. RESUMEN DE PAGO</h2>
      <table>
        <tr><td>Total Ingresos</td><td class="right">${fmt(calculo.totalIngresos)}</td></tr>
        <tr><td>(-) Total Descuentos</td><td class="right">${fmt(calculo.totalDescuentos)}</td></tr>
        <tr class="grand"><td>NETO A PAGAR AL TRABAJADOR</td><td class="right">${fmt(calculo.netoPagar)}</td></tr>
        <tr><td>Costo total empleador (ingresos + aportes)</td><td class="right">${fmt(calculo.costoTotalEmpleador)}</td></tr>
      </table>

      <h2>5. BENEFICIOS SOCIALES</h2>
      <table>
        <tr><th>Beneficio</th><th>Cálculo</th><th class="right">Monto</th></tr>
        <tr><td>CTS (${form.mesesTrabajadosCTS} meses)</td><td>Base/12 × meses</td><td class="right">${fmt(beneficios.cts)}</td></tr>
        ${beneficios.gratificaciones ? `<tr><td>Gratificación (${beneficios.gratificaciones.meses})</td><td>1 sueldo + 1/6 × meses/6</td><td class="right">${fmt(beneficios.gratificaciones.monto)}</td></tr>` : ''}
        <tr><td>Vacaciones (${form.diasVacaciones} días)</td><td>Rem. diaria × días</td><td class="right">${fmt(beneficios.vacaciones)}</td></tr>
        ${beneficios.utilidades > 0 ? `<tr><td>Utilidades</td><td>Renta anual × tasa régimen</td><td class="right">${fmt(beneficios.utilidades)}</td></tr>` : ''}
        ${beneficios.liquidacion > 0 ? `<tr class="total"><td>LIQUIDACIÓN POR CESE</td><td>CTS + Grat. + Vac. truncas</td><td class="right">${fmt(beneficios.liquidacion)}</td></tr>` : ''}
      </table>

      <p class="desc">Generado por Agente Planillero Perú · Tasas vigentes nov 2026 (RMV S/ 1,230 · UIT S/ 5,500)</p>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">Cuadro de Cálculos</h2>
          <p className="text-sm text-muted-foreground">Hoja completa con todos los conceptos: ingresos, descuentos, aportes y beneficios sociales</p>
        </div>
        <Button onClick={imprimir} variant="outline">
          <Printer className="mr-2 h-4 w-4" /> Imprimir / PDF
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Formulario compacto */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="h-4 w-4" /> Datos
            </CardTitle>
            <CardDescription className="text-xs">{REGIMENES_INFO[form.regimen]?.label}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Régimen</Label>
              <Select value={form.regimen} onValueChange={(v) => setForm({ ...form, regimen: v as Regimen })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                    <SelectItem key={k} value={k} className="text-xs">{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Remuneración</Label>
                <Input type="number" className="h-8 text-xs" value={form.remuneracion} onChange={e => setForm({ ...form, remuneracion: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Días</Label>
                <Input type="number" className="h-8 text-xs" value={form.diasLaborados} onChange={e => setForm({ ...form, diasLaborados: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <div className="space-y-1">
                <Label className="text-[10px]">HE 25%</Label>
                <Input type="number" className="h-8 text-xs" value={form.horasExtras25} onChange={e => setForm({ ...form, horasExtras25: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">HE 35%</Label>
                <Input type="number" className="h-8 text-xs" value={form.horasExtras35} onChange={e => setForm({ ...form, horasExtras35: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">HE 100%</Label>
                <Input type="number" className="h-8 text-xs" value={form.horasExtras100} onChange={e => setForm({ ...form, horasExtras100: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">S. Pensión</Label>
                <Select value={form.sistemaPension} onValueChange={(v) => setForm({ ...form, sistemaPension: v as any })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="afp" className="text-xs">AFP</SelectItem>
                    <SelectItem value="onp" className="text-xs">ONP</SelectItem>
                    <SelectItem value="ninguno" className="text-xs">Ninguno</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.sistemaPension === 'afp' && (
                <div className="space-y-1">
                  <Label className="text-xs">AFP</Label>
                  <Select value={form.afp} onValueChange={(v) => setForm({ ...form, afp: v as any })}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Integra" className="text-xs">Integra 1.55%</SelectItem>
                      <SelectItem value="Habitat" className="text-xs">Habitat 1.47%</SelectItem>
                      <SelectItem value="Prima" className="text-xs">Prima 1.60%</SelectItem>
                      <SelectItem value="Profuturo" className="text-xs">Profuturo 1.69%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="space-y-2 rounded-md border p-2 bg-muted/20">
              <div className="flex items-center justify-between text-xs">
                <span>Asignación familiar</span>
                <Switch checked={form.tieneAsignacionFamiliar} onCheckedChange={(v) => setForm({ ...form, tieneAsignacionFamiliar: v })} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>Empresa industrial (SENATI)</span>
                <Switch checked={form.esIndustrial} onCheckedChange={(v) => setForm({ ...form, esIndustrial: v })} />
              </div>
              {form.regimen === 'agrario' && (
                <div className="flex items-center justify-between text-xs">
                  <span>Bono cierre faena</span>
                  <Switch checked={form.bonoCierreFaena} onCheckedChange={(v) => setForm({ ...form, bonoCierreFaena: v })} />
                </div>
              )}
              {form.regimen === 'construccion' && (
                <Input type="number" placeholder="BUC S/" className="h-8 text-xs" value={form.bonificacionUnificada} onChange={e => setForm({ ...form, bonificacionUnificada: Number(e.target.value) })} />
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Otros haberes</Label>
                <Input type="number" className="h-8 text-xs" value={form.otrosHaberes} onChange={e => setForm({ ...form, otrosHaberes: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Otros descuentos</Label>
                <Input type="number" className="h-8 text-xs" value={form.otrosDescuentos} onChange={e => setForm({ ...form, otrosDescuentos: Number(e.target.value) })} />
              </div>
            </div>
            <Separator />
            <div className="text-xs font-semibold text-muted-foreground">Beneficios Sociales</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Meses CTS</Label>
                <Input type="number" className="h-8 text-xs" value={form.mesesTrabajadosCTS} onChange={e => setForm({ ...form, mesesTrabajadosCTS: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Días vacaciones</Label>
                <Input type="number" className="h-8 text-xs" value={form.diasVacaciones} onChange={e => setForm({ ...form, diasVacaciones: Number(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Utilidades anuales empresa</Label>
              <Input type="number" className="h-8 text-xs" value={form.utilidadesAnuales} onChange={e => setForm({ ...form, utilidadesAnuales: Number(e.target.value) })} />
            </div>
          </CardContent>
        </Card>

        {/* Cuadro principal */}
        <div className="lg:col-span-3 space-y-3">
          {/* Resumen grandes cifras */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Neto a pagar</div>
                <div className="text-xl font-bold">{fmt(calculo.netoPagar)}</div>
                <div className="text-[10px] opacity-75">al trabajador</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Costo empleador</div>
                <div className="text-xl font-bold">{fmt(calculo.costoTotalEmpleador)}</div>
                <div className="text-[10px] opacity-75">total mensual</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Descuentos</div>
                <div className="text-xl font-bold">{fmt(calculo.totalDescuentos)}</div>
                <div className="text-[10px] opacity-75">al trabajador</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Aportes empleador</div>
                <div className="text-xl font-bold">{fmt(calculo.totalAportacionesEmpleador)}</div>
                <div className="text-[10px] opacity-75">EsSalud + SENATI</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabla INGRESOS */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-lg">
              <CardTitle className="text-sm flex items-center gap-2 text-emerald-800">
                <TrendingUp className="h-4 w-4" /> 1. INGRESOS DEL TRABAJADOR
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-emerald-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Base</TableHead>
                    <TableHead className="text-xs">Tasa/Factor</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs">Remuneración básica</TableCell>
                    <TableCell className="text-xs font-mono">{fmt(form.remuneracion)} ÷ 30</TableCell>
                    <TableCell className="text-xs font-mono">× {form.diasLaborados} días</TableCell>
                    <TableCell className="text-xs text-right font-medium">{fmt(calculo.remuneracionBasica)}</TableCell>
                  </TableRow>
                  {calculo.asignacionFamiliar > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Asignación familiar (hijo menor)</TableCell>
                      <TableCell className="text-xs font-mono">S/ {TASAS_2026.ASIGNACION_FAMILIAR_MENSUAL}</TableCell>
                      <TableCell className="text-xs font-mono">× {form.diasLaborados}/30</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.asignacionFamiliar)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.horasExtrasMonto > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Horas extras</TableCell>
                      <TableCell className="text-xs font-mono">25%:{form.horasExtras25}h · 35%:{form.horasExtras35}h · 100%:{form.horasExtras100}h</TableCell>
                      <TableCell className="text-xs font-mono">valor hora × recargo</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.horasExtrasMonto)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.bonificaciones > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Bonificaciones</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.bonificaciones)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-emerald-100 border-t-2 border-emerald-300">
                    <TableCell className="text-xs font-bold text-emerald-900" colSpan={3}>TOTAL INGRESOS</TableCell>
                    <TableCell className="text-xs text-right font-bold text-emerald-900">{fmt(calculo.totalIngresos)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla DESCUENTOS */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-50 to-orange-50 rounded-t-lg">
              <CardTitle className="text-sm flex items-center gap-2 text-red-800">
                <TrendingDown className="h-4 w-4" /> 2. DESCUENTOS AL TRABAJADOR
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-red-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Base imponible</TableHead>
                    <TableHead className="text-xs">Tasa</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calculo.onp > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">ONP (Sistema Nacional de Pensiones)</TableCell>
                      <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                      <TableCell className="text-xs font-mono">13.00%</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.onp)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.afpAporte > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">AFP Aporte obligatorio (fondo)</TableCell>
                      <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                      <TableCell className="text-xs font-mono">10.00%</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpAporte)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.afpPrima > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">AFP Prima de seguro</TableCell>
                      <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                      <TableCell className="text-xs font-mono">1.37% (Ley 32123)</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpPrima)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.afpComision > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">AFP Comisión {form.afp} sobre flujo</TableCell>
                      <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                      <TableCell className="text-xs font-mono">{pct(TASAS_2026.AFP_COMISION[form.afp])}</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpComision)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.retencion5ta > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Retención 5ta categoría (IR)</TableCell>
                      <TableCell className="text-xs font-mono">Proy. anual: {fmt(calculo.totalIngresos * 12)}</TableCell>
                      <TableCell className="text-xs font-mono">Esc. progresiva (7 UIT = S/ 38,500)</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.retencion5ta)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.otrosDescuentos > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Otros descuentos (adelantos, judiciales)</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.otrosDescuentos)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-red-100 border-t-2 border-red-300">
                    <TableCell className="text-xs font-bold text-red-900" colSpan={3}>TOTAL DESCUENTOS</TableCell>
                    <TableCell className="text-xs text-right font-bold text-red-900">{fmt(calculo.totalDescuentos)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla APORTES EMPLEADOR */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-t-lg">
              <CardTitle className="text-sm flex items-center gap-2 text-amber-800">
                <Wallet className="h-4 w-4" /> 3. APORTACIONES DEL EMPLEADOR
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-amber-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Base</TableHead>
                    <TableHead className="text-xs">Tasa</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs">
                      EsSalud {form.regimen === 'agrario' && <Badge variant="outline" className="ml-1 text-[10px]">tasa reducida</Badge>}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                    <TableCell className="text-xs font-mono">{form.regimen === 'agrario' ? '4%' : '9%'}</TableCell>
                    <TableCell className="text-xs text-right font-medium">{fmt(calculo.essalud)}</TableCell>
                  </TableRow>
                  {calculo.senati > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">SENATI (empresa industrial)</TableCell>
                      <TableCell className="text-xs font-mono">{fmt(calculo.totalIngresos)}</TableCell>
                      <TableCell className="text-xs font-mono">0.75%</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.senati)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-amber-100 border-t-2 border-amber-300">
                    <TableCell className="text-xs font-bold text-amber-900" colSpan={3}>TOTAL APORTES EMPLEADOR</TableCell>
                    <TableCell className="text-xs text-right font-bold text-amber-900">{fmt(calculo.totalAportacionesEmpleador)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla BENEFICIOS SOCIALES */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-purple-50 to-fuchsia-50 rounded-t-lg">
              <CardTitle className="text-sm flex items-center gap-2 text-purple-800">
                <Gift className="h-4 w-4" /> 4. BENEFICIOS SOCIALES
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-purple-50/50">
                    <TableHead className="text-xs">Beneficio</TableHead>
                    <TableHead className="text-xs">Cálculo</TableHead>
                    <TableHead className="text-xs">Periodo</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs font-medium">CTS (Compensación por Tiempo de Servicios)</TableCell>
                    <TableCell className="text-xs font-mono">(Rem + Asig + 1/6 Grat) / 12 × meses</TableCell>
                    <TableCell className="text-xs">{form.mesesTrabajadosCTS} mes(es)</TableCell>
                    <TableCell className="text-xs text-right font-bold">{fmt(beneficios.cts)}</TableCell>
                  </TableRow>
                  {beneficios.gratificaciones && (
                    <TableRow>
                      <TableCell className="text-xs font-medium">Gratificación (Fiestas Patrias / Navidad)</TableCell>
                      <TableCell className="text-xs font-mono">(1 sueldo + 1/6) × meses/6</TableCell>
                      <TableCell className="text-xs">{beneficios.gratificaciones.meses}</TableCell>
                      <TableCell className="text-xs text-right font-bold">{fmt(beneficios.gratificaciones.monto)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell className="text-xs font-medium">Vacaciones</TableCell>
                    <TableCell className="text-xs font-mono">Rem. diaria × días</TableCell>
                    <TableCell className="text-xs">{form.diasVacaciones} días</TableCell>
                    <TableCell className="text-xs text-right font-bold">{fmt(beneficios.vacaciones)}</TableCell>
                  </TableRow>
                  {beneficios.utilidades > 0 && (
                    <TableRow>
                      <TableCell className="text-xs font-medium">Utilidades</TableCell>
                      <TableCell className="text-xs font-mono">Renta anual × tasa régimen</TableCell>
                      <TableCell className="text-xs">Anual</TableCell>
                      <TableCell className="text-xs text-right font-bold">{fmt(beneficios.utilidades)}</TableCell>
                    </TableRow>
                  )}
                  {beneficios.liquidacion > 0 && (
                    <TableRow className="bg-red-50 border-t-2 border-red-300">
                      <TableCell className="text-xs font-bold text-red-800">⚠ LIQUIDACIÓN POR CESE</TableCell>
                      <TableCell className="text-xs font-mono text-red-700">CTS + Gratificación trunca + Vacaciones truncas</TableCell>
                      <TableCell className="text-xs text-red-700">Al cese</TableCell>
                      <TableCell className="text-xs text-right font-bold text-red-800">{fmt(beneficios.liquidacion)}</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla RESUMEN FINAL */}
          <Card className="border-2 border-emerald-600">
            <CardHeader className="pb-2 bg-emerald-600 text-white rounded-t-lg">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calculator className="h-4 w-4" /> 5. RESUMEN FINAL
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-sm font-medium">Total Ingresos (bruto)</TableCell>
                    <TableCell className="text-sm text-right">{fmt(calculo.totalIngresos)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm font-medium text-red-700">(−) Total Descuentos al trabajador</TableCell>
                    <TableCell className="text-sm text-right text-red-700">{fmt(calculo.totalDescuentos)}</TableCell>
                  </TableRow>
                  <TableRow className="bg-emerald-50 border-t-2 border-emerald-400">
                    <TableCell className="text-base font-bold text-emerald-900">NETO A PAGAR AL TRABAJADOR</TableCell>
                    <TableCell className="text-base text-right font-bold text-emerald-900">{fmt(calculo.netoPagar)}</TableCell>
                  </TableRow>
                  <TableRow className="bg-blue-50">
                    <TableCell className="text-sm font-medium text-blue-900">Costo total empleador (Ingresos + Aportes)</TableCell>
                    <TableCell className="text-sm text-right font-bold text-blue-900">{fmt(calculo.costoTotalEmpleador)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs text-muted-foreground">Tasa efectiva descuentos</TableCell>
                    <TableCell className="text-xs text-right">{calculo.totalIngresos > 0 ? pct(calculo.totalDescuentos / calculo.totalIngresos) : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs text-muted-foreground">Tasa efectiva costo empleador</TableCell>
                    <TableCell className="text-xs text-right">{calculo.totalIngresos > 0 ? pct((calculo.costoTotalEmpleador - calculo.totalIngresos) / calculo.totalIngresos) : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
