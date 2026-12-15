'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Users, Wallet, DollarSign, Calendar } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';
import { apiFetchArray } from '@/lib/api-fetch';

interface HistorialData {
  planillas: Array<{
    periodo: string;
    empresa: string;
    totalIngresos: number;
    netoPagar: number;
    essalud: number;
    costoTotal: number;
    trabajadores: number;
  }>;
}

export function HistorialComparativo() {
  const [data, setData] = useState<HistorialData['planillas']>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetchArray('/api/planillas')
      .then(planillas => {
        // Aplanar datos
        const items = planillas.flatMap((p: any) =>
          p.detalles.map((d: any) => ({
            periodo: p.periodo,
            empresa: p.empresa.razonSocial,
            totalIngresos: d.totalIngresos,
            netoPagar: d.netoPagar,
            essalud: d.essalud,
            costoTotal: d.totalIngresos + d.essalud + (d.senati || 0),
            trabajadores: 1,
          }))
        );
        // Agrupar por periodo
        const porPeriodo: Record<string, any> = {};
        for (const item of items) {
          if (!porPeriodo[item.periodo]) {
            porPeriodo[item.periodo] = {
              periodo: item.periodo,
              totalIngresos: 0,
              netoPagar: 0,
              essalud: 0,
              costoTotal: 0,
              trabajadores: 0,
            };
          }
          porPeriodo[item.periodo].totalIngresos += item.totalIngresos;
          porPeriodo[item.periodo].netoPagar += item.netoPagar;
          porPeriodo[item.periodo].essalud += item.essalud;
          porPeriodo[item.periodo].costoTotal += item.costoTotal;
          porPeriodo[item.periodo].trabajadores += 1;
        }
        setData(Object.values(porPeriodo).sort((a, b) => a.periodo.localeCompare(b.periodo)));
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-12 text-muted-foreground">Cargando historial...</div>;
  if (data.length === 0) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6" /> Historial Comparativo
          </h2>
          <p className="text-sm text-muted-foreground">Tendencias mensuales de costos laborales</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No hay planillas generadas aún. Genera planillas en el módulo "Planillas" para ver el historial.
          </CardContent>
        </Card>
      </div>
    );
  }

  const ultimo = data[data.length - 1];
  const anterior = data[data.length - 2];
  const variacionCosto = anterior ? ((ultimo.costoTotal - anterior.costoTotal) / anterior.costoTotal) * 100 : 0;
  const variacionTrab = anterior ? ((ultimo.trabajadores - anterior.trabajadores) / anterior.trabajadores) * 100 : 0;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6" /> Historial Comparativo
        </h2>
        <p className="text-sm text-muted-foreground">Tendencias mensuales de costos laborales y headcount</p>
      </div>

      {/* KPIs de tendencia */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase opacity-90">Costo último mes</div>
                <div className="text-xl font-bold">S/ {ultimo.costoTotal.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</div>
                {anterior && (
                  <div className={`text-xs mt-1 flex items-center gap-1 ${variacionCosto >= 0 ? 'text-emerald-100' : 'text-red-200'}`}>
                    {variacionCosto >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {Math.abs(variacionCosto).toFixed(1)}% vs mes anterior
                  </div>
                )}
              </div>
              <Wallet className="h-7 w-7 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase opacity-90">Neto último mes</div>
                <div className="text-xl font-bold">S/ {ultimo.netoPagar.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</div>
                <div className="text-xs opacity-75 mt-1">a trabajadores</div>
              </div>
              <DollarSign className="h-7 w-7 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase opacity-90">Trabajadores</div>
                <div className="text-xl font-bold">{ultimo.trabajadores}</div>
                {anterior && (
                  <div className={`text-xs mt-1 flex items-center gap-1 ${variacionTrab >= 0 ? 'text-purple-100' : 'text-red-200'}`}>
                    {variacionTrab >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {Math.abs(variacionTrab).toFixed(1)}% vs anterior
                  </div>
                )}
              </div>
              <Users className="h-7 w-7 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase opacity-90">EsSalud</div>
                <div className="text-xl font-bold">S/ {ultimo.essalud.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</div>
                <div className="text-xs opacity-75 mt-1">aporte empleador</div>
              </div>
              <Wallet className="h-7 w-7 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de evolución de costos */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50">
          <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
            <TrendingUp className="h-4 w-4" /> Evolución del Costo Laboral Mensual
          </CardTitle>
          <CardDescription>Costo total empleador vs neto pagado a trabajadores</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorCosto" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0a7d28" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0a7d28" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorNeto" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `S/${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => `S/ ${v.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} />
              <Legend />
              <Area type="monotone" dataKey="costoTotal" name="Costo Total" stroke="#0a7d28" fill="url(#colorCosto)" strokeWidth={2} />
              <Area type="monotone" dataKey="netoPagar" name="Neto Trabajadores" stroke="#3b82f6" fill="url(#colorNeto)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráfico de headcount */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-purple-50 to-fuchsia-50">
          <CardTitle className="text-base flex items-center gap-2 text-purple-800">
            <Users className="h-4 w-4" /> Evolución del Headcount
          </CardTitle>
          <CardDescription>Número de trabajadores por periodo</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="trabajadores" name="Trabajadores" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tabla comparativa */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tabla Comparativa Mensual</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-2 text-xs">Periodo</th>
                  <th className="text-right p-2 text-xs">Trabajadores</th>
                  <th className="text-right p-2 text-xs">Ingresos</th>
                  <th className="text-right p-2 text-xs">Neto</th>
                  <th className="text-right p-2 text-xs">EsSalud</th>
                  <th className="text-right p-2 text-xs">Costo Total</th>
                  <th className="text-right p-2 text-xs">Costo/Trab</th>
                </tr>
              </thead>
              <tbody>
                {[...data].reverse().map((d, i) => (
                  <tr key={i} className="border-b hover:bg-muted/30">
                    <td className="p-2 font-mono">{d.periodo}</td>
                    <td className="p-2 text-right">{d.trabajadores}</td>
                    <td className="p-2 text-right font-mono">S/ {d.totalIngresos.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td>
                    <td className="p-2 text-right font-mono">S/ {d.netoPagar.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td>
                    <td className="p-2 text-right font-mono">S/ {d.essalud.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td>
                    <td className="p-2 text-right font-mono font-bold text-emerald-700">S/ {d.costoTotal.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td>
                    <td className="p-2 text-right font-mono">S/ {(d.costoTotal / d.trabajadores).toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
