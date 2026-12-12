'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  const [error, setError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => {
        if (r.status === 401) {
          // Sesión inválida — redirigir a login
          window.location.href = '/login';
          return;
        }
        if (!r.ok) {
          throw new Error('Error al cargar datos');
        }
        return r.json();
      })
      .then(d => { if (d) setData(d); })
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <div className="text-center py-12 space-y-2">
        <p className="text-muted-foreground">No se pudieron cargar los datos del dashboard.</p>
        <p className="text-xs text-muted-foreground">Verifica que tienes permisos. Si el problema persiste, cierra sesión y vuelve a entrar.</p>
      </div>
    );
  }

  if (!data) return <div className="text-center py-12 text-muted-foreground">Cargando dashboard...</div>;

  const REGIMEN_LABELS_CORTOS: Record<string, string> = {
    general728: 'General',
    agrario: 'Agrario',
    construccion: 'Constr. Civil',
    cas: 'CAS',
    microempresa: 'Microempresa',
    jornal: 'Jornal',
  };

  const empresasData = (data.empresasPorRegimen || []).map(e => ({
    name: REGIMEN_LABELS_CORTOS[e.regimen] || e.regimen,
    value: e._count,
  }));

  const trabajadoresData = Object.entries(data.trabPorRegimen || {}).map(([r, count]) => ({
    regimen: REGIMEN_LABELS_CORTOS[r] || r,
    trabajadores: count,
  }));

  return (
    <div className="space-y-6">
      {/* Header con gradiente */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold">Dashboard</h2>
            <p className="text-emerald-100 text-sm mt-1">Resumen general del sistema de planillas</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-100">Periodo activo</div>
              <div className="text-sm font-bold">2026-10</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs con gradientes */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-100">Empresas</div>
                <div className="text-3xl font-bold mt-1">{data.empresas}</div>
                <div className="text-[10px] text-emerald-100 mt-1">registradas</div>
              </div>
              <div className="rounded-xl bg-white/20 p-2.5">
                <Building2 className="h-7 w-7" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-blue-100">Trabajadores</div>
                <div className="text-3xl font-bold mt-1">{data.trabajadores}</div>
                <div className="text-[10px] text-blue-100 mt-1">activos</div>
              </div>
              <div className="rounded-xl bg-white/20 p-2.5">
                <Users className="h-7 w-7" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-purple-100">Planillas</div>
                <div className="text-3xl font-bold mt-1">{data.planillas}</div>
                <div className="text-[10px] text-purple-100 mt-1">generadas</div>
              </div>
              <div className="rounded-xl bg-white/20 p-2.5">
                <FileText className="h-7 w-7" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-amber-100">Normas</div>
                <div className="text-3xl font-bold mt-1">{data.normas}</div>
                <div className="text-[10px] text-amber-100 mt-1">laborales</div>
              </div>
              <div className="rounded-xl bg-white/20 p-2.5">
                <BookOpen className="h-7 w-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Costos con diseño mejorado */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-2 border-emerald-200 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 shadow-md">
                <Wallet className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Costo Total Planillas</div>
                <div className="text-3xl font-bold text-emerald-700 mt-1">
                  S/ {data.costoTotalPlanillas.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Ingresos + aportes empleador</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-blue-200 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 shadow-md">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Neto Pagado a Trabajadores</div>
                <div className="text-3xl font-bold text-blue-700 mt-1">
                  S/ {data.netoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Después de descuentos</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-lg">
            <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
              <Building2 className="h-4 w-4" /> Empresas por Régimen
            </CardTitle>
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

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
            <CardTitle className="text-base flex items-center gap-2 text-blue-800">
              <Users className="h-4 w-4" /> Trabajadores por Régimen
            </CardTitle>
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
