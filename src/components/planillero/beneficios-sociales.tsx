'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Gift, Calendar, TrendingUp, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO, type Regimen } from '@/lib/payroll-engine';

interface BeneficiosResult {
  cts: number;
  gratificaciones: { monto: number; meses: string } | null;
  vacaciones: number;
  utilidades: number;
  liquidacion: number;
  detalles: string[];
}

export function BeneficiosSociales() {
  const [resultado, setResultado] = useState<BeneficiosResult | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    regimen: 'general728' as Regimen,
    remuneracionMensual: 3000,
    mesesTrabajados: 6,
    diasVacaciones: 30,
    diasCese: 0,
    utilidadesAnuales: 0,
  });

  async function calcular() {
    setLoading(true);
    try {
      const res = await fetch('/api/beneficios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setResultado(await res.json());
      toast.success('Beneficios calculados');
    } catch {
      toast.error('Error al calcular');
    } finally {
      setLoading(false);
    }
  }

  const fmt = (n: number) => `S/ ${n.toFixed(2)}`;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Beneficios Sociales</h2>
        <p className="text-sm text-muted-foreground">Calcula CTS, gratificaciones, vacaciones, utilidades y liquidación por cese según el régimen.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Datos del Trabajador</CardTitle>
            <CardDescription>{REGIMENES_INFO[form.regimen]?.descripcion}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Régimen</Label>
              <Select value={form.regimen} onValueChange={(v) => setForm({ ...form, regimen: v as Regimen })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Remuneración Mensual (S/)</Label>
                <Input type="number" step="0.01" value={form.remuneracionMensual} onChange={e => setForm({ ...form, remuneracionMensual: parseFloat(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Meses Trabajados</Label>
                <Input type="number" value={form.mesesTrabajados} onChange={e => setForm({ ...form, mesesTrabajados: parseInt(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Días de Vacaciones</Label>
                <Input type="number" value={form.diasVacaciones} onChange={e => setForm({ ...form, diasVacaciones: parseInt(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Días desde último CTS</Label>
                <Input type="number" value={form.diasCese} onChange={e => setForm({ ...form, diasCese: parseInt(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Utilidades Anuales Empresa (S/)</Label>
              <Input type="number" step="0.01" value={form.utilidadesAnuales} onChange={e => setForm({ ...form, utilidadesAnuales: parseFloat(e.target.value) })} />
            </div>
            <Button onClick={calcular} className="w-full" disabled={loading}>
              {loading ? 'Calculando...' : 'Calcular Beneficios'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Gift className="h-4 w-4" /> Resultado</CardTitle>
            <CardDescription>Beneficios sociales aplicables al régimen seleccionado</CardDescription>
          </CardHeader>
          <CardContent>
            {!resultado ? (
              <div className="flex h-64 items-center justify-center text-center text-sm text-muted-foreground">
                <div>
                  <Gift className="mx-auto mb-3 h-10 w-10 opacity-30" />
                  Ingresa los datos y presiona "Calcular Beneficios"
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border p-3">
                    <div className="text-xs text-muted-foreground uppercase">CTS</div>
                    <div className="text-lg font-bold">{fmt(resultado.cts)}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <div className="text-xs text-muted-foreground uppercase">Gratificación</div>
                    <div className="text-lg font-bold">
                      {resultado.gratificaciones ? fmt(resultado.gratificaciones.monto) : 'No aplica'}
                    </div>
                    {resultado.gratificaciones && <div className="text-xs text-muted-foreground">{resultado.gratificaciones.meses}</div>}
                  </div>
                  <div className="rounded-lg border p-3">
                    <div className="text-xs text-muted-foreground uppercase">Vacaciones</div>
                    <div className="text-lg font-bold">{fmt(resultado.vacaciones)}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <div className="text-xs text-muted-foreground uppercase">Utilidades</div>
                    <div className="text-lg font-bold">{resultado.utilidades > 0 ? fmt(resultado.utilidades) : 'No aplica'}</div>
                  </div>
                </div>

                {resultado.liquidacion > 0 && (
                  <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      <span className="text-sm font-semibold text-destructive">LIQUIDACIÓN POR CESE</span>
                    </div>
                    <div className="text-2xl font-bold text-destructive">{fmt(resultado.liquidacion)}</div>
                  </div>
                )}

                <Separator />
                <details className="text-xs">
                  <summary className="cursor-pointer font-semibold">Ver detalle del cálculo</summary>
                  <ul className="mt-2 space-y-1 text-muted-foreground pl-4">
                    {resultado.detalles.map((d, i) => <li key={i}>• {d}</li>)}
                  </ul>
                </details>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
