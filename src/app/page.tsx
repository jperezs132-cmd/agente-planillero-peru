'use client';

import { useState } from 'react';
import { LayoutDashboard, Building2, Users, FileText, Calculator, BookOpen, Calendar, Gift, FileSpreadsheet, Menu, X, ShieldCheck, TableIcon, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dashboard } from '@/components/planillero/dashboard';
import { EmpresasManager } from '@/components/planillero/empresas-manager';
import { TrabajadoresManager } from '@/components/planillero/trabajadores-manager';
import { PlanillasManager } from '@/components/planillero/planillas-manager';
import { CalculadoraPlanilla } from '@/components/planillero/calculadora-planilla';
import { CuadroCalculos } from '@/components/planillero/cuadro-calculos';
import { PlanillaMultiRegimen } from '@/components/planillero/planilla-multi-regimen';
import { NormasLaborales } from '@/components/planillero/normas-laborales';
import { CalendarioTributario } from '@/components/planillero/calendario-tributario';
import { BeneficiosSociales } from '@/components/planillero/beneficios-sociales';
import { TRegistroPlame } from '@/components/planillero/tregistro-plame';
import { Verificadores } from '@/components/planillero/verificadores';

type Seccion = 'dashboard' | 'empresas' | 'trabajadores' | 'planillas' | 'calculadora' | 'cuadro' | 'multiregimen' | 'beneficios' | 'tregistro' | 'normas' | 'calendario' | 'verificadores';

const NAV: Array<{ id: Seccion; label: string; icon: any; group: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Principal' },
  { id: 'multiregimen', label: 'Planilla Multi-Régimen', icon: Layers, group: 'Principal' },
  { id: 'empresas', label: 'Empresas', icon: Building2, group: 'Gestión' },
  { id: 'trabajadores', label: 'Trabajadores', icon: Users, group: 'Gestión' },
  { id: 'planillas', label: 'Planillas', icon: FileText, group: 'Gestión' },
  { id: 'calculadora', label: 'Calculadora', icon: Calculator, group: 'Herramientas' },
  { id: 'cuadro', label: 'Cuadro de Cálculos', icon: TableIcon, group: 'Herramientas' },
  { id: 'beneficios', label: 'Beneficios Sociales', icon: Gift, group: 'Herramientas' },
  { id: 'verificadores', label: 'Verificadores DNI/Banco', icon: ShieldCheck, group: 'Herramientas' },
  { id: 'tregistro', label: 'T-REGISTRO / PLAME', icon: FileSpreadsheet, group: 'Herramientas' },
  { id: 'normas', label: 'Normas Laborales', icon: BookOpen, group: 'Referencia' },
  { id: 'calendario', label: 'Calendario Tributario', icon: Calendar, group: 'Referencia' },
];

export default function Home() {
  const [seccion, setSeccion] = useState<Seccion>('dashboard');
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const grupos = Array.from(new Set(NAV.map(n => n.group)));

  function navegar(s: Seccion) {
    setSeccion(s);
    setSidebarOpen(false);
  }

  function gestionarEmpresa(id: string) {
    setEmpresaSeleccionada(id);
    setSeccion('trabajadores');
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center px-4 gap-3">
          <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2 flex-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              AP
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold leading-tight truncate">Agente Planillero Perú</h1>
              <p className="text-xs text-muted-foreground leading-tight hidden sm:block">
                Sistema integral de planillas · 6 regímenes laborales
              </p>
            </div>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex text-xs">2026</Badge>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}
        <aside className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          fixed md:sticky top-14 left-0 z-30
          w-60 shrink-0 border-r bg-background
          h-[calc(100vh-3.5rem)] overflow-y-auto
          transition-transform
        `}>
          <nav className="p-3 space-y-4">
            {grupos.map(grupo => (
              <div key={grupo}>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-1.5">
                  {grupo}
                </div>
                <div className="space-y-0.5">
                  {NAV.filter(n => n.group === grupo).map(item => {
                    const Icon = item.icon;
                    const active = seccion === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navegar(item.id)}
                        className={`
                          w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors
                          ${active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}
                        `}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
          <div className="p-3 mt-4 border-t text-xs text-muted-foreground space-y-1">
            <div className="font-semibold">Tasas vigentes 2026</div>
            <div>RMV: S/ 1,230.00 (oct 26)</div>
            <div>UIT: S/ 5,500.00 (DS 301-2025-EF)</div>
            <div>ONP: 13% · AFP: 12.84%-13.06%</div>
            <div>AFP Prima: 1.37% (Ley 32123)</div>
            <div>EsSalud: 9% (4% agrario)</div>
            <div>Rem. máx. asegurable: S/ 12,732.70</div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {seccion === 'dashboard' && <Dashboard />}
            {seccion === 'multiregimen' && <PlanillaMultiRegimen />}
            {seccion === 'empresas' && <EmpresasManager onSelectEmpresa={gestionarEmpresa} />}
            {seccion === 'trabajadores' && (
              empresaSeleccionada ? (
                <TrabajadoresManager empresaId={empresaSeleccionada} onBack={() => { setEmpresaSeleccionada(null); setSeccion('empresas'); }} />
              ) : (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold">Trabajadores</h2>
                    <p className="text-sm text-muted-foreground">Selecciona una empresa para gestionar sus trabajadores</p>
                  </div>
                  <Button onClick={() => setSeccion('empresas')}>
                    <Building2 className="mr-2 h-4 w-4" /> Ir a Empresas
                  </Button>
                </div>
              )
            )}
            {seccion === 'planillas' && <PlanillasManager />}
            {seccion === 'calculadora' && <CalculadoraPlanilla />}
            {seccion === 'cuadro' && <CuadroCalculos />}
            {seccion === 'beneficios' && <BeneficiosSociales />}
            {seccion === 'verificadores' && <Verificadores />}
            {seccion === 'tregistro' && <TRegistroPlame />}
            {seccion === 'normas' && <NormasLaborales />}
            {seccion === 'calendario' && <CalendarioTributario />}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="px-4 py-3 text-xs text-muted-foreground text-center">
          Agente Planillero Perú · Sistema de gestión de planillas con 6 regímenes laborales · Datos basados en normativa SUNAT/MTPE vigente nov 2026 (RMV S/ 1,230 · UIT S/ 5,500)
        </div>
      </footer>
    </div>
  );
}
