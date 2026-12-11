'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LayoutDashboard, Building2, Users, FileText, Calculator, BookOpen, Calendar, Gift, FileSpreadsheet, Menu, X, ShieldCheck, TableIcon, Layers, ChevronRight, Search, CalendarDays, Briefcase, ScrollText, Bell, Settings, LogOut, Loader2, UserCircle, Crown } from 'lucide-react';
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
import { LiquidacionCese } from '@/components/planillero/liquidacion-cese';
import { CertificadoTrabajo } from '@/components/planillero/certificado-trabajo';
import { ImportarExcel } from '@/components/planillero/importar-excel';
import { HistorialComparativo } from '@/components/planillero/historial-comparativo';
import { AlertasInteligentes } from '@/components/planillero/alertas-inteligentes';
import { Configuracion } from '@/components/planillero/configuracion';
import { TasasVigentesPanel } from '@/components/planillero/tasas-vigentes-panel';
import { CommandPalette } from '@/components/planillero/command-palette';

type Seccion = 'dashboard' | 'empresas' | 'trabajadores' | 'planillas' | 'calculadora' | 'cuadro' | 'multiregimen' | 'beneficios' | 'tregistro' | 'normas' | 'calendario' | 'verificadores' | 'liquidacion' | 'certificado' | 'importar' | 'historial' | 'alertas' | 'configuracion';

const NAV: Array<{ id: Seccion; label: string; icon: any; group: string; desc?: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Principal', desc: 'Resumen general' },
  { id: 'multiregimen', label: 'Planilla Multi-Régimen', icon: Layers, group: 'Principal', desc: '5 pestañas especializadas' },
  { id: 'empresas', label: 'Empresas', icon: Building2, group: 'Gestión', desc: 'RUC + razón social' },
  { id: 'trabajadores', label: 'Trabajadores', icon: Users, group: 'Gestión', desc: 'DNI + datos' },
  { id: 'planillas', label: 'Planillas', icon: FileText, group: 'Gestión', desc: 'Generación mensual' },
  { id: 'liquidacion', label: 'Liquidación por Cese', icon: ScrollText, group: 'Gestión', desc: 'Cálculo al despedir' },
  { id: 'certificado', label: 'Certificado de Trabajo', icon: FileText, group: 'Gestión', desc: 'Documento legal PDF' },
  { id: 'calculadora', label: 'Calculadora', icon: Calculator, group: 'Herramientas', desc: 'Cálculo individual' },
  { id: 'cuadro', label: 'Cuadro de Cálculos', icon: TableIcon, group: 'Herramientas', desc: 'Tabla completa' },
  { id: 'beneficios', label: 'Beneficios Sociales', icon: Gift, group: 'Herramientas', desc: 'CTS, gratif, vac' },
  { id: 'verificadores', label: 'Verificadores', icon: ShieldCheck, group: 'Herramientas', desc: 'DNI + banco' },
  { id: 'importar', label: 'Importar Excel', icon: FileSpreadsheet, group: 'Herramientas', desc: 'Carga masiva' },
  { id: 'tregistro', label: 'T-REGISTRO / PLAME', icon: FileSpreadsheet, group: 'Herramientas', desc: 'SUNAT + MTPE' },
  { id: 'alertas', label: 'Alertas Inteligentes', icon: Bell, group: 'Herramientas', desc: 'Notificaciones' },
  { id: 'historial', label: 'Historial Comparativo', icon: Calendar, group: 'Referencia', desc: 'Tendencias mensuales' },
  { id: 'normas', label: 'Normas Laborales', icon: BookOpen, group: 'Referencia', desc: '28 normas vigentes' },
  { id: 'calendario', label: 'Calendario Tributario', icon: Calendar, group: 'Referencia', desc: 'Feriados + vencimientos' },
  { id: 'configuracion', label: 'Configuración Tasas', icon: Settings, group: 'Sistema', desc: 'Mantener actualizado' },
];

const GRUPO_INFO: Record<string, { color: string; bg: string }> = {
  'Principal': { color: 'text-emerald-700', bg: 'bg-emerald-50' },
  'Gestión': { color: 'text-blue-700', bg: 'bg-blue-50' },
  'Herramientas': { color: 'text-purple-700', bg: 'bg-purple-50' },
  'Referencia': { color: 'text-amber-700', bg: 'bg-amber-50' },
  'Sistema': { color: 'text-slate-700', bg: 'bg-slate-100' },
};

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [seccion, setSeccion] = useState<Seccion>('dashboard');
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [periodo, setPeriodo] = useState('2026-10');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const grupos = Array.from(new Set(NAV.map(n => n.group)));
  const currentSection = NAV.find(n => n.id === seccion);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-emerald-50">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-teal-600" />
          <p className="text-sm text-muted-foreground">Cargando Agente Planillero...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 flex flex-col">
      {/* Command Palette */}
      <CommandPalette onNavigate={(s) => navegar(s as Seccion)} />

      {/* Header con gradiente */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 shadow-lg">
        <div className="flex h-16 items-center px-4 gap-3">
          <Button variant="ghost" size="sm" className="md:hidden text-white hover:bg-white/20" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-3 flex-1">
            {/* Logo profesional con icono */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 shadow-md ring-2 ring-white/30">
              <Calculator className="h-5 w-5 text-emerald-700" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold leading-tight truncate text-white">
                Agente Planillero Perú
              </h1>
              <p className="text-xs text-emerald-100 leading-tight hidden sm:block">
                Sistema integral de planillas · 6 regímenes laborales · 12 módulos
              </p>
            </div>
          </div>

          {/* Botón de búsqueda (Command Palette) - dispara Ctrl+K */}
          <button
            onClick={() => {
              const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
              window.dispatchEvent(event);
            }}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs transition-colors border border-white/20"
            title="Buscar (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Buscar módulo...</span>
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono bg-white/20 rounded">⌘K</kbd>
          </button>

          {/* Selector de periodo */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20">
            <CalendarDays className="h-3.5 w-3.5 text-white" />
            <input
              type="month"
              value={periodo}
              onChange={e => setPeriodo(e.target.value)}
              className="bg-transparent border-0 outline-none text-xs text-white cursor-pointer"
              style={{ colorScheme: 'dark' }}
            />
          </div>

          <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 mr-1.5 animate-pulse" />
            Online
          </Badge>

          {/* User info + logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-white/20">
            <div className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-lg bg-white/10">
              <UserCircle className="h-4 w-4 text-white" />
              <div className="text-xs text-white leading-tight">
                <div className="font-medium truncate max-w-[120px]">{session.user?.name || session.user?.email}</div>
                <div className="text-[10px] text-emerald-100">{(session.user as any)?.role === 'super_admin' ? 'Super Admin' : 'Admin Org'}</div>
              </div>
            </div>
            {(session.user as any)?.role === 'super_admin' && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 h-8 gap-1"
                onClick={() => router.push('/admin')}
                title="Panel Super Admin"
              >
                <Crown className="h-4 w-4" />
                <span className="hidden md:inline">Admin</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 h-8 w-8 p-0"
              onClick={() => signOut({ callbackUrl: '/login' })}
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {/* Breadcrumb sutil */}
        <div className="px-4 pb-2 flex items-center gap-1 text-xs text-emerald-100">
          <Briefcase className="h-3 w-3" />
          <span>Inicio</span>
          {currentSection && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span className="font-medium text-white">{currentSection.group}</span>
              <ChevronRight className="h-3 w-3" />
              <span className="font-bold text-white">{currentSection.label}</span>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar overlay mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar mejorado */}
        <aside className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          fixed md:sticky top-0 md:top-20 left-0 z-30
          w-64 shrink-0 bg-white/80 backdrop-blur-sm border-r border-slate-200
          h-screen md:h-[calc(100vh-5rem)] overflow-y-auto
          transition-transform duration-300 ease-out
          shadow-xl md:shadow-none
        `}>
          <nav className="p-3 space-y-5">
            {grupos.map(grupo => {
              const info = GRUPO_INFO[grupo] || GRUPO_INFO['Principal'];
              const items = NAV.filter(n => n.group === grupo);
              return (
                <div key={grupo}>
                  <div className={`flex items-center gap-2 px-2 mb-2`}>
                    <div className={`h-1.5 w-1.5 rounded-full ${info.color.replace('text-', 'bg-')}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${info.color}`}>
                      {grupo}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-auto">{items.length}</span>
                  </div>
                  <div className="space-y-1">
                    {items.map(item => {
                      const Icon = item.icon;
                      const active = seccion === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => navegar(item.id)}
                          title={item.desc}
                          className={`
                            w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-left transition-all duration-150 group
                            ${active
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }
                          `}
                        >
                          <Icon className={`h-4 w-4 shrink-0 transition-transform ${active ? 'scale-110' : 'group-hover:scale-105'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate text-[13px]">{item.label}</div>
                            {active && item.desc && (
                              <div className="text-[10px] text-emerald-100 truncate">{item.desc}</div>
                            )}
                          </div>
                          {active && <ChevronRight className="h-3 w-3 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Panel de tasas vigentes dinámico */}
          <TasasVigentesPanel onConfigClick={() => navegar('configuracion')} />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {seccion === 'dashboard' && <Dashboard />}
            {seccion === 'multiregimen' && <PlanillaMultiRegimen />}
            {seccion === 'empresas' && <EmpresasManager onSelectEmpresa={gestionarEmpresa} />}
            {seccion === 'trabajadores' && (
              empresaSeleccionada ? (
                <TrabajadoresManager empresaId={empresaSeleccionada} onBack={() => { setEmpresaSeleccionada(null); setSeccion('empresas'); }} />
              ) : (
                <div className="space-y-6">
                  <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-8 text-center">
                    <Users className="mx-auto h-12 w-12 text-blue-600 mb-3" />
                    <h2 className="text-2xl font-bold text-blue-900 mb-2">Gestión de Trabajadores</h2>
                    <p className="text-sm text-blue-700 mb-4">Selecciona una empresa para gestionar sus trabajadores</p>
                    <Button onClick={() => setSeccion('empresas')} className="bg-blue-600 hover:bg-blue-700">
                      <Building2 className="mr-2 h-4 w-4" /> Ir a Empresas
                    </Button>
                  </div>
                </div>
              )
            )}
            {seccion === 'planillas' && <PlanillasManager />}
            {seccion === 'liquidacion' && <LiquidacionCese />}
            {seccion === 'certificado' && <CertificadoTrabajo />}
            {seccion === 'calculadora' && <CalculadoraPlanilla />}
            {seccion === 'cuadro' && <CuadroCalculos />}
            {seccion === 'beneficios' && <BeneficiosSociales />}
            {seccion === 'verificadores' && <Verificadores />}
            {seccion === 'importar' && <ImportarExcel />}
            {seccion === 'tregistro' && <TRegistroPlame />}
            {seccion === 'alertas' && <AlertasInteligentes />}
            {seccion === 'historial' && <HistorialComparativo />}
            {seccion === 'normas' && <NormasLaborales />}
            {seccion === 'calendario' && <CalendarioTributario />}
            {seccion === 'configuracion' && <Configuracion />}
          </div>
        </main>
      </div>

      {/* Footer minimalista */}
      <footer className="bg-slate-900 text-slate-400">
        <div className="px-4 py-3 text-xs text-center">
          <span className="text-slate-300 font-medium">Agente Planillero Perú</span>
          <span className="mx-2 text-slate-600">·</span>
          <span>6 regímenes laborales · 12 módulos · Normativa SUNAT/MTPE vigente nov 2026</span>
        </div>
      </footer>
    </div>
  );
}
