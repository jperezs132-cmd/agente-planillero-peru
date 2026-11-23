'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Building2, Users, FileText, Calculator, BookOpen, Calendar, Gift, ShieldCheck, FileSpreadsheet, TableIcon, Layers, LayoutDashboard } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface CommandItem {
  id: string;
  label: string;
  desc: string;
  icon: any;
  group: string;
}

const COMMANDS: CommandItem[] = [
  { id: 'dashboard', label: 'Dashboard', desc: 'Resumen general del sistema', icon: LayoutDashboard, group: 'Principal' },
  { id: 'multiregimen', label: 'Planilla Multi-Régimen', desc: '5 pestañas especializadas por régimen', icon: Layers, group: 'Principal' },
  { id: 'empresas', label: 'Empresas', desc: 'Gestión de empresas con RUC', icon: Building2, group: 'Gestión' },
  { id: 'trabajadores', label: 'Trabajadores', desc: 'Gestión de trabajadores', icon: Users, group: 'Gestión' },
  { id: 'planillas', label: 'Planillas', desc: 'Generación mensual de planillas', icon: FileText, group: 'Gestión' },
  { id: 'calculadora', label: 'Calculadora', desc: 'Cálculo individual de planilla', icon: Calculator, group: 'Herramientas' },
  { id: 'cuadro', label: 'Cuadro de Cálculos', desc: 'Tabla completa con todas las secciones', icon: TableIcon, group: 'Herramientas' },
  { id: 'beneficios', label: 'Beneficios Sociales', desc: 'CTS, gratificaciones, vacaciones', icon: Gift, group: 'Herramientas' },
  { id: 'verificadores', label: 'Verificadores DNI/Banco', desc: 'Verificación de DNI y cuentas bancarias', icon: ShieldCheck, group: 'Herramientas' },
  { id: 'tregistro', label: 'T-REGISTRO / PLAME', desc: 'Declaración SUNAT y MTPE', icon: FileSpreadsheet, group: 'Herramientas' },
  { id: 'normas', label: 'Normas Laborales', desc: '28 normas con ejemplos prácticos', icon: BookOpen, group: 'Referencia' },
  { id: 'calendario', label: 'Calendario Tributario', desc: 'Feriados y vencimientos', icon: Calendar, group: 'Referencia' },
];

export function CommandPalette({ onNavigate }: { onNavigate: (section: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Listener global para Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus al input cuando se abre
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Reset query y selectedIdx cuando se cierra
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => setQuery(''), 100);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Filtrar comandos por query
  const filtered = COMMANDS.filter(c => {
    if (!query) return true;
    const q = query.toLowerCase();
    return c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.group.toLowerCase().includes(q);
  });

  function execute(item: CommandItem) {
    onNavigate(item.id);
    setOpen(false);
    setQuery('');
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIdx]) execute(filtered[selectedIdx]);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Command palette */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-4">
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-teal-50">
          <Search className="h-5 w-5 text-emerald-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIdx(0); }}
            onKeyDown={onKeyDown}
            placeholder="Buscar módulo, función o acción..."
            className="flex-1 bg-transparent border-0 outline-none text-sm placeholder:text-slate-400"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-500">
            ESC
          </kbd>
        </div>

        {/* Resultados */}
        <div className="max-h-[60vh] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              <Search className="mx-auto h-8 w-8 mb-2 opacity-30" />
              No se encontraron resultados para "{query}"
            </div>
          ) : (
            <div className="py-2">
              {filtered.map((item, i) => {
                const Icon = item.icon;
                const active = i === selectedIdx;
                return (
                  <button
                    key={item.id}
                    onClick={() => execute(item)}
                    onMouseEnter={() => setSelectedIdx(i)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors
                      ${active ? 'bg-emerald-50' : 'hover:bg-slate-50'}
                    `}
                  >
                    <div className={`
                      flex h-9 w-9 items-center justify-center rounded-lg shrink-0
                      ${active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}
                    `}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium ${active ? 'text-emerald-900' : 'text-slate-800'}`}>
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{item.desc}</div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider shrink-0">
                      {item.group}
                    </div>
                    {active && <ArrowRight className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-200 bg-slate-50 text-[10px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono">↑↓</kbd>
              navegar
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono">↵</kbd>
              seleccionar
            </span>
          </div>
          <span className="text-emerald-600 font-medium">Agente Planillero · 12 módulos</span>
        </div>
      </div>
    </div>
  );
}
