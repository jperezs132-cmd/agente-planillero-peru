'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Plus, Trash2, Printer, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO } from '@/lib/payroll-engine';
import { apiFetchArray } from '@/lib/api-fetch';

interface Planilla {
  id: string;
  periodo: string;
  regimen: string;
  estado: string;
  empresa: { razonSocial: string; ruc: string; representante?: string | null };
  detalles: Array<{
    id: string;
    diasLaborados: number;
    totalIngresos: number;
    totalDescuentos: number;
    netoPagar: number;
    essalud: number;
    senati: number;
    trabajador: { dni: string; nombres: string; apellidoPaterno: string; apellidoMaterno: string; cargo: string | null };
  }>;
}

export function PlanillasManager() {
  const [planillas, setPlanillas] = useState<Planilla[]>([]);
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [detalle, setDetalle] = useState<Planilla | null>(null);
  const [form, setForm] = useState({ empresaId: '', periodo: '', regimen: '' });

  useEffect(() => { load(); loadEmpresas(); }, []);

  async function load() {
    setLoading(true);
    const data = await apiFetchArray('/api/planillas');
    setPlanillas(data);
    setLoading(false);
  }
  async function loadEmpresas() {
    setEmpresas(await apiFetchArray('/api/empresas'));
  }

  async function generar() {
    if (!form.empresaId || !form.periodo) {
      toast.error('Selecciona empresa y periodo');
      return;
    }
    const empresa = empresas.find(e => e.id === form.empresaId);
    try {
      const res = await fetch('/api/planillas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresaId: form.empresaId,
          periodo: form.periodo,
          regimen: empresa.regimen,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Error');
      }
      toast.success(`Planilla ${form.periodo} generada con éxito`);
      setOpen(false);
      setForm({ empresaId: '', periodo: '', regimen: '' });
      load();
    } catch (e: any) {
      toast.error(e.message || 'Error al generar planilla');
    }
  }

  async function del(id: string) {
    if (!confirm('¿Eliminar esta planilla?')) return;
    const res = await fetch(`/api/planillas/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Planilla eliminada'); load(); }
  }

  async function verDetalle(p: Planilla) {
    const res = await fetch(`/api/planillas/${p.id}`);
    const data = await res.json();
    setDetalle(data);
  }

  function imprimirBoleta(detalle: any, planilla: Planilla) {
    const win = window.open('', '', 'width=850,height=1100');
    if (!win) return;
    const t = detalle.trabajador;
    const regLabel = REGIMENES_INFO[planilla.regimen as keyof typeof REGIMENES_INFO]?.label || planilla.regimen;
    const fi = t.fechaIngreso ? new Date(t.fechaIngreso).toLocaleDateString('es-PE') : '-';
    const remunDiaria = (t.remuneracion / 30).toFixed(2);
    const horasTrab = detalle.horasNormales ? Math.round(detalle.horasNormales) : detalle.diasLaborados * 8;
    const diasDescanso = Math.max(0, 30 - detalle.diasLaborados);
    win.document.write(`
      <html><head><title>Boleta de Pago - ${t.apellidoPaterno} ${t.nombres}</title>
      <style>
        @page { margin: 1.5cm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #222; padding: 15px; }
        .boleta { width: 100%; max-width: 750px; margin: 0 auto; }
        .header { display: flex; border: 2px solid #333; margin-bottom: 3px; }
        .header-left { flex: 1; background: #4a90d9; color: white; padding: 8px; }
        .header-left .row { display: flex; margin-bottom: 2px; font-size: 11px; }
        .header-left .label { width: 70px; font-weight: bold; }
        .header-title { width: 250px; border: 2px solid #333; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #4a90d9; color: white; padding: 8px; }
        .header-title h1 { font-size: 16px; font-weight: bold; text-align: center; }
        .header-title h2 { font-size: 10px; font-weight: normal; text-align: center; margin-top: 2px; }
        .worker-section { border: 1px solid #333; margin-bottom: 3px; }
        .worker-row { display: flex; border-bottom: 1px solid #ccc; }
        .worker-row:last-child { border-bottom: none; }
        .wh { background: #4a90d9; color: white; font-weight: bold; font-size: 8px; padding: 3px 4px; border-right: 1px solid #333; text-align: center; display: flex; align-items: center; justify-content: center; }
        .wc { flex: 1; padding: 3px 5px; font-size: 10px; border-right: 1px solid #ccc; }
        .wc:last-child { border-right: none; }
        .wc .label { font-size: 8px; color: #666; display: block; }
        .wc .value { font-weight: bold; }
        .conceptos { width: 100%; border-collapse: collapse; border: 2px solid #333; margin-bottom: 3px; }
        .conceptos th { background: #4a90d9; color: white; font-size: 9px; padding: 4px; text-align: center; border: 1px solid #333; }
        .conceptos td { padding: 3px 5px; font-size: 10px; border: 1px solid #ccc; }
        .conceptos .codigo { width: 45px; text-align: center; }
        .conceptos .monto { text-align: right; width: 85px; }
        .conceptos .neto { text-align: right; width: 85px; font-weight: bold; }
        .sec-header { background: #d4edda !important; font-weight: bold; }
        .sec-header td { border-top: 2px solid #333; }
        .neto-row { background: #4a90d9 !important; color: white; font-weight: bold; font-size: 12px; }
        .neto-row td { padding: 6px 5px; border-top: 2px solid #333; }
        .ap-empl { width: 100%; border-collapse: collapse; border: 2px solid #333; margin-bottom: 10px; }
        .ap-empl th { background: #d4edda; font-size: 10px; padding: 4px; text-align: left; border: 1px solid #333; }
        .ap-empl td { padding: 3px 8px; font-size: 10px; border: 1px solid #ccc; text-align: right; }
        .ap-empl .total-row { background: #d4edda; font-weight: bold; border-top: 2px solid #333; }
        .firmas { margin-top: 35px; display: flex; justify-content: space-between; padding: 0 20px; }
        .firma-box { width: 250px; text-align: center; }
        .firma-line { border-top: 1px solid #333; margin-top: 45px; padding-top: 5px; font-size: 10px; }
        .huella { width: 70px; height: 90px; border: 1px dashed #999; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #999; align-self: flex-end; }
        .lugar-fecha { text-align: left; font-style: italic; font-size: 10px; margin: 8px 0; }
        .sello { text-align: center; margin-top: 8px; font-size: 9px; color: #999; }
      </style></head><body>
      <div class="boleta">
        <div class="header">
          <div class="header-left">
            <div class="row"><span class="label">Empleador:</span> ${planilla.empresa.razonSocial}</div>
            <div class="row"><span class="label">RUC:</span> ${planilla.empresa.ruc}</div>
            <div class="row"><span class="label">Periodo:</span> ${planilla.periodo}</div>
          </div>
          <div class="header-title"><h1>BOLETA DE PAGO</h1><h2>${regLabel}</h2></div>
        </div>
        <div class="worker-section">
          <div class="worker-row">
            <div class="wh" style="width:80px">Tipo<br>Trabaj.</div>
            <div class="wc"><span class="label">Tipo</span><span class="value">${t.tipoContrato || 'Empleado'}</span></div>
            <div class="wh" style="width:60px">Cod.<br>Trab.</div>
            <div class="wc" style="flex:0 0 80px"><span class="label">Codigo</span><span class="value">${t.dni}</span></div>
            <div class="wh" style="width:80px">Nombres y<br>Apellidos</div>
            <div class="wc" style="flex:2"><span class="label">Nombre</span><span class="value">${t.apellidoPaterno} ${t.apellidoMaterno} ${t.nombres}</span></div>
            <div class="wh" style="width:50px">Doc.<br>Ident.</div>
            <div class="wc" style="flex:0 0 80px"><span class="label">DNI</span><span class="value">${t.dni}</span></div>
          </div>
          <div class="worker-row">
            <div class="wh" style="width:80px">Fecha<br>Ingreso</div>
            <div class="wc"><span class="label">Ingreso</span><span class="value">${fi}</span></div>
            <div class="wh" style="width:60px">Fecha<br>Cese</div>
            <div class="wc" style="flex:0 0 80px"><span class="label">Cese</span><span class="value">-</span></div>
            <div class="wh" style="width:80px">Remun.<br>Diaria</div>
            <div class="wc"><span class="label">S/dia</span><span class="value">S/ ${remunDiaria}</span></div>
            <div class="wh" style="width:50px">Reg.<br>Pens.</div>
            <div class="wc" style="flex:0 0 80px"><span class="label">Sistema</span><span class="value">${t.regimenPension === 'afp' ? t.afp : 'ONP'}</span></div>
            <div class="wh" style="width:50px">Codigo<br>CUSPP</div>
            <div class="wc" style="flex:0 0 100px"><span class="label">CUSPP</span><span class="value">${t.cuspp || '-'}</span></div>
          </div>
          <div class="worker-row">
            <div class="wh" style="width:80px">D.<br>Trabaj.</div>
            <div class="wc"><span class="value">${detalle.diasLaborados}</span></div>
            <div class="wh" style="width:60px">Horas<br>Trabaj.</div>
            <div class="wc" style="flex:0 0 80px"><span class="value">${horasTrab}</span></div>
            <div class="wh" style="width:80px">Horas<br>Extras</div>
            <div class="wc"><span class="value">0</span></div>
            <div class="wh" style="width:50px">D.Desc.<br>sem/fer</div>
            <div class="wc" style="flex:0 0 80px"><span class="value">${diasDescanso}</span></div>
            <div class="wh" style="width:50px">Falta<br>Injust.</div>
            <div class="wc" style="flex:0 0 80px"><span class="value">0</span></div>
          </div>
        </div>
        <table class="conceptos">
          <thead><tr><th class="codigo">Cod.</th><th>Concepto</th><th class="monto">Ingresos S/.</th><th class="monto">Descuentos S/.</th><th class="neto">Neto S/.</th></tr></thead>
          <tbody>
            <tr class="sec-header"><td colspan="2">INGRESOS</td><td class="monto"></td><td class="monto"></td><td class="neto"></td></tr>
            <tr><td class="codigo"></td><td>Remuneracion o Jornal Basico</td><td class="monto">${detalle.remuneracionBasica.toFixed(2)}</td><td class="monto"></td><td class="neto">${detalle.remuneracionBasica.toFixed(2)}</td></tr>
            <tr><td class="codigo"></td><td>Asignacion Familiar</td><td class="monto">${detalle.asignacionFamiliar > 0 ? detalle.asignacionFamiliar.toFixed(2) : '0.00'}</td><td class="monto"></td><td class="neto">${detalle.asignacionFamiliar > 0 ? detalle.asignacionFamiliar.toFixed(2) : '0.00'}</td></tr>
            <tr><td class="codigo"></td><td>Vacaciones</td><td class="monto">0.00</td><td class="monto"></td><td class="neto">0.00</td></tr>
            <tr><td class="codigo"></td><td>Trabajo sobretiempo (H.Extras 25%)</td><td class="monto">${detalle.horasExtrasMonto > 0 ? detalle.horasExtrasMonto.toFixed(2) : '0.00'}</td><td class="monto"></td><td class="neto">${detalle.horasExtrasMonto > 0 ? detalle.horasExtrasMonto.toFixed(2) : '0.00'}</td></tr>
            <tr><td class="codigo"></td><td>Bonificaciones regulares</td><td class="monto">${detalle.bonificaciones > 0 ? detalle.bonificaciones.toFixed(2) : '0.00'}</td><td class="monto"></td><td class="neto">${detalle.bonificaciones > 0 ? detalle.bonificaciones.toFixed(2) : '0.00'}</td></tr>
            ${planilla.regimen === 'agrario' ? `
            <tr><td class="codigo"></td><td>C.T.S. Agrario (9.72%)</td><td class="monto">${(detalle.remuneracionBasica * 0.0972).toFixed(2)}</td><td class="monto"></td><td class="neto">${(detalle.remuneracionBasica * 0.0972).toFixed(2)}</td></tr>
            <tr><td class="codigo"></td><td>Gratificacion Agraria (16.66%)</td><td class="monto">${(detalle.remuneracionBasica * 0.1666).toFixed(2)}</td><td class="monto"></td><td class="neto">${(detalle.remuneracionBasica * 0.1666).toFixed(2)}</td></tr>
            <tr><td class="codigo"></td><td>Bono Beta (30% RMV)</td><td class="monto">369.00</td><td class="monto"></td><td class="neto">369.00</td></tr>
            ` : ''}
            <tr class="sec-header"><td colspan="2">Subtotal Ingresos</td><td class="monto"></td><td class="monto"></td><td class="neto">S/ ${detalle.totalIngresos.toFixed(2)}</td></tr>
            <tr class="sec-header"><td colspan="2">DESCUENTOS</td><td class="monto"></td><td class="monto"></td><td class="neto"></td></tr>
            <tr><td class="codigo"></td><td>Inasistencias</td><td class="monto"></td><td class="monto">0.00</td><td class="neto">0.00</td></tr>
            <tr><td class="codigo"></td><td>Tardanzas</td><td class="monto"></td><td class="monto">0.00</td><td class="neto">0.00</td></tr>
            <tr><td class="codigo"></td><td>Adelantos</td><td class="monto"></td><td class="monto">0.00</td><td class="neto">0.00</td></tr>
            <tr class="sec-header"><td colspan="2">Subtotal Descuentos</td><td class="monto"></td><td class="monto"></td><td class="neto">S/ 0.00</td></tr>
            <tr class="sec-header"><td colspan="2">APORTES DEL TRABAJADOR</td><td class="monto"></td><td class="monto"></td><td class="neto"></td></tr>
            ${detalle.onp > 0 ? `<tr><td class="codigo"></td><td>S.N.P. (ONP 13%)</td><td class="monto"></td><td class="monto">${detalle.onp.toFixed(2)}</td><td class="neto">${detalle.onp.toFixed(2)}</td></tr>` : ''}
            ${detalle.afpAporte > 0 ? `<tr><td class="codigo"></td><td>Fondo de Pensiones (AFP 10%)</td><td class="monto"></td><td class="monto">${detalle.afpAporte.toFixed(2)}</td><td class="neto">${detalle.afpAporte.toFixed(2)}</td></tr>` : ''}
            ${detalle.afpComision > 0 ? `<tr><td class="codigo"></td><td>Comision AFP ${t.afp || ''}</td><td class="monto"></td><td class="monto">${detalle.afpComision.toFixed(2)}</td><td class="neto">${detalle.afpComision.toFixed(2)}</td></tr>` : ''}
            ${detalle.afpPrima > 0 ? `<tr><td class="codigo"></td><td>Prima de seguros (1.37%)</td><td class="monto"></td><td class="monto">${detalle.afpPrima.toFixed(2)}</td><td class="neto">${detalle.afpPrima.toFixed(2)}</td></tr>` : ''}
            ${detalle.retencion5ta > 0 ? `<tr><td class="codigo"></td><td>Renta 5ta categoria</td><td class="monto"></td><td class="monto">${detalle.retencion5ta.toFixed(2)}</td><td class="neto">${detalle.retencion5ta.toFixed(2)}</td></tr>` : ''}
            <tr class="sec-header"><td colspan="2">Subtotal Aportes</td><td class="monto"></td><td class="monto"></td><td class="neto">S/ ${detalle.totalDescuentos.toFixed(2)}</td></tr>
            <tr class="neto-row"><td colspan="4">NETO A PAGAR</td><td class="neto">S/ ${detalle.netoPagar.toFixed(2)}</td></tr>
          </tbody>
        </table>
        <table class="ap-empl">
          <thead><tr><th style="text-align:left">Aportes del Empleador</th><th style="text-align:right;width:100px">Monto S/.</th></tr></thead>
          <tbody>
            <tr><td style="text-align:left">Essalud (${planilla.regimen === 'agrario' ? '4%' : '9%'})</td><td>${detalle.essalud.toFixed(2)}</td></tr>
            ${detalle.senati > 0 ? `<tr><td style="text-align:left">SENATI (0.75%)</td><td>${detalle.senati.toFixed(2)}</td></tr>` : ''}
            <tr class="total-row"><td style="text-align:left">Total Aportes Empleador</td><td>S/ ${(detalle.essalud + (detalle.senati || 0)).toFixed(2)}</td></tr>
          </tbody>
        </table>
        <div class="lugar-fecha">Lima, ${new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div class="firmas">
          <div class="firma-box">
            <div style="height:40px;display:flex;align-items:center;justify-content:center;border:2px solid #4a90d9;border-radius:50%;width:110px;margin:0 auto;font-size:8px;color:#4a90d9;text-align:center;line-height:1.3">${planilla.empresa.razonSocial}<br>RUC ${planilla.empresa.ruc}</div>
            <div class="firma-line"><div style="font-weight:bold;font-size:10px">${planilla.empresa.representante || 'REPRESENTANTE LEGAL'}</div><div style="font-size:9px;color:#666">Gerente General<br>${planilla.empresa.razonSocial}</div></div>
          </div>
          <div class="huella">[ Huella ]</div>
          <div class="firma-box">
            <div style="height:40px"></div>
            <div class="firma-line"><div style="font-weight:bold;font-size:10px">${t.apellidoPaterno} ${t.apellidoMaterno} ${t.nombres}</div><div style="font-size:9px;color:#666">Trabajador<br>DNI: ${t.dni}</div></div>
          </div>
        </div>
        <div class="sello">Boleta generada por Agente Planillero Peru · ${new Date().toLocaleDateString('es-PE')}<br>Conforme al Art. 49 D.S. 001-97-TR (TUO LPCL)</div>
      </div>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
  }

  const fmt = (n: number) => `S/ ${n.toFixed(2)}`;
  const hoy = new Date().toISOString().slice(0, 7);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Planillas Generadas</h2>
          <p className="text-sm text-muted-foreground">{planillas.length} planilla(s) en el sistema</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> Generar Planilla</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? <div className="text-center py-8 text-muted-foreground">Cargando...</div> :
            planillas.length === 0 ? <div className="text-center py-12 text-muted-foreground">
              <FileText className="mx-auto mb-3 h-10 w-10 opacity-30" /> No hay planillas generadas.
            </div> :
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Periodo</TableHead>
                  <TableHead>Régimen</TableHead>
                  <TableHead className="text-right">Trabajadores</TableHead>
                  <TableHead className="text-right">Total Ingresos</TableHead>
                  <TableHead className="text-right">Total Neto</TableHead>
                  <TableHead className="text-right">Costo Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {planillas.map(p => {
                  const totalIng = p.detalles.reduce((a, d) => a + d.totalIngresos, 0);
                  const totalNeto = p.detalles.reduce((a, d) => a + d.netoPagar, 0);
                  const totalCosto = p.detalles.reduce((a, d) => a + d.totalIngresos + d.essalud + d.senati, 0);
                  return (
                    <TableRow key={p.id} className="cursor-pointer hover:bg-muted/50" onClick={() => verDetalle(p)}>
                      <TableCell className="font-medium">{p.empresa.razonSocial}</TableCell>
                      <TableCell><Badge variant="outline">{p.periodo}</Badge></TableCell>
                      <TableCell className="text-xs">{REGIMENES_INFO[p.regimen as keyof typeof REGIMENES_INFO]?.label}</TableCell>
                      <TableCell className="text-right">{p.detalles.length}</TableCell>
                      <TableCell className="text-right">{fmt(totalIng)}</TableCell>
                      <TableCell className="text-right font-medium">{fmt(totalNeto)}</TableCell>
                      <TableCell className="text-right">{fmt(totalCosto)}</TableCell>
                      <TableCell><Badge variant={p.estado === 'cerrada' ? 'default' : 'secondary'} className="text-xs">{p.estado}</Badge></TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <Button size="sm" variant="ghost" onClick={() => del(p.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          }
        </CardContent>
      </Card>

      {/* Dialog: Detalle de planilla */}
      <Dialog open={!!detalle} onOpenChange={(v) => !v && setDetalle(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Detalle de Planilla</DialogTitle>
            <DialogDescription>
              {detalle?.empresa.razonSocial} — Periodo {detalle?.periodo} · {REGIMENES_INFO[detalle?.regimen as keyof typeof REGIMENES_INFO]?.label}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 -mx-6 px-6">
            {detalle && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Trabajador</TableHead>
                    <TableHead className="text-right">Ingresos</TableHead>
                    <TableHead className="text-right">Descuentos</TableHead>
                    <TableHead className="text-right">EsSalud</TableHead>
                    <TableHead className="text-right">Neto</TableHead>
                    <TableHead className="text-right">Boleta</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detalle.detalles.map(d => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium text-sm">
                        {d.trabajador.apellidoPaterno} {d.trabajador.apellidoMaterno}, {d.trabajador.nombres}
                        <div className="text-xs text-muted-foreground">{d.trabajador.cargo}</div>
                      </TableCell>
                      <TableCell className="text-right text-sm">{fmt(d.totalIngresos)}</TableCell>
                      <TableCell className="text-right text-sm text-red-600">{fmt(d.totalDescuentos)}</TableCell>
                      <TableCell className="text-right text-sm text-amber-700">{fmt(d.essalud)}</TableCell>
                      <TableCell className="text-right text-sm font-bold text-emerald-700">{fmt(d.netoPagar)}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => imprimirBoleta(d, detalle)}>
                          <Printer className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
          {detalle && (
            <DialogFooter className="border-t pt-4">
              <div className="flex w-full justify-between items-center text-sm">
                <div className="flex gap-4">
                  <div>
                    <span className="text-muted-foreground">Total neto: </span>
                    <span className="font-bold text-emerald-700">{fmt(detalle.detalles.reduce((a, d) => a + d.netoPagar, 0))}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Costo total: </span>
                    <span className="font-bold">{fmt(detalle.detalles.reduce((a, d) => a + d.totalIngresos + d.essalud + d.senati, 0))}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => {
                    window.open(`/api/exportar-planilla?planillaId=${detalle.id}`, '_blank');
                  }}>
                    <FileSpreadsheet className="mr-1 h-3 w-3" /> Exportar Excel
                  </Button>
                </div>
              </div>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog: Nueva planilla */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generar Nueva Planilla</DialogTitle>
            <DialogDescription>El sistema calculará automáticamente los haberes, descuentos y aportaciones de todos los trabajadores activos.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Empresa</Label>
              <Select value={form.empresaId} onValueChange={(v) => setForm({ ...form, empresaId: v })}>
                <SelectTrigger><SelectValue placeholder="Selecciona empresa" /></SelectTrigger>
                <SelectContent>
                  {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.razonSocial} ({e.regimen})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Periodo (YYYY-MM)</Label>
              <Input
                type="text"
                placeholder="2026-10"
                pattern="\d{4}-\d{2}"
                value={form.periodo}
                onChange={e => setForm({ ...form, periodo: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">Formato: año-mes, ej. 2026-10</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={generar}>Generar Planilla</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
