'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Calculator, FileText, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { REGIMENES_INFO, type Regimen } from '@/lib/payroll-engine';

interface Resultado {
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

export function CalculadoraPlanilla() {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      regimen: 'general728' as Regimen,
      remuneracionMensual: 3000,
      diasLaborados: 30,
      horasExtras25: 0,
      horasExtras35: 0,
      horasExtras100: 0,
      sistemaPension: 'afp',
      afp: 'Habitat',
      tieneAsignacionFamiliar: false,
      otrosHaberes: 0,
      otrosDescuentos: 0,
      bonificacionUnificada: 0,
      bonoCierreFaena: false,
      esIndustrial: false,
    },
  });

  const regimen = watch('regimen');
  const sistemaPension = watch('sistemaPension');

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/calculo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Error en el cálculo');
      const result = await res.json();
      setResultado(result);
      toast.success('Cálculo realizado correctamente');
    } catch (e) {
      toast.error('No se pudo calcular. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (n: number) => `S/ ${n.toFixed(2)}`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Datos del Trabajador
          </CardTitle>
          <CardDescription>Ingresa los datos para calcular la planilla mensual</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Régimen Laboral</Label>
              <Select value={regimen} onValueChange={(v) => setValue('regimen', v as Regimen)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{REGIMENES_INFO[regimen as Regimen]?.descripcion}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="rem">Remuneración Mensual (S/)</Label>
                <Input id="rem" type="number" step="0.01" {...register('remuneracionMensual', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dias">Días Laborados</Label>
                <Input id="dias" type="number" {...register('diasLaborados', { valueAsNumber: true })} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Horas Extras 25%</Label>
                <Input type="number" step="0.5" {...register('horasExtras25', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Horas Extras 35%</Label>
                <Input type="number" step="0.5" {...register('horasExtras35', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Horas Extras 100%</Label>
                <Input type="number" step="0.5" {...register('horasExtras100', { valueAsNumber: true })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Sistema de Pensiones</Label>
                <Select value={sistemaPension} onValueChange={(v) => setValue('sistemaPension', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="afp">AFP</SelectItem>
                    <SelectItem value="onp">ONP</SelectItem>
                    <SelectItem value="ninguno">Ninguno</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {sistemaPension === 'afp' && (
                <div className="space-y-2">
                  <Label>AFP</Label>
                  <Select defaultValue="Habitat" onValueChange={(v) => setValue('afp', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Integra">Integra (1.55%)</SelectItem>
                      <SelectItem value="Habitat">Habitat (1.47%)</SelectItem>
                      <SelectItem value="Prima">Prima (1.60%)</SelectItem>
                      <SelectItem value="Profuturo">Profuturo (1.69%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-md border p-3 bg-muted/30">
              <div className="flex items-center justify-between">
                <Label htmlFor="asig" className="text-sm">Asignación Familiar (hijo menor)</Label>
                <Switch id="asig" {...register('tieneAsignacionFamiliar')} />
              </div>
              {regimen === 'agrario' && (
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Bono por cierre de faena (agrario)</Label>
                  <Switch {...register('bonoCierreFaena')} />
                </div>
              )}
              {regimen === 'construccion' && (
                <div className="space-y-2">
                  <Label className="text-sm">Bonificación Unificada (BUC) S/</Label>
                  <Input type="number" step="0.01" {...register('bonificacionUnificada', { valueAsNumber: true })} />
                </div>
              )}
              <div className="flex items-center justify-between">
                <Label className="text-sm">Empresa Industrial (aplica SENATI)</Label>
                <Switch {...register('esIndustrial')} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Otros Haberes (S/)</Label>
                <Input type="number" step="0.01" {...register('otrosHaberes', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Otros Descuentos (S/)</Label>
                <Input type="number" step="0.01" {...register('otrosDescuentos', { valueAsNumber: true })} />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Calculando...' : 'Calcular Planilla'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Resultado del Cálculo
          </CardTitle>
          <CardDescription>Detalle de haberes, descuentos, aportaciones y neto a pagar</CardDescription>
        </CardHeader>
        <CardContent>
          {!resultado ? (
            <div className="flex h-64 items-center justify-center text-center text-sm text-muted-foreground">
              <div>
                <Calculator className="mx-auto mb-3 h-10 w-10 opacity-30" />
                Completa el formulario y presiona "Calcular Planilla" para ver el resultado detallado.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* INGRESOS */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <TrendingUp className="h-4 w-4" /> INGRESOS
                </div>
                <div className="space-y-1 text-sm">
                  <Row label="Remuneración básica" value={fmt(resultado.remuneracionBasica)} />
                  {resultado.asignacionFamiliar > 0 && <Row label="Asignación familiar" value={fmt(resultado.asignacionFamiliar)} />}
                  {resultado.horasExtrasMonto > 0 && <Row label="Horas extras" value={fmt(resultado.horasExtrasMonto)} />}
                  {resultado.bonificaciones > 0 && <Row label="Bonificaciones" value={fmt(resultado.bonificaciones)} />}
                  <Separator className="my-2" />
                  <Row label="TOTAL INGRESOS" value={fmt(resultado.totalIngresos)} strong />
                </div>
              </div>

              {/* DESCUENTOS */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-700">
                  <TrendingDown className="h-4 w-4" /> DESCUENTOS AL TRABAJADOR
                </div>
                <div className="space-y-1 text-sm">
                  {resultado.onp > 0 && <Row label="ONP (13%)" value={fmt(resultado.onp)} />}
                  {resultado.afpTotal > 0 && (
                    <>
                      <Row label="AFP Aporte (10%)" value={fmt(resultado.afpAporte)} />
                      <Row label="AFP Prima (1.37%)" value={fmt(resultado.afpPrima)} />
                      <Row label="AFP Comisión" value={fmt(resultado.afpComision)} />
                    </>
                  )}
                  {resultado.retencion5ta > 0 && <Row label="Retención 5ta categoría" value={fmt(resultado.retencion5ta)} />}
                  {resultado.otrosDescuentos > 0 && <Row label="Otros descuentos" value={fmt(resultado.otrosDescuentos)} />}
                  <Separator className="my-2" />
                  <Row label="TOTAL DESCUENTOS" value={fmt(resultado.totalDescuentos)} strong />
                </div>
              </div>

              {/* APORTACIONES EMPLEADOR */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
                  <Wallet className="h-4 w-4" /> APORTACIONES DEL EMPLEADOR
                </div>
                <div className="space-y-1 text-sm">
                  <Row label="Essalud" value={fmt(resultado.essalud)} />
                  {resultado.senati > 0 && <Row label="SENATI (0.75%)" value={fmt(resultado.senati)} />}
                  <Separator className="my-2" />
                  <Row label="Total aportaciones empleador" value={fmt(resultado.totalAportacionesEmpleador)} strong />
                </div>
              </div>

              {/* NETO Y COSTO */}
              <div className="rounded-lg bg-primary/10 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">NETO A PAGAR AL TRABAJADOR</span>
                  <span className="text-xl font-bold text-primary">{fmt(resultado.netoPagar)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Costo total empleador</span>
                  <span className="font-semibold">{fmt(resultado.costoTotalEmpleador)}</span>
                </div>
              </div>

              {/* DETALLE DEL CÁLCULO */}
              <details className="text-xs">
                <summary className="cursor-pointer font-semibold">Ver detalle del cálculo paso a paso</summary>
                <ul className="mt-2 space-y-1 text-muted-foreground pl-4">
                  {resultado.detalles.map((d, i) => <li key={i}>• {d}</li>)}
                </ul>
              </details>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'font-bold' : ''}`}>
      <span className={strong ? '' : 'text-muted-foreground'}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
