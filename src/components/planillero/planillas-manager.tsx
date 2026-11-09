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
import { FileText, Plus, Trash2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO } from '@/lib/payroll-engine';

interface Planilla {
  id: string;
  periodo: string;
  regimen: string;
  estado: string;
  empresa: { razonSocial: string; ruc: string };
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
    const res = await fetch('/api/planillas');
    const data = await res.json();
    setPlanillas(data);
    setLoading(false);
  }
  async function loadEmpresas() {
    const res = await fetch('/api/empresas');
    setEmpresas(await res.json());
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
    const win = window.open('', '', 'width=800,height=900');
    if (!win) return;
    const t = detalle.trabajador;
    win.document.write(`
      <html><head><title>Boleta de Pago ${t.apellidoPaterno} ${t.nombres}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px;color:#222}
        h1{text-align:center;font-size:18px;margin:0 0 5px}
        h2{text-align:center;font-size:14px;font-weight:normal;margin:0 0 20px;color:#666}
        .info{display:flex;justify-content:space-between;margin-bottom:15px;font-size:12px}
        table{width:100%;border-collapse:collapse;margin:10px 0}
        th,td{padding:8px;text-align:left;border-bottom:1px solid #eee;font-size:12px}
        th{background:#f5f5f5}
        .totales{margin-top:20px;background:#f9f9f9;padding:15px;border-radius:5px}
        .totales div{display:flex;justify-content:space-between;margin:5px 0;font-size:13px}
        .neto{font-weight:bold;font-size:16px;color:#0a7d28;border-top:2px solid #0a7d28;padding-top:10px;margin-top:10px}
      </style></head><body>
      <h1>BOLETA DE PAGO</h1>
      <h2>${planilla.empresa.razonSocial} - RUC ${planilla.empresa.ruc}</h2>
      <div class="info">
        <div>Periodo: <strong>${planilla.periodo}</strong></div>
        <div>Régimen: ${REGIMENES_INFO[planilla.regimen as keyof typeof REGIMENES_INFO]?.label}</div>
      </div>
      <div class="info">
        <div>Trabajador: <strong>${t.apellidoPaterno} ${t.apellidoMaterno}, ${t.nombres}</strong></div>
        <div>DNI: ${t.dni}</div>
      </div>
      <div class="info">
        <div>Cargo: ${t.cargo || '-'}</div>
        <div>Días laborados: ${detalle.diasLaborados}</div>
      </div>
      <h3 style="font-size:13px;margin-top:20px">INGRESOS</h3>
      <table>
        <tr><th>Concepto</th><th style="text-align:right">Monto (S/)</th></tr>
        <tr><td>Remuneración básica</td><td style="text-align:right">${detalle.remuneracionBasica.toFixed(2)}</td></tr>
        ${detalle.asignacionFamiliar > 0 ? `<tr><td>Asignación familiar</td><td style="text-align:right">${detalle.asignacionFamiliar.toFixed(2)}</td></tr>` : ''}
        ${detalle.horasExtrasMonto > 0 ? `<tr><td>Horas extras</td><td style="text-align:right">${detalle.horasExtrasMonto.toFixed(2)}</td></tr>` : ''}
        ${detalle.bonificaciones > 0 ? `<tr><td>Bonificaciones</td><td style="text-align:right">${detalle.bonificaciones.toFixed(2)}</td></tr>` : ''}
        <tr style="font-weight:bold;background:#f0f0f0"><td>TOTAL INGRESOS</td><td style="text-align:right">${detalle.totalIngresos.toFixed(2)}</td></tr>
      </table>
      <h3 style="font-size:13px;margin-top:20px">DESCUENTOS</h3>
      <table>
        <tr><th>Concepto</th><th style="text-align:right">Monto (S/)</th></tr>
        ${detalle.onp > 0 ? `<tr><td>ONP (13%)</td><td style="text-align:right">${detalle.onp.toFixed(2)}</td></tr>` : ''}
        ${detalle.afpAporte > 0 ? `<tr><td>AFP Aporte (10%)</td><td style="text-align:right">${detalle.afpAporte.toFixed(2)}</td></tr>` : ''}
        ${detalle.afpPrima > 0 ? `<tr><td>AFP Prima (1.77%)</td><td style="text-align:right">${detalle.afpPrima.toFixed(2)}</td></tr>` : ''}
        ${detalle.afpComision > 0 ? `<tr><td>AFP Comisión</td><td style="text-align:right">${detalle.afpComision.toFixed(2)}</td></tr>` : ''}
        ${detalle.retencion5ta > 0 ? `<tr><td>Retención 5ta categoría</td><td style="text-align:right">${detalle.retencion5ta.toFixed(2)}</td></tr>` : ''}
        <tr style="font-weight:bold;background:#f0f0f0"><td>TOTAL DESCUENTOS</td><td style="text-align:right">${detalle.totalDescuentos.toFixed(2)}</td></tr>
      </table>
      <div class="totales">
        <div><span>Total Ingresos</span><span>S/ ${detalle.totalIngresos.toFixed(2)}</span></div>
        <div><span>(-) Total Descuentos</span><span>S/ ${detalle.totalDescuentos.toFixed(2)}</span></div>
        <div class="neto"><span>NETO A PAGAR</span><span>S/ ${detalle.netoPagar.toFixed(2)}</span></div>
      </div>
      <p style="text-align:center;margin-top:40px;font-size:11px;color:#999">
        Documento generado por Agente Planillero Perú
      </p>
      </body></html>
    `);
    win.document.close();
    win.print();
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
              <div className="flex w-full justify-between text-sm">
                <div>
                  <span className="text-muted-foreground">Total neto: </span>
                  <span className="font-bold text-emerald-700">{fmt(detalle.detalles.reduce((a, d) => a + d.netoPagar, 0))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Costo total empleador: </span>
                  <span className="font-bold">{fmt(detalle.detalles.reduce((a, d) => a + d.totalIngresos + d.essalud + d.senati, 0))}</span>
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
