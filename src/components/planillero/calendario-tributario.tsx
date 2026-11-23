'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Calendar, ChevronLeft, ChevronRight, AlertCircle, Clock, Plus, UserCheck, Cake } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { obtenerFeriado, esDomingo, TODOS_FERIADOS, feriadosDelMes, type Feriado } from '@/lib/feriados-pe';

interface Evento {
  id: string;
  titulo: string;
  descripcion: string | null;
  fecha: string;
  tipo: string;
  recurrente: string | null;
}

interface AniversarioLaboral {
  id: string;
  nombreCompleto: string;
  cargo: string | null;
  diaIngreso: number;
  mesIngreso: number;
  anioIngreso: number;
  anosServicio: number;
  empresa: string;
  regimen: string;
}

const TIPO_COLOR: Record<string, string> = {
  pdt601: 'bg-red-500',
  plame: 'bg-blue-500',
  cts: 'bg-emerald-500',
  gratificacion: 'bg-amber-500',
  utilidades: 'bg-purple-500',
  aniversario: 'bg-pink-500',
  aniversario_anual: 'bg-fuchsia-600',
  general: 'bg-gray-500',
};

const TIPO_BADGE: Record<string, string> = {
  pdt601: 'bg-red-100 text-red-800 border-red-200',
  plame: 'bg-blue-100 text-blue-800 border-blue-200',
  cts: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  gratificacion: 'bg-amber-100 text-amber-800 border-amber-200',
  utilidades: 'bg-purple-100 text-purple-800 border-purple-200',
  aniversario: 'bg-pink-100 text-pink-800 border-pink-200',
  aniversario_anual: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300',
  general: 'bg-gray-100 text-gray-800 border-gray-200',
};

const TIPO_LABEL: Record<string, string> = {
  pdt601: 'PDT-601',
  plame: 'PLAME',
  cts: 'CTS',
  gratificacion: 'Gratificación',
  utilidades: 'Utilidades',
  aniversario: 'Aniversario mensual',
  aniversario_anual: 'Aniversario anual',
  general: 'General',
};

const DIAS_SEMANA = [
  { label: 'Lun', color: 'bg-emerald-100 text-emerald-800' },
  { label: 'Mar', color: 'bg-emerald-100 text-emerald-800' },
  { label: 'Mié', color: 'bg-emerald-100 text-emerald-800' },
  { label: 'Jue', color: 'bg-emerald-100 text-emerald-800' },
  { label: 'Vie', color: 'bg-emerald-100 text-emerald-800' },
  { label: 'Sáb', color: 'bg-amber-100 text-amber-800' },
  { label: 'Dom', color: 'bg-orange-200 text-orange-900' },
];
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export function CalendarioTributario() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [aniversarios, setAniversarios] = useState<AniversarioLaboral[]>([]);
  const [loading, setLoading] = useState(true);
  const [mesActual, setMesActual] = useState(new Date());
  const [diaSeleccionado, setDiaSeleccionado] = useState<Date | null>(null);
  const [dialogNuevo, setDialogNuevo] = useState(false);
  const [mostrarAniversarios, setMostrarAniversarios] = useState(true);
  const [nuevoEvento, setNuevoEvento] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    tipo: 'general',
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/calendario').then(r => r.json()),
      fetch('/api/trabajadores/fechas-ingreso').then(r => r.json()).catch(() => []),
    ]).then(([evs, anivs]) => {
      if (!cancelled) {
        setEventos(evs);
        setAniversarios(anivs);
        setLoading(false);
      }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Recargar después de crear evento
  async function recargar() {
    const res = await fetch('/api/calendario');
    const data = await res.json();
    setEventos(data);
  }

  // Genera la cuadrícula del mes (6 semanas x 7 días)
  const diasDelMes = useMemo(() => {
    const anio = mesActual.getFullYear();
    const mes = mesActual.getMonth();
    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    // Ajustar para que la semana empiece en lunes (0=lunes en nuestro esquema)
    const diaSemanaPrimer = (primerDia.getDay() + 6) % 7; // 0=Lun, 6=Dom
    const diasEnMes = ultimoDia.getDate();

    const celdas: Array<{ fecha: Date | null; esOtroMes: boolean }> = [];
    // Días vacíos antes del primer día del mes
    for (let i = 0; i < diaSemanaPrimer; i++) {
      celdas.push({ fecha: null, esOtroMes: true });
    }
    // Días del mes
    for (let d = 1; d <= diasEnMes; d++) {
      celdas.push({ fecha: new Date(anio, mes, d), esOtroMes: false });
    }
    // Completar hasta 42 celdas (6 semanas)
    while (celdas.length < 42) {
      celdas.push({ fecha: null, esOtroMes: true });
    }
    return celdas;
  }, [mesActual]);

  // Indexar eventos por fecha (YYYY-MM-DD)
  const eventosPorDia = useMemo(() => {
    const map: Record<string, Evento[]> = {};
    for (const ev of eventos) {
      const d = new Date(ev.fecha);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [eventos]);

  // Indexar aniversarios laborales por día del mes visible
  // Cada trabajador tiene un aniversario el día de su ingreso en cada mes
  // Y un aniversario anual cuando el mes coincide con el mes de ingreso
  const aniversariosPorDia = useMemo(() => {
    if (!mostrarAniversarios) return {};
    const map: Record<string, Array<{ trabajador: AniversarioLaboral; tipo: 'mensual' | 'anual'; anos: number }>> = {};
    const mes = mesActual.getMonth() + 1;
    const anio = mesActual.getFullYear();
    for (const t of aniversarios) {
      // Aniversario mensual: ocurre el día de ingreso en cada mes
      const key = `${anio}-${String(mes).padStart(2, '0')}-${String(t.diaIngreso).padStart(2, '0')}`;
      if (!map[key]) map[key] = [];
      // Calcular años de servicio hasta este mes
      const anosCumplidos = anio - t.anioIngreso - (mes < t.mesIngreso ? 1 : 0);
      // Aniversario anual: cuando el mes coincide con el mes de ingreso
      const esAnual = mes === t.mesIngreso && anosCumplidos > 0;
      map[key].push({
        trabajador: t,
        tipo: esAnual ? 'anual' : 'mensual',
        anos: Math.max(0, anosCumplidos),
      });
    }
    return map;
  }, [aniversarios, mesActual, mostrarAniversarios]);

  function fechaKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function esHoy(d: Date): boolean {
    const hoy = new Date();
    return d.getDate() === hoy.getDate() && d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear();
  }

  function diasRestantes(fecha: string): { dias: number; vencido: boolean; proximo: boolean } {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const f = new Date(fecha);
    f.setHours(0, 0, 0, 0);
    const diff = Math.floor((f.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
    return { dias: diff, vencido: diff < 0, proximo: diff >= 0 && diff <= 7 };
  }

  function mesAnterior() {
    setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() - 1, 1));
  }
  function mesSiguiente() {
    setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 1));
  }
  function irHoy() {
    setMesActual(new Date());
    setDiaSeleccionado(new Date());
  }

  // Eventos del día seleccionado
  const eventosDiaSeleccionado = diaSeleccionado ? (eventosPorDia[fechaKey(diaSeleccionado)] || []) : [];
  const feriadoDiaSeleccionado = diaSeleccionado ? obtenerFeriado(diaSeleccionado) : null;
  const esDomingoSeleccionado = diaSeleccionado ? esDomingo(diaSeleccionado) : false;

  // Próximos eventos (lista lateral) - ordenados por fecha, solo futuros
  const proximosEventos = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return [...eventos]
      .filter(e => new Date(e.fecha) >= hoy)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
      .slice(0, 8);
  }, [eventos]);

  async function crearEvento() {
    if (!nuevoEvento.titulo || !nuevoEvento.fecha) {
      toast.error('Título y fecha son obligatorios');
      return;
    }
    try {
      const res = await fetch('/api/calendario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoEvento),
      });
      if (!res.ok) throw new Error();
      toast.success('Evento creado');
      setDialogNuevo(false);
      setNuevoEvento({ titulo: '', descripcion: '', fecha: '', tipo: 'general' });
      recargar();
    } catch {
      toast.error('Error al crear evento');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">Calendario Tributario</h2>
          <p className="text-sm text-muted-foreground">Obligaciones tributarias y laborales — vista mensual</p>
        </div>
        <Button onClick={() => setDialogNuevo(true)} variant="outline">
          <Plus className="mr-2 h-4 w-4" /> Nuevo Evento
        </Button>
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap gap-3 text-xs items-center bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-3 border border-slate-200">
        <span className="font-bold text-slate-700 mr-2">Tipos de día:</span>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-white border border-slate-300" />
          <span className="text-muted-foreground">Laborable</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300" />
          <span className="text-muted-foreground">Sábado</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-orange-200 border border-orange-400" />
          <span className="text-muted-foreground">Domingo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-red-100 to-rose-200 border border-red-400" />
          <span className="text-muted-foreground">Feriado ★</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-emerald-600" />
          <span className="text-muted-foreground">Hoy</span>
        </div>
        <span className="font-bold text-slate-700 ml-2 mr-2 border-l pl-3">Aniversarios:</span>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-pink-500" />
          <span className="text-muted-foreground">Mensual 🎯</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-fuchsia-600" />
          <span className="text-muted-foreground">Anual 🎂</span>
        </div>
        <Button
          variant={mostrarAniversarios ? 'default' : 'outline'}
          size="sm"
          className="ml-auto h-7 text-xs"
          onClick={() => setMostrarAniversarios(!mostrarAniversarios)}
        >
          <UserCheck className="h-3 w-3 mr-1" />
          {mostrarAniversarios ? 'Ocultar' : 'Mostrar'} aniversarios ({aniversarios.length})
        </Button>
      </div>

      {/* Feriados del mes visible */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Feriados nacionales — {MESES[mesActual.getMonth()]} {mesActual.getFullYear()}</CardTitle>
          <CardDescription>Días no laborables oficiales del Perú (Ley 29023)</CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            const feriadosMes = TODOS_FERIADOS.filter(f => {
              const [y, m] = f.fecha.split('-').map(Number);
              return y === mesActual.getFullYear() && (m - 1) === mesActual.getMonth();
            });
            if (feriadosMes.length === 0) {
              return <p className="text-xs text-muted-foreground">No hay feriados nacionales este mes.</p>;
            }
            return (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {feriadosMes.map(f => {
                  const d = new Date(f.fecha);
                  const fechaFmt = d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric' });
                  return (
                    <button
                      key={f.fecha}
                      onClick={() => {
                        setDiaSeleccionado(d);
                        setMesActual(new Date(d.getFullYear(), d.getMonth(), 1));
                      }}
                      className="text-left rounded-md border border-red-200 bg-red-50/50 hover:bg-red-50 p-2 transition-colors"
                    >
                      <div className="text-[10px] text-red-700 capitalize">{fechaFmt}</div>
                      <div className="text-xs font-semibold text-red-800">{f.nombre}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{f.tipo}</div>
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Calendario mensual */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {MESES[mesActual.getMonth()]} {mesActual.getFullYear()}
                </CardTitle>
                <CardDescription className="text-emerald-100">
                  {eventos.length} eventos · {feriadosDelMes(mesActual.getFullYear(), mesActual.getMonth()).length} feriado(s) · {aniversarios.length} aniversarios laborales
                </CardDescription>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="secondary" size="sm" onClick={mesAnterior} className="bg-white/20 hover:bg-white/30 text-white border-0">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="sm" onClick={irHoy} className="bg-white text-emerald-800 hover:bg-emerald-50 border-0 font-semibold">
                  Hoy
                </Button>
                <Button variant="secondary" size="sm" onClick={mesSiguiente} className="bg-white/20 hover:bg-white/30 text-white border-0">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12 text-muted-foreground">Cargando calendario...</div>
            ) : (
              <div>
                {/* Encabezado días */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {DIAS_SEMANA.map(d => (
                    <div key={d.label} className={`text-center text-xs font-bold py-2 rounded-md ${d.color}`}>
                      {d.label}
                    </div>
                  ))}
                </div>
                {/* Cuadrícula de días */}
                <div className="grid grid-cols-7 gap-1">
                  {diasDelMes.map((celda, i) => {
                    if (!celda.fecha) {
                      return <div key={i} className="min-h-[80px] rounded-md bg-muted/10" />;
                    }
                    const key = fechaKey(celda.fecha);
                    const eventosDia = eventosPorDia[key] || [];
                    const esHoyBool = esHoy(celda.fecha);
                    const feriado = obtenerFeriado(celda.fecha);
                    const domingo = esDomingo(celda.fecha);
                    const sabado = celda.fecha.getDay() === 6;
                    const esSeleccionado = diaSeleccionado &&
                      celda.fecha.getDate() === diaSeleccionado.getDate() &&
                      celda.fecha.getMonth() === diaSeleccionado.getMonth() &&
                      celda.fecha.getFullYear() === diaSeleccionado.getFullYear();

                    // Clases según tipo de día
                    let celdaClass = 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-sm';
                    let numeroClass = 'text-slate-700';
                    let badgeBg = '';

                    if (feriado) {
                      celdaClass = 'bg-gradient-to-br from-red-50 to-rose-100 border-red-400 hover:from-red-100 hover:to-rose-200 hover:shadow-md';
                      numeroClass = 'text-red-800 font-bold';
                      badgeBg = 'bg-red-600';
                    } else if (domingo) {
                      celdaClass = 'bg-orange-50 border-orange-300 hover:bg-orange-100 hover:shadow-sm';
                      numeroClass = 'text-orange-800 font-semibold';
                    } else if (sabado) {
                      celdaClass = 'bg-amber-50/60 border-amber-200 hover:bg-amber-100 hover:shadow-sm';
                      numeroClass = 'text-amber-800';
                    }

                    if (esSeleccionado) {
                      celdaClass = feriado
                        ? 'bg-gradient-to-br from-red-100 to-rose-200 border-emerald-600 ring-2 ring-emerald-600 shadow-md'
                        : 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600 shadow-md';
                    }

                    if (esHoyBool && !esSeleccionado) {
                      celdaClass = feriado
                        ? 'bg-gradient-to-br from-red-100 to-rose-200 border-red-500 ring-2 ring-emerald-500 ring-offset-1 shadow-md'
                        : 'bg-gradient-to-br from-emerald-50 to-teal-100 border-emerald-500 ring-2 ring-emerald-500 ring-offset-1 shadow-md';
                      numeroClass = 'text-emerald-800 font-bold';
                    }

                    return (
                      <button
                        key={i}
                        onClick={() => setDiaSeleccionado(celda.fecha)}
                        title={feriado ? `Feriado: ${feriado.nombre}` : domingo ? 'Domingo (no laborable)' : sabado ? 'Sábado' : undefined}
                        className={`
                          min-h-[80px] rounded-md border p-1.5 text-left transition-all duration-150 relative
                          ${celdaClass}
                        `}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-bold ${numeroClass} ${esHoyBool ? 'flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px]' : ''}`}>
                            {celda.fecha.getDate()}
                          </span>
                          {feriado && <span className="text-[10px] text-red-600" title="Feriado nacional">★</span>}
                          {sabado && !feriado && <span className="text-[8px] text-amber-600" title="Sábado">●</span>}
                          {domingo && !feriado && <span className="text-[8px] text-orange-600" title="Domingo no laborable">●</span>}
                        </div>
                        <div className="space-y-0.5">
                          {feriado && (
                            <div
                              className={`text-[9px] leading-tight px-1 py-0.5 rounded text-white truncate font-semibold ${badgeBg}`}
                              title={`Feriado: ${feriado.nombre}`}
                            >
                              {feriado.nombre.length > 16 ? feriado.nombre.substring(0, 16) + '…' : feriado.nombre}
                            </div>
                          )}
                          {/* Aniversarios laborales */}
                          {(aniversariosPorDia[key] || []).slice(0, feriado ? 1 : 2).map((aniv, idx) => {
                            const color = aniv.tipo === 'anual' ? 'bg-fuchsia-600' : 'bg-pink-500';
                            const label = aniv.tipo === 'anual' ? `🎂 ${aniv.anos}° año` : '🎯 Ingreso';
                            return (
                              <div
                                key={`aniv-${idx}`}
                                className={`text-[9px] leading-tight px-1 py-0.5 rounded text-white truncate font-medium ${color}`}
                                title={`${aniv.trabajador.nombreCompleto} · ${aniv.trabajador.cargo || ''} · Ingresó: ${aniv.trabajador.diaIngreso}/${aniv.trabajador.mesIngreso}/${aniv.trabajador.anioIngreso} · ${aniv.trabajador.empresa}`}
                              >
                                {label} {aniv.trabajador.nombreCompleto.split(',')[0]}
                              </div>
                            );
                          })}
                          {/* Eventos tributarios */}
                          {eventosDia.slice(0, feriado ? 1 : 2).map(ev => (
                            <div
                              key={ev.id}
                              className={`text-[10px] leading-tight px-1 py-0.5 rounded text-white truncate font-medium ${TIPO_COLOR[ev.tipo] || 'bg-gray-500'}`}
                              title={ev.titulo}
                            >
                              {TIPO_LABEL[ev.tipo] || ev.tipo}
                            </div>
                          ))}
                          {(eventosDia.length + (aniversariosPorDia[key]?.length || 0)) > (feriado ? 3 : 4) && (
                            <div className="text-[10px] text-slate-500 px-1 font-medium">
                              +{(eventosDia.length + (aniversariosPorDia[key]?.length || 0)) - (feriado ? 3 : 4)} más
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Panel lateral: eventos del día seleccionado + próximos */}
        <div className="space-y-4">
          {/* Eventos del día seleccionado */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm capitalize">
                {diaSeleccionado
                  ? diaSeleccionado.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
                  : 'Selecciona un día'}
              </CardTitle>
              <CardDescription>
                {feriadoDiaSeleccionado ? 'Feriado nacional' :
                  esDomingoSeleccionado ? 'Domingo (día no laborable)' :
                  `${eventosDiaSeleccionado.length} evento(s)${diaSeleccionado && aniversariosPorDia[fechaKey(diaSeleccionado)] ? ` · ${aniversariosPorDia[fechaKey(diaSeleccionado)].length} aniversario(s)` : ''} este día`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Feriado del día */}
              {feriadoDiaSeleccionado && (
                <div className="rounded-md border border-red-300 bg-red-50 p-3 mb-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Badge className="bg-red-600 text-white text-[10px]">FERIADO NACIONAL</Badge>
                    <Badge variant="outline" className="text-[10px]">{feriadoDiaSeleccionado.tipo}</Badge>
                  </div>
                  <div className="font-semibold text-sm text-red-800">{feriadoDiaSeleccionado.nombre}</div>
                  <div className="text-[10px] text-red-700 mt-1">Descanso remunerado obligatorio · {feriadoDiaSeleccionado.baseLegal}</div>
                  <div className="text-[10px] text-red-700 mt-1">
                    💡 Trabajar este día: recargo del <strong>100%</strong> (pago doble)
                  </div>
                </div>
              )}

              {/* Aniversarios laborales del día */}
              {diaSeleccionado && aniversariosPorDia[fechaKey(diaSeleccionado)] && aniversariosPorDia[fechaKey(diaSeleccionado)].length > 0 && (
                <div className="rounded-md border border-pink-300 bg-pink-50 p-3 mb-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Cake className="h-3 w-3 text-pink-700" />
                    <Badge className="bg-pink-600 text-white text-[10px]">ANIVERSARIO LABORAL</Badge>
                  </div>
                  {aniversariosPorDia[fechaKey(diaSeleccionado)].map((aniv, i) => (
                    <div key={i} className={`rounded p-2 mb-1 ${aniv.tipo === 'anual' ? 'bg-fuchsia-100' : 'bg-pink-100'}`}>
                      <div className="font-semibold text-xs text-pink-900">
                        {aniv.tipo === 'anual' ? '🎂 ' : '🎯 '}{aniv.trabajador.nombreCompleto}
                      </div>
                      <div className="text-[10px] text-pink-700 mt-0.5">
                        {aniv.trabajador.cargo && <span>{aniv.trabajador.cargo} · </span>}
                        {aniv.trabajador.empresa}
                      </div>
                      <div className="text-[10px] text-pink-700">
                        Ingresó: {aniv.trabajador.diaIngreso}/{aniv.trabajador.mesIngreso}/{aniv.trabajador.anioIngreso}
                        {aniv.tipo === 'anual' && <span className="font-bold"> · {aniv.anos} año(s) de servicio 🎉</span>}
                      </div>
                      <div className="text-[10px] text-pink-600 mt-0.5">
                        Régimen: {aniv.trabajador.regimen}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Aviso domingo */}
              {esDomingoSeleccionado && !feriadoDiaSeleccionado && (
                <div className="rounded-md border border-orange-200 bg-orange-50 p-3 mb-2">
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-orange-500 text-white text-[10px]">DOMINGO</Badge>
                  </div>
                  <div className="font-semibold text-sm text-orange-800 mt-1">Descanso semanal obligatorio</div>
                  <div className="text-[10px] text-orange-700 mt-1">
                    💡 Trabajar este día: recargo del <strong>100%</strong> (pago doble) o compensación con otro día
                  </div>
                </div>
              )}

              {/* Eventos del día */}
              {eventosDiaSeleccionado.length === 0 && !feriadoDiaSeleccionado && !esDomingoSeleccionado ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Día laborable sin eventos.
                </p>
              ) : eventosDiaSeleccionado.length > 0 ? (
                <div className="space-y-2">
                  {eventosDiaSeleccionado.map(ev => (
                    <div key={ev.id} className="rounded-md border p-2 text-xs">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge className={`${TIPO_BADGE[ev.tipo]} text-[10px]`} variant="outline">
                          {TIPO_LABEL[ev.tipo] || ev.tipo}
                        </Badge>
                      </div>
                      <div className="font-medium">{ev.titulo}</div>
                      {ev.descripcion && <div className="text-muted-foreground mt-1">{ev.descripcion}</div>}
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Próximos eventos */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4" /> Próximos vencimientos
              </CardTitle>
              <CardDescription>Siguientes 8 eventos</CardDescription>
            </CardHeader>
            <CardContent>
              {proximosEventos.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No hay próximos eventos.
                </p>
              ) : (
                <ScrollArea className="h-[280px]">
                  <div className="space-y-2">
                    {proximosEventos.map(ev => {
                      const { dias, proximo } = diasRestantes(ev.fecha);
                      return (
                        <button
                          key={ev.id}
                          onClick={() => {
                            setMesActual(new Date(ev.fecha));
                            setDiaSeleccionado(new Date(ev.fecha));
                          }}
                          className={`w-full text-left rounded-md border p-2 hover:bg-muted/30 transition-colors ${proximo ? 'border-amber-300 bg-amber-50/40' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 mb-0.5">
                                <Badge className={`${TIPO_BADGE[ev.tipo]} text-[10px]`} variant="outline">
                                  {TIPO_LABEL[ev.tipo]}
                                </Badge>
                                {proximo && <Badge variant="destructive" className="text-[10px]">URGENTE</Badge>}
                              </div>
                              <div className="text-xs font-medium truncate">{ev.titulo}</div>
                              <div className="text-[10px] text-muted-foreground mt-0.5">
                                {new Date(ev.fecha).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              {dias === 0 ? (
                                <Badge variant="destructive" className="text-[10px]">HOY</Badge>
                              ) : (
                                <div className={`text-sm font-bold ${proximo ? 'text-amber-700' : ''}`}>
                                  {dias}<span className="text-[10px] font-normal text-muted-foreground">d</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Aviso cronograma SUNAT */}
      <Card>
        <CardContent className="p-4 bg-muted/30">
          <div className="flex gap-3 text-xs">
            <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <strong>Cronograma SUNAT:</strong> La fecha exacta de vencimiento del PDT-601 depende del último dígito del RUC. Consulta el cronograma oficial en la web de SUNAT para tu empresa específica. Las fechas aquí mostradas son referenciales (día 12 del mes siguiente).
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialog nuevo evento */}
      <Dialog open={dialogNuevo} onOpenChange={setDialogNuevo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo Evento</DialogTitle>
            <DialogDescription>Agrega un evento personalizado al calendario tributario</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input
                value={nuevoEvento.titulo}
                onChange={e => setNuevoEvento({ ...nuevoEvento, titulo: e.target.value })}
                placeholder="Ej: Pago de utilidades Empresa X"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Fecha *</Label>
                <Input
                  type="date"
                  value={nuevoEvento.fecha}
                  onChange={e => setNuevoEvento({ ...nuevoEvento, fecha: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={nuevoEvento.tipo} onValueChange={(v) => setNuevoEvento({ ...nuevoEvento, tipo: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdt601">PDT-601</SelectItem>
                    <SelectItem value="plame">PLAME</SelectItem>
                    <SelectItem value="cts">CTS</SelectItem>
                    <SelectItem value="gratificacion">Gratificación</SelectItem>
                    <SelectItem value="utilidades">Utilidades</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <Textarea
                value={nuevoEvento.descripcion}
                onChange={e => setNuevoEvento({ ...nuevoEvento, descripcion: e.target.value })}
                placeholder="Detalle del evento..."
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogNuevo(false)}>Cancelar</Button>
            <Button onClick={crearEvento}>Crear Evento</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
