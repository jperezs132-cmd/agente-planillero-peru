'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Settings, RefreshCw, Save, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface Parametro {
  id: string;
  clave: string;
  valor: string;
  descripcion: string | null;
  categoria: string;
  fuente: string | null;
  fechaVigencia: string;
  updatedAt: string;
}

const CATEGORIAS = [
  { value: 'remuneracion', label: 'Remuneración', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'pensiones', label: 'Pensiones (ONP/AFP)', color: 'bg-blue-100 text-blue-800' },
  { value: 'empleador', label: 'Aportes Empleador', color: 'bg-amber-100 text-amber-800' },
  { value: 'jornada', label: 'Jornada', color: 'bg-purple-100 text-purple-800' },
  { value: 'impuestos', label: 'Impuestos (IR)', color: 'bg-red-100 text-red-800' },
];

export function Configuracion() {
  const [parametros, setParametros] = useState<Parametro[]>([]);
  const [loading, setLoading] = useState(true);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/parametros');
    const data = await res.json();
    setParametros(data);
    const edits: Record<string, string> = {};
    data.forEach((p: Parametro) => { edits[p.clave] = p.valor; });
    setEditValues(edits);
    setLoading(false);
  }

  async function guardar(clave: string) {
    setSaving(clave);
    try {
      const res = await fetch('/api/parametros', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, valor: editValues[clave] }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Parámetro ${clave} actualizado`);
      await load();
    } catch {
      toast.error('Error al guardar');
    } finally {
      setSaving(null);
    }
  }

  async function resetear() {
    if (!confirm('¿Restaurar todos los parámetros a sus valores por defecto vigentes 2026?')) return;
    try {
      const res = await fetch('/api/parametros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      });
      if (!res.ok) throw new Error();
      toast.success('Parámetros restaurados a valores por defecto');
      await load();
    } catch {
      toast.error('Error al restaurar');
    }
  }

  function diasDesdeVigencia(fechaVigencia: string): number {
    const f = new Date(fechaVigencia);
    const hoy = new Date();
    return Math.floor((hoy.getTime() - f.getTime()) / (1000 * 60 * 60 * 24));
  }

  function formatValor(valor: string, clave: string): string {
    const num = parseFloat(valor);
    if (isNaN(num)) return valor;
    if (clave.startsWith('AFP_') || clave.startsWith('ONP') || clave.startsWith('ESSALUD') || clave.startsWith('SENATI') || clave.startsWith('CONAFOVICER') || clave.startsWith('SCTR') || clave.startsWith('APORTE_MINERO') || clave.startsWith('IR_')) {
      if (num < 1) return `${(num * 100).toFixed(2)}%`;
    }
    if (clave === 'RMV' || clave === 'UIT' || clave === 'ASIGNACION_FAMILIAR' || clave === 'RMV_DIARIA' || clave === 'REM_MAX_ASEGURABLE' || clave === 'VIDA_LEY') {
      return `S/ ${num.toFixed(2)}`;
    }
    return valor;
  }

  const parametrosDesactualizados = parametros.filter(p => diasDesdeVigencia(p.fechaVigencia) > 180);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6" /> Configuración de Tasas
          </h2>
          <p className="text-sm text-muted-foreground">Mantén todas las tasas actualizadas — los cambios se reflejan en toda la planilla</p>
        </div>
        <Button variant="outline" onClick={resetear}>
          <RefreshCw className="mr-2 h-4 w-4" /> Restaurar valores 2026
        </Button>
      </div>

      {/* Alerta de desactualización */}
      {parametrosDesactualizados.length > 0 && (
        <Alert className="border-amber-300 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-700" />
          <AlertTitle className="text-amber-800">Parámetros potencialmente desactualizados</AlertTitle>
          <AlertDescription className="text-xs text-amber-700">
            {parametrosDesactualizados.length} parámetro(s) no se han actualizado en más de 6 meses.
            Verifica que las tasas sigan vigentes según la normativa SUNAT/SBS/MTPE.
          </AlertDescription>
        </Alert>
      )}

      {/* Resumen de vigencia */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
          <CardContent className="p-3 text-center">
            <CheckCircle2 className="mx-auto h-5 w-5 mb-1" />
            <div className="text-xl font-bold">{parametros.length}</div>
            <div className="text-[10px] opacity-90">Total parámetros</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
          <CardContent className="p-3 text-center">
            <Clock className="mx-auto h-5 w-5 mb-1" />
            <div className="text-xl font-bold">{CATEGORIAS.length}</div>
            <div className="text-[10px] opacity-90">Categorías</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <CardContent className="p-3 text-center">
            <AlertTriangle className="mx-auto h-5 w-5 mb-1" />
            <div className="text-xl font-bold">{parametrosDesactualizados.length}</div>
            <div className="text-[10px] opacity-90">Por revisar</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-0">
          <CardContent className="p-3 text-center">
            <Clock className="mx-auto h-5 w-5 mb-1" />
            <div className="text-xs font-bold mt-1">
              {parametros.length > 0
                ? new Date(Math.max(...parametros.map(p => new Date(p.updatedAt).getTime()))).toLocaleDateString('es-PE')
                : '-'}
            </div>
            <div className="text-[10px] opacity-90">Última actualización</div>
          </CardContent>
        </Card>
      </div>

      {/* Parámetros por categoría */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Cargando parámetros...</div>
      ) : (
        CATEGORIAS.map(cat => {
          const params = parametros.filter(p => p.categoria === cat.value);
          if (params.length === 0) return null;
          return (
            <Card key={cat.value}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Badge className={cat.color}>{cat.label}</Badge>
                  <span className="text-xs text-muted-foreground">{params.length} parámetro(s)</span>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {params.map(p => {
                    const diasVigencia = diasDesdeVigencia(p.fechaVigencia);
                    const desactualizado = diasVigencia > 180;
                    return (
                      <div key={p.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/30">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium">{p.descripcion || p.clave}</div>
                          <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                            <span className="font-mono">{p.clave}</span>
                            {p.fuente && <span>· {p.fuente}</span>}
                            <span className={desactualizado ? 'text-amber-600 font-medium' : ''}>
                              · vigente: {new Date(p.fechaVigencia).toLocaleDateString('es-PE')}
                              {desactualizado && ' ⚠'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="text"
                            className="h-8 w-24 text-xs text-right font-mono"
                            value={editValues[p.clave] ?? p.valor}
                            onChange={e => setEditValues({ ...editValues, [p.clave]: e.target.value })}
                          />
                          <span className="text-xs text-muted-foreground w-16 text-right">
                            {formatValor(editValues[p.clave] ?? p.valor, p.clave)}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2"
                            disabled={saving === p.clave || editValues[p.clave] === p.valor}
                            onClick={() => guardar(p.clave)}
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })
      )}

      {/* Nota informativa */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4 text-xs">
          <div className="font-semibold text-blue-900 mb-1">¿Cómo funciona?</div>
          <p className="text-blue-700">
            Los parámetros aquí configurados se usan automáticamente en todos los cálculos del sistema:
            calculadora, cuadro de cálculos, planilla multi-régimen, liquidación por cese, boletas de pago,
            y exportaciones. Cuando actualices una tasa (ej: RMV sube a S/ 1,500), todos los cálculos se
            recalculan automáticamente con el nuevo valor. La <strong>fecha de vigencia</strong> te ayuda
            a controlar cuándo fue la última revisión — si pasa más de 6 meses sin actualizar, aparecerá
            una alerta amarilla recomendando verificar contra la fuente oficial (SUNAT, SBS, MTPE).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
