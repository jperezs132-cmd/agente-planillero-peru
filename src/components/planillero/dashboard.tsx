'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, FileText, BookOpen, Wallet, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { REGIMENES_INFO } from '@/lib/payroll-engine';

interface DashboardData {
  empresas: number;
  trabajadores: number;
  planillas: number;
  normas: number;
  empresasPorRegimen: Array<{ regimen: string; _count: number }>;
  trabPorRegimen: Record<string, number>;
  costoTotalPlanillas: number;
  netoTotal: number;
}

const COLORS = ['#0a7d28', '#0891b2', '#d97706', '#7c3aed', '#dc2626', '#475569'];

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="text-center py-12 text-muted-foreground">Cargando dashboard...</div>;

  const REGIMEN_LABELS_CORTOS: Record<string, string> = {
    general728: 'General',
    agrario: 'Agrario',
    construccion: 'Constr. Civil',
    cas: 'CAS',
    microempresa: 'Microempresa',
    jornal: 'Jornal',
  };

  const empresasData = data.empresasPorRegimen.map(e => ({
    name: REGIMEN_LABELS_CORTOS[e.regimen] || e.regimen,
    value: e._count,
  }));

  const trabajadoresData = Object.entries(data.trabPorRegimen).map(([r, count]) => ({
    regimen: REGIMEN_LABELS_CORTOS[r] || r,
    trabajadores: count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Resumen general del sistema de planillas</p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase">Empresas</div>
                <div className="text-2xl font-bold">{data.empresas}</div>
              </div>
              <Building2 className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase">Trabajadores</div>
                <div className="text-2xl font-bold">{data.trabajadores}</div>
              </div>
              <Users className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase">Planillas</div>
                <div className="text-2xl font-bold">{data.planillas}</div>
              </div>
              <FileText className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase">Normas</div>
                <div className="text-2xl font-bold">{data.normas}</div>
              </div>
              <BookOpen className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Costos */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-3">
                <Wallet className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase">Costo Total Planillas</div>
                <div className="text-2xl font-bold">S/ {data.costoTotalPlanillas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-50 p-3">
                <TrendingUp className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase">Neto Pagado a Trabajadores</div>
                <div className="text-2xl font-bold">S/ {data.netoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Empresas por Régimen</CardTitle>
            <CardDescription>Distribución de empresas registradas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={empresasData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={(entry: any) => `${entry.name}: ${entry.value}`}
                  labelLine={false}
                >
                  {empresasData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Trabajadores por Régimen</CardTitle>
            <CardDescription>Distribución de la masa laboral</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trabajadoresData} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="regimen" width={140} tick={{ fontSize: 11 }} interval={0} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Bar dataKey="trabajadores" fill="#0a7d28" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11, fill: '#666' }} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
