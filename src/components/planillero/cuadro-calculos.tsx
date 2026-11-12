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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Calculator, Printer, TrendingUp, TrendingDown, Wallet, Gift, User, CalendarDays, AlertTriangle, Info } from 'lucide-react';
import { calcularPlanillaPorRegimen, REGIMENES_INFO, TASAS_2026, type Regimen, type TipoTrabajador, type PeriodoCalculo } from '@/lib/payroll-engine-v2';

type TipoPeriodo = 'dias' | 'fechas' | 'mes';

export function CuadroCalculos() {
  const [tipoPeriodo, setTipoPeriodo] = useState<TipoPeriodo>('dias');
  const [form, setForm] = useState({
    regimen: 'general728' as Regimen,
    tipoTrabajador: 'mensual' as TipoTrabajador,
    remuneracion: 3000,
    // Periodo
    diasLaborados: 30,
    fechaInicio: '',
    fechaFin: '',
    // Trabajador
    horasSemanales: 48,
    sistemaPension: 'afp' as 'onp' | 'afp' | 'ninguno',
    afp: 'Habitat' as 'Integra' | 'Habitat' | 'Prima' | 'Profuturo',
    tieneAsignacionFamiliar: false,
    // Horas extras
    horasExtras25: 0,
    horasExtras35: 0,
    horasExtras100: 0,
    // Otros
    otrosHaberes: 0,
    otrosDescuentos: 0,
    bonificacionUnificada: 0,
    bonoCierreFaena: false,
    esIndustrial: false,
    // 5ta
    mesActual: new Date().getMonth() + 1,
    gratificacionesPercibidas: 0,
  });

  // Construir objeto periodo según tipo
  const periodo: PeriodoCalculo = useMemo(() => {
    if (tipoPeriodo === 'dias') return { diasLaborados: form.diasLaborados };
    if (tipoPeriodo === 'fechas') return { fechaInicio: form.fechaInicio, fechaFin: form.fechaFin };
    return { mesCompleto: true };
  }, [tipoPeriodo, form.diasLaborados, form.fechaInicio, form.fechaFin]);

  // Cálculo principal usando el motor V2
  const calculo = useMemo(() => calcularPlanillaPorRegimen({
    regimen: form.regimen,
    tipoTrabajador: form.tipoTrabajador,
    remuneracion: form.remuneracion,
    periodo,
    horasSemanales: form.horasSemanales,
    sistemaPension: form.sistemaPension,
    afp: form.afp,
    tieneAsignacionFamiliar: form.tieneAsignacionFamiliar,
    horasExtras25: form.horasExtras25,
    horasExtras35: form.horasExtras35,
    horasExtras100: form.horasExtras100,
    otrosHaberes: form.otrosHaberes,
    otrosDescuentos: form.otrosDescuentos,
    bonificacionUnificada: form.bonificacionUnificada,
    bonoCierreFaena: form.bonoCierreFaena,
    esIndustrial: form.esIndustrial,
    mesActual: form.mesActual,
    gratificacionesPercibidas: form.gratificacionesPercibidas,
  }), [form, periodo]);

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
        .warn{color:#c2410c;background:#fff7ed;padding:5px;border-left:3px solid #f97316;font-size:11px;margin:5px 0}
      </style></head><body>
      <h1>CUADRO DE CÁLCULOS DE PLANILLA</h1>
      <h3>${REGIMENES_INFO[form.regimen].label} · ${form.tipoTrabajador} · Periodo: ${tipoPeriodo === 'fechas' ? `${form.fechaInicio} a ${form.fechaFin}` : `${calculo.diasLaborables} días laborables`}</h3>

      <h2>DÍAS DEL PERIODO</h2>
      <table>
        <tr><th>Días totales</th><th>Días laborables</th><th>Días no laborables</th><th>Feriados</th></tr>
        <tr><td>${calculo.diasCalculados}</td><td>${calculo.diasLaborables}</td><td>${calculo.diasNoLaborables}</td><td>${calculo.feriadosEnPeriodo.length}</td></tr>
      </table>

      <h2>1. INGRESOS</h2>
      <table>
        <tr><th>Concepto</th><th class="right">Monto</th></tr>
        <tr><td>Remuneración básica</td><td class="right">${fmt(calculo.remuneracionBasica)}</td></tr>
        ${calculo.asignacionFamiliar > 0 ? `<tr><td>Asignación familiar</td><td class="right">${fmt(calculo.asignacionFamiliar)}</td></tr>` : ''}
        ${calculo.horasExtrasMonto > 0 ? `<tr><td>Horas extras</td><td class="right">${fmt(calculo.horasExtrasMonto)}</td></tr>` : ''}
        ${calculo.bonificaciones > 0 ? `<tr><td>Bonificaciones</td><td class="right">${fmt(calculo.bonificaciones)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL INGRESOS</td><td class="right">${fmt(calculo.totalIngresos)}</td></tr>
      </table>

      <h2>2. DESCUENTOS</h2>
      <table>
        <tr><th>Concepto</th><th class="right">Monto</th></tr>
        ${calculo.onp > 0 ? `<tr><td>ONP (13%)</td><td class="right">${fmt(calculo.onp)}</td></tr>` : ''}
        ${calculo.afpTotal > 0 ? `
          <tr><td>AFP Aporte (10%)</td><td class="right">${fmt(calculo.afpAporte)}</td></tr>
          <tr><td>AFP Prima (1.37%)</td><td class="right">${fmt(calculo.afpPrima)}</td></tr>
          <tr><td>AFP Comisión</td><td class="right">${fmt(calculo.afpComision)}</td></tr>
        ` : ''}
        ${calculo.retencion5ta > 0 ? `<tr><td>Retención 5ta categoría</td><td class="right">${fmt(calculo.retencion5ta)}</td></tr>` : ''}
        ${calculo.otrosDescuentos > 0 ? `<tr><td>Otros descuentos</td><td class="right">${fmt(calculo.otrosDescuentos)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL DESCUENTOS</td><td class="right">${fmt(calculo.totalDescuentos)}</td></tr>
      </table>

      <h2>3. APORTES EMPLEADOR</h2>
      <table>
        <tr><th>Concepto</th><th class="right">Monto</th></tr>
        <tr><td>EsSalud</td><td class="right">${fmt(calculo.essalud)}</td></tr>
        ${calculo.senati > 0 ? `<tr><td>SENATI</td><td class="right">${fmt(calculo.senati)}</td></tr>` : ''}
        <tr class="total"><td>TOTAL APORTES</td><td class="right">${fmt(calculo.totalAportacionesEmpleador)}</td></tr>
      </table>

      <h2>4. RESUMEN</h2>
      <table>
        <tr class="grand"><td>NETO A PAGAR</td><td class="right">${fmt(calculo.netoPagar)}</td></tr>
        <tr><td>Costo empleador</td><td class="right">${fmt(calculo.costoTotalEmpleador)}</td></tr>
      </table>

      ${calculo.warnings.length > 0 ? '<h2>⚠ OBSERVACIONES</h2>' + calculo.warnings.map(w => `<div class="warn">${w}</div>`).join('') : ''}

      <p style="font-size:10px;color:#999;margin-top:20px">Generado por Agente Planillero Perú · Tasas vigentes 2026 (RMV S/ 1,230 · UIT S/ 5,500)</p>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
  }

  const regimenInfo = REGIMENES_INFO[form.regimen];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">Cuadro de Cálculos</h2>
          <p className="text-sm text-muted-foreground">Cálculos separados por régimen con fórmula SUNAT exacta para 5ta categoría</p>
        </div>
        <Button onClick={imprimir} variant="outline">
          <Printer className="mr-2 h-4 w-4" /> Imprimir / PDF
        </Button>
      </div>

      {/* Info del régimen seleccionado */}
      <Card className="border-l-4 border-l-emerald-600">
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-2 items-start">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{regimenInfo.label}</div>
              <div className="text-xs text-muted-foreground">{regimenInfo.descripcion}</div>
              <div className="text-[10px] text-muted-foreground mt-1">{regimenInfo.baseLegal}</div>
            </div>
            <div className="flex flex-wrap gap-1">
              {regimenInfo.caracteristicas.map((c, i) => (
                <Badge key={i} variant="outline" className="text-[10px]">{c}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Formulario */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="h-4 w-4" /> Datos del cálculo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Régimen */}
            <div className="space-y-1">
              <Label className="text-xs">Régimen laboral</Label>
              <Select value={form.regimen} onValueChange={(v) => setForm({ ...form, regimen: v as Regimen })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                    <SelectItem key={k} value={k} className="text-xs">{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tipo trabajador */}
            <div className="space-y-1">
              <Label className="text-xs">Tipo de trabajador</Label>
              <Select value={form.tipoTrabajador} onValueChange={(v) => setForm({ ...form, tipoTrabajador: v as TipoTrabajador })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mensual" className="text-xs">Mensual (sueldo mensual)</SelectItem>
                  <SelectItem value="jornal" className="text-xs">Jornal (pago por día)</SelectItem>
                  <SelectItem value="quincenal" className="text-xs">Quincenal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Remuneración */}
            <div className="space-y-1">
              <Label className="text-xs">
                Remuneración {form.tipoTrabajador === 'jornal' ? '(diaria)' : '(mensual)'} (S/)
              </Label>
              <Input
                type="number"
                className="h-8 text-xs"
                value={form.remuneracion}
                onChange={e => setForm({ ...form, remuneracion: Number(e.target.value) })}
              />
              {form.tipoTrabajador === 'jornal' && (
                <p className="text-[10px] text-amber-700">Mínimo diario: S/ {TASAS_2026.RMV_DIARIA}</p>
              )}
              {form.tipoTrabajador === 'mensual' && form.remuneracion < TASAS_2026.RMV && (
                <p className="text-[10px] text-red-600">⚠ Menor a RMV (S/ {TASAS_2026.RMV})</p>
              )}
            </div>

            {/* Periodo */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Periodo de cálculo</Label>
              <Tabs value={tipoPeriodo} onValueChange={(v) => setTipoPeriodo(v as TipoPeriodo)}>
                <TabsList className="grid w-full grid-cols-3 h-8">
                  <TabsTrigger value="dias" className="text-[10px]">Días</TabsTrigger>
                  <TabsTrigger value="fechas" className="text-[10px]">Fechas</TabsTrigger>
                  <TabsTrigger value="mes" className="text-[10px]">Mes</TabsTrigger>
                </TabsList>
                <TabsContent value="dias" className="mt-2">
                  <div className="space-y-1">
                    <Label className="text-[10px]">Número de días</Label>
                    <Input
                      type="number"
                      className="h-8 text-xs"
                      value={form.diasLaborados}
                      onChange={e => setForm({ ...form, diasLaborados: Number(e.target.value) })}
                    />
                    <p className="text-[10px] text-muted-foreground">Días laborables directos</p>
                  </div>
                </TabsContent>
                <TabsContent value="fechas" className="mt-2 space-y-2">
                  <div className="space-y-1">
                    <Label className="text-[10px]">Fecha inicio</Label>
                    <Input
                      type="date"
                      className="h-8 text-xs"
                      value={form.fechaInicio}
                      onChange={e => setForm({ ...form, fechaInicio: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px]">Fecha fin</Label>
                    <Input
                      type="date"
                      className="h-8 text-xs"
                      value={form.fechaFin}
                      onChange={e => setForm({ ...form, fechaFin: e.target.value })}
                    />
                  </div>
                  <p className="text-[10px] text-emerald-700">Calcula días laborables automáticamente (excluye domingos y feriados)</p>
                </TabsContent>
                <TabsContent value="mes" className="mt-2">
                  <p className="text-[10px] text-muted-foreground">Mes completo actual ({new Date().toLocaleDateString('es-PE', { month: 'long' })})</p>
                </TabsContent>
              </Tabs>
            </div>

            {/* Horas semanales */}
            <div className="space-y-1">
              <Label className="text-xs">Horas semanales (jornada)</Label>
              <Input
                type="number"
                className="h-8 text-xs"
                value={form.horasSemanales}
                onChange={e => setForm({ ...form, horasSemanales: Number(e.target.value) })}
              />
              <p className="text-[10px] text-muted-foreground">Estándar: 48h (DS 007-2002-TR)</p>
            </div>

            {/* Sistema pensión */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">S. Pensión</Label>
                <Select
                  value={form.sistemaPension}
                  onValueChange={(v) => setForm({ ...form, sistemaPension: v as any })}
                  disabled={form.regimen === 'cas'}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="afp" className="text-xs">AFP</SelectItem>
                    <SelectItem value="onp" className="text-xs">ONP</SelectItem>
                    <SelectItem value="ninguno" className="text-xs">Ninguno</SelectItem>
                  </SelectContent>
                </Select>
                {form.regimen === 'cas' && <p className="text-[10px] text-amber-700">AFP obligatorio</p>}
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

            {/* Horas extras */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Horas extras</Label>
              <div className="grid grid-cols-3 gap-1">
                <div>
                  <Label className="text-[10px]">25%</Label>
                  <Input type="number" className="h-8 text-xs" value={form.horasExtras25} onChange={e => setForm({ ...form, horasExtras25: Number(e.target.value) })} />
                </div>
                <div>
                  <Label className="text-[10px]">35%</Label>
                  <Input type="number" className="h-8 text-xs" value={form.horasExtras35} onChange={e => setForm({ ...form, horasExtras35: Number(e.target.value) })} />
                </div>
                <div>
                  <Label className="text-[10px]">100%</Label>
                  <Input type="number" className="h-8 text-xs" value={form.horasExtras100} onChange={e => setForm({ ...form, horasExtras100: Number(e.target.value) })} />
                </div>
              </div>
            </div>

            {/* Switches */}
            <div className="space-y-2 rounded-md border p-2 bg-muted/20">
              <div className="flex items-center justify-between text-xs">
                <span>Asignación familiar</span>
                <Switch
                  checked={form.tieneAsignacionFamiliar}
                  onCheckedChange={(v) => setForm({ ...form, tieneAsignacionFamiliar: v })}
                  disabled={form.regimen === 'cas'}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>Empresa industrial (SENATI)</span>
                <Switch checked={form.esIndustrial} onCheckedChange={(v) => setForm({ ...form, esIndustrial: v })} />
              </div>
              {form.regimen === 'agrario' && (
                <div className="flex items-center justify-between text-xs">
                  <span>Bono cierre faena (15 días)</span>
                  <Switch checked={form.bonoCierreFaena} onCheckedChange={(v) => setForm({ ...form, bonoCierreFaena: v })} />
                </div>
              )}
              {form.regimen === 'construccion' && (
                <Input
                  type="number"
                  placeholder="BUC S/ por día"
                  className="h-8 text-xs"
                  value={form.bonificacionUnificada}
                  onChange={e => setForm({ ...form, bonificacionUnificada: Number(e.target.value) })}
                />
              )}
            </div>

            {/* Otros */}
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

            {/* 5ta categoría */}
            <Separator />
            <div className="text-xs font-semibold text-muted-foreground">Retención 5ta categoría (SUNAT)</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Mes cálculo (1-12)</Label>
                <Select value={String(form.mesActual)} onValueChange={(v) => setForm({ ...form, mesActual: Number(v) })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                      <SelectItem key={m} value={String(m)} className="text-xs">{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Gratific. percibidas</Label>
                <Input type="number" className="h-8 text-xs" value={form.gratificacionesPercibidas} onChange={e => setForm({ ...form, gratificacionesPercibidas: Number(e.target.value) })} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cuadro principal */}
        <div className="lg:col-span-3 space-y-3">
          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Neto a pagar</div>
                <div className="text-xl font-bold">{fmt(calculo.netoPagar)}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Costo empleador</div>
                <div className="text-xl font-bold">{fmt(calculo.costoTotalEmpleador)}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Descuentos</div>
                <div className="text-xl font-bold">{fmt(calculo.totalDescuentos)}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-0">
              <CardContent className="p-3">
                <div className="text-[10px] uppercase opacity-90">Aportes empleador</div>
                <div className="text-xl font-bold">{fmt(calculo.totalAportacionesEmpleador)}</div>
              </CardContent>
            </Card>
          </div>

          {/* Periodo info */}
          <Card>
            <CardContent className="p-3 bg-blue-50">
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">Días totales</div>
                  <div className="font-bold text-lg">{calculo.diasCalculados}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">Días laborables</div>
                  <div className="font-bold text-lg text-emerald-700">{calculo.diasLaborables}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">Días no laborables</div>
                  <div className="font-bold text-lg text-orange-700">{calculo.diasNoLaborables}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">Feriados en periodo</div>
                  <div className="font-bold text-lg text-red-700">{calculo.feriadosEnPeriodo.length}</div>
                </div>
              </div>
              {calculo.feriadosEnPeriodo.length > 0 && (
                <div className="mt-2 pt-2 border-t border-blue-200 flex flex-wrap gap-1">
                  {calculo.feriadosEnPeriodo.map((f, i) => (
                    <Badge key={i} className="bg-red-100 text-red-800 text-[10px]">★ {f.nombre}</Badge>
                  ))}
                </div>
              )}
              <div className="mt-2 pt-2 border-t border-blue-200 text-[10px] text-muted-foreground">
                Valor día: <span className="font-mono font-bold">S/ {calculo.valorDiaNormal.toFixed(4)}</span>
                {' · '}
                Valor hora normal: <span className="font-mono font-bold">S/ {calculo.valorHoraNormal.toFixed(4)}</span>
                {' · '}
                Jornada: <span className="font-mono font-bold">{form.horasSemanales}h/semana</span>
              </div>
            </CardContent>
          </Card>

          {/* Tabla INGRESOS */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-emerald-50 to-teal-50">
              <CardTitle className="text-sm flex items-center gap-2 text-emerald-800">
                <TrendingUp className="h-4 w-4" /> 1. INGRESOS
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-emerald-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Cálculo</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs">Remuneración básica</TableCell>
                    <TableCell className="text-xs font-mono">S/ {calculo.valorDiaNormal.toFixed(2)} × {calculo.diasLaborables} días</TableCell>
                    <TableCell className="text-xs text-right font-medium">{fmt(calculo.remuneracionBasica)}</TableCell>
                  </TableRow>
                  {calculo.asignacionFamiliar > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Asignación familiar</TableCell>
                      <TableCell className="text-xs font-mono">S/ {TASAS_2026.ASIGNACION_FAMILIAR_DIARIA.toFixed(2)}/día × {calculo.diasLaborables}</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.asignacionFamiliar)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.horasExtrasDetalle.map((he, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs">{he.tipo}</TableCell>
                      <TableCell className="text-xs font-mono">{he.horas}h × S/ {he.valorUnitario.toFixed(4)}</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(he.monto)}</TableCell>
                    </TableRow>
                  ))}
                  {calculo.bonificaciones > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Bonificaciones (otros + específicos)</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.bonificaciones)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-emerald-100 border-t-2 border-emerald-300">
                    <TableCell className="text-xs font-bold text-emerald-900" colSpan={2}>TOTAL INGRESOS</TableCell>
                    <TableCell className="text-xs text-right font-bold text-emerald-900">{fmt(calculo.totalIngresos)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla DESCUENTOS */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-50 to-orange-50">
              <CardTitle className="text-sm flex items-center gap-2 text-red-800">
                <TrendingDown className="h-4 w-4" /> 2. DESCUENTOS AL TRABAJADOR
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-red-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Cálculo</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calculo.onp > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">ONP</TableCell>
                      <TableCell className="text-xs font-mono">13% × base imponible</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.onp)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.afpTotal > 0 && (
                    <>
                      <TableRow>
                        <TableCell className="text-xs">AFP Aporte obligatorio</TableCell>
                        <TableCell className="text-xs font-mono">10.00%</TableCell>
                        <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpAporte)}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-xs">AFP Prima de seguro</TableCell>
                        <TableCell className="text-xs font-mono">1.37% (Ley 32123)</TableCell>
                        <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpPrima)}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-xs">AFP Comisión {form.afp}</TableCell>
                        <TableCell className="text-xs font-mono">{pct(TASAS_2026.AFP_COMISION[form.afp])}</TableCell>
                        <TableCell className="text-xs text-right font-medium">{fmt(calculo.afpComision)}</TableCell>
                      </TableRow>
                    </>
                  )}
                  {calculo.retencion5ta > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Retención 5ta categoría</TableCell>
                      <TableCell className="text-xs font-mono">Fórmula SUNAT (mes {form.mesActual})</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.retencion5ta)}</TableCell>
                    </TableRow>
                  )}
                  {calculo.otrosDescuentos > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">Otros descuentos</TableCell>
                      <TableCell className="text-xs font-mono">—</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.otrosDescuentos)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-red-100 border-t-2 border-red-300">
                    <TableCell className="text-xs font-bold text-red-900" colSpan={2}>TOTAL DESCUENTOS</TableCell>
                    <TableCell className="text-xs text-right font-bold text-red-900">{fmt(calculo.totalDescuentos)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Tabla APORTES */}
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-amber-50 to-yellow-50">
              <CardTitle className="text-sm flex items-center gap-2 text-amber-800">
                <Wallet className="h-4 w-4" /> 3. APORTACIONES DEL EMPLEADOR
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-amber-50/50">
                    <TableHead className="text-xs">Concepto</TableHead>
                    <TableHead className="text-xs">Cálculo</TableHead>
                    <TableHead className="text-xs text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs">
                      EsSalud {form.regimen === 'agrario' && <Badge variant="outline" className="ml-1 text-[10px]">4% reducido</Badge>}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{form.regimen === 'agrario' ? '4%' : '9%'} × {fmt(calculo.totalIngresos)}</TableCell>
                    <TableCell className="text-xs text-right font-medium">{fmt(calculo.essalud)}</TableCell>
                  </TableRow>
                  {calculo.senati > 0 && (
                    <TableRow>
                      <TableCell className="text-xs">SENATI</TableCell>
                      <TableCell className="text-xs font-mono">0.75%</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fmt(calculo.senati)}</TableCell>
                    </TableRow>
                  )}
                  <TableRow className="bg-amber-100 border-t-2 border-amber-300">
                    <TableCell className="text-xs font-bold text-amber-900" colSpan={2}>TOTAL APORTES</TableCell>
                    <TableCell className="text-xs text-right font-bold text-amber-900">{fmt(calculo.totalAportacionesEmpleador)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* RESUMEN FINAL */}
          <Card className="border-2 border-emerald-600">
            <CardHeader className="pb-2 bg-emerald-600 text-white">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calculator className="h-4 w-4" /> 4. RESUMEN FINAL
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  <TableRow className="bg-emerald-50">
                    <TableCell className="text-base font-bold text-emerald-900">NETO A PAGAR AL TRABAJADOR</TableCell>
                    <TableCell className="text-base text-right font-bold text-emerald-900">{fmt(calculo.netoPagar)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Costo total empleador</TableCell>
                    <TableCell className="text-sm text-right">{fmt(calculo.costoTotalEmpleador)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs text-muted-foreground">Tasa efectiva descuentos</TableCell>
                    <TableCell className="text-xs text-right">{calculo.totalIngresos > 0 ? pct(calculo.totalDescuentos / calculo.totalIngresos) : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Detalle del cálculo */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" /> Detalle del cálculo paso a paso
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {calculo.detalles.map((d, i) => (
                  <div key={i} className="text-xs text-muted-foreground">• {d}</div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Warnings */}
          {calculo.warnings.length > 0 && (
            <Alert className="border-amber-300 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              <AlertTitle className="text-amber-800">Observaciones del régimen</AlertTitle>
              <AlertDescription className="text-xs text-amber-700 space-y-1">
                {calculo.warnings.map((w, i) => <div key={i}>• {w}</div>)}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}
