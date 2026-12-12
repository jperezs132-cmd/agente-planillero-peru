'use client';

import { useEffect, useState } from 'react';
import { Settings, RefreshCw } from 'lucide-react';

interface Parametro {
  clave: string;
  valor: string;
  fechaVigencia: string;
}

export function TasasVigentesPanel({ onConfigClick }: { onConfigClick: () => void }) {
  const [params, setParams] = useState<Record<string, string>>({});
  const [ultimaVigencia, setUltimaVigencia] = useState<string>('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await fetch('/api/parametros');
      const data: Parametro[] = await res.json();
      const map: Record<string, string> = {};
      data.forEach(p => { map[p.clave] = p.valor; });
      setParams(map);
      const fechas = data.map(p => new Date(p.fechaVigencia).getTime());
      if (fechas.length > 0) {
        setUltimaVigencia(new Date(Math.max(...fechas)).toLocaleDateString('es-PE', { month: 'short', year: 'numeric' }));
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch('/api/parametros')
      .then(r => {
        if (!r.ok) throw new Error('error');
        return r.json();
      })
      .then((data: Parametro[]) => {
        if (cancelled) return;
        if (!Array.isArray(data)) {
          setLoading(false);
          return;
        }
        const map: Record<string, string> = {};
        data.forEach(p => { map[p.clave] = p.valor; });
        setParams(map);
        const fechas = data.map(p => new Date(p.fechaVigencia).getTime());
        if (fechas.length > 0) {
          setUltimaVigencia(new Date(Math.max(...fechas)).toLocaleDateString('es-PE', { month: 'short', year: 'numeric' }));
        }
        setLoading(false);
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  function fmtPct(v: string): string {
    const n = parseFloat(v);
    return isNaN(n) ? v : `${(n * 100).toFixed(2)}%`;
  }

  function fmtSoles(v: string): string {
    const n = parseFloat(v);
    return isNaN(n) ? v : `S/ ${n.toLocaleString('es-PE', { maximumFractionDigits: 0 })}`;
  }

  if (loading) {
    return (
      <div className="mx-3 mb-4 rounded-xl bg-slate-50 border border-slate-200 p-3 animate-pulse">
        <div className="h-3 bg-slate-200 rounded w-20 mb-2"></div>
        <div className="space-y-1.5">
          <div className="h-3 bg-slate-100 rounded"></div>
          <div className="h-3 bg-slate-100 rounded"></div>
          <div className="h-3 bg-slate-100 rounded"></div>
        </div>
      </div>
    );
  }

  const rmv = params['RMV'] || '1230.00';
  const uit = params['UIT'] || '5500.00';
  const onp = params['ONP'] || '0.13';
  const afpPrima = params['AFP_PRIMA'] || '0.0137';
  const essalud = params['ESSALUD_GENERAL'] || '0.09';
  const essaludAgr = params['ESSALUD_AGRARIO'] || '0.04';

  return (
    <div className="mx-3 mb-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Tasas vigentes</span>
        <button
          onClick={onConfigClick}
          className="ml-auto text-slate-400 hover:text-emerald-600 transition-colors"
          title="Configurar tasas"
        >
          <Settings className="h-3 w-3" />
        </button>
      </div>
      <div className="space-y-1.5 text-[11px]">
        <div className="flex justify-between">
          <span className="text-slate-500">RMV</span>
          <span className="font-mono font-bold text-slate-800">{fmtSoles(rmv)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">UIT</span>
          <span className="font-mono font-bold text-slate-800">{fmtSoles(uit)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">ONP</span>
          <span className="font-mono font-bold text-slate-800">{fmtPct(onp)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">AFP Prima</span>
          <span className="font-mono font-bold text-emerald-700">{fmtPct(afpPrima)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">EsSalud</span>
          <span className="font-mono font-bold text-slate-800">{fmtPct(essalud)} / {fmtPct(essaludAgr)} agr.</span>
        </div>
        <div className="pt-1.5 mt-1.5 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">
            Actualizado: {ultimaVigencia || 'N/A'}
          </span>
          <button
            onClick={onConfigClick}
            className="text-[10px] text-emerald-600 hover:text-emerald-700 font-medium"
          >
            Editar →
          </button>
        </div>
      </div>
    </div>
  );
}
