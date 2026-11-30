'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Bell, Calendar, ShieldAlert, FileWarning, UserCheck, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Alerta {
  id: string;
  tipo: 'vencimiento' | 'sin_afp' | 'sin_cuspp' | 'dni_verificar' | 'planilla_faltante' | 'cts_proximo' | 'gratif_proxima' | 'rmv_bajo' | 'aniversario';
  severidad: 'critica' | 'advertencia' | 'info';
  titulo: string;
  descripcion: string;
  fecha?: string;
  trabajador?: string;
  empresa?: string;
  accion?: string;
}

export function AlertasInteligentes() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarAlertas() {
      const alertasList: Alerta[] = [];

      // 1. Cargar eventos del calendario próximos
      try {
        const resCal = await fetch('/api/calendario');
        const eventos = await resCal.json();
        const hoy = new Date();
        const en7dias = new Date();
        en7dias.setDate(en7dias.getDate() + 7);

        for (const ev of eventos) {
          const fecha = new Date(ev.fecha);
          if (fecha >= hoy && fecha <= en7dias) {
            alertasList.push({
              id: `cal-${ev.id}`,
              tipo: 'vencimiento',
              severidad: fecha <= en7dias ? 'critica' : 'advertencia',
              titulo: ev.titulo,
              descripcion: ev.descripcion || 'Vencimiento próximo',
              fecha: ev.fecha,
              accion: 'Ver calendario',
            });
          }
        }
      } catch {}

      // 2. Cargar trabajadores y verificar anomalías
      try {
        const resTrab = await fetch('/api/trabajadores');
        const trabajadores = await resTrab.json();

        for (const t of trabajadores) {
          // Sin AFP seleccionada pero régimen es AFP
          if (t.regimenPension === 'afp' && !t.afp) {
            alertasList.push({
              id: `afp-${t.id}`,
              tipo: 'sin_afp',
              severidad: 'advertencia',
              titulo: `Trabajador sin AFP seleccionada`,
              descripcion: `${t.apellidoPaterno} ${t.nombres} tiene régimen AFP pero no tiene AFP asignada`,
              trabajador: `${t.apellidoPaterno} ${t.nombres}`,
              empresa: t.empresa?.razonSocial,
              accion: 'Editar trabajador',
            });
          }

          // Sin CUSPP si tiene AFP
          if (t.regimenPension === 'afp' && !t.cuspp) {
            alertasList.push({
              id: `cuspp-${t.id}`,
              tipo: 'sin_cuspp',
              severidad: 'info',
              titulo: `Trabajador sin CUSPP`,
              descripcion: `${t.apellidoPaterno} ${t.nombres} tiene AFP pero falta registrar el CUSPP`,
              trabajador: `${t.apellidoPaterno} ${t.nombres}`,
              empresa: t.empresa?.razonSocial,
              accion: 'Registrar CUSPP',
            });
          }

          // Remuneración menor a RMV
          if (t.remuneracion < 1230 && t.situacion === 'activo') {
            alertasList.push({
              id: `rmv-${t.id}`,
              tipo: 'rmv_bajo',
              severidad: 'critica',
              titulo: `Remuneración menor a RMV`,
              descripcion: `${t.apellidoPaterno} ${t.nombres} tiene S/ ${t.remuneracion} (RMV vigente: S/ 1,230)`,
              trabajador: `${t.apellidoPaterno} ${t.nombres}`,
              empresa: t.empresa?.razonSocial,
              accion: 'Ajustar remuneración',
            });
          }

          // Aniversarios próximos (próximos 30 días)
          if (t.fechaIngreso) {
            const fi = new Date(t.fechaIngreso);
            const hoy = new Date();
            const proxAniv = new Date(hoy.getFullYear(), fi.getMonth(), fi.getDate());
            if (proxAniv < hoy) proxAniv.setFullYear(hoy.getFullYear() + 1);
            const diasParaAniv = Math.floor((proxAniv.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
            if (diasParaAniv <= 30 && diasParaAniv >= 0) {
              const anos = proxAniv.getFullYear() - fi.getFullYear();
              alertasList.push({
                id: `aniv-${t.id}`,
                tipo: 'aniversario',
                severidad: 'info',
                titulo: `Aniversario laboral próximo`,
                descripcion: `${t.apellidoPaterno} ${t.nombres} cumple ${anos} año(s) de servicio en ${proxAniv.toLocaleDateString('es-PE')}`,
                fecha: proxAniv.toISOString(),
                trabajador: `${t.apellidoPaterno} ${t.nombres}`,
                empresa: t.empresa?.razonSocial,
                accion: 'Ver detalle',
              });
            }
          }
        }
      } catch {}

      // 3. Verificar CTS próximo (mayo o noviembre)
      const hoy = new Date();
      const mes = hoy.getMonth() + 1;
      if (mes === 4 || mes === 10) {
        const diasParaCTS = mes === 4 ? 15 - hoy.getDate() + 30 : 15 - hoy.getDate() + 30;
        if (diasParaCTS <= 45 && diasParaCTS > 0) {
          alertasList.push({
            id: 'cts-proximo',
            tipo: 'cts_proximo',
            severidad: 'advertencia',
            titulo: 'Depósito CTS próximo',
            descripcion: `Faltan ~${diasParaCTS} días para el vencimiento del depósito semestral de CTS (15 de ${mes === 4 ? 'mayo' : 'noviembre'})`,
            accion: 'Calcular CTS',
          });
        }
      }

      // 4. Gratificación próxima (junio o diciembre)
      if (mes === 5 || mes === 11) {
        alertasList.push({
          id: 'gratif-proxima',
          tipo: 'gratif_proxima',
          severidad: 'advertencia',
          titulo: 'Pago de Gratificación próxima',
          descripcion: `En ${mes === 5 ? 'junio' : 'diciembre'} se debe pagar la gratificación por ${mes === 5 ? 'Fiestas Patrias' : 'Navidad'}`,
          accion: 'Calcular gratificación',
        });
      }

      // Ordenar por severidad
      const ordenSev = { critica: 0, advertencia: 1, info: 2 };
      alertasList.sort((a, b) => ordenSev[a.severidad] - ordenSev[b.severidad]);

      setAlertas(alertasList);
      setLoading(false);
    }
    cargarAlertas();
  }, []);

  const criticas = alertas.filter(a => a.severidad === 'critica').length;
  const advertencias = alertas.filter(a => a.severidad === 'advertencia').length;
  const infos = alertas.filter(a => a.severidad === 'info').length;

  function getIcon(tipo: string) {
    const icons: Record<string, any> = {
      vencimiento: Clock,
      sin_afp: ShieldAlert,
      sin_cuspp: FileWarning,
      dni_verificar: UserCheck,
      planilla_faltante: FileWarning,
      cts_proximo: Calendar,
      gratif_proxima: Calendar,
      rmv_bajo: AlertCircle,
      aniversario: TrendingUp,
    };
    return icons[tipo] || Bell;
  }

  function getColors(severidad: string) {
    if (severidad === 'critica') return { bg: 'bg-red-50', border: 'border-red-300', icon: 'text-red-600', badge: 'bg-red-600 text-white' };
    if (severidad === 'advertencia') return { bg: 'bg-amber-50', border: 'border-amber-300', icon: 'text-amber-600', badge: 'bg-amber-500 text-white' };
    return { bg: 'bg-blue-50', border: 'border-blue-300', icon: 'text-blue-600', badge: 'bg-blue-500 text-white' };
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Cargando alertas...</div>;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Bell className="h-6 w-6" /> Alertas Inteligentes
        </h2>
        <p className="text-sm text-muted-foreground">Notificaciones proactivas del sistema de planillas</p>
      </div>

      {/* KPIs de alertas */}
      <div className="grid gap-4 grid-cols-3">
        <Card className={`${criticas > 0 ? 'bg-gradient-to-br from-red-500 to-rose-600' : 'bg-slate-100'} text-white border-0`}>
          <CardContent className="p-4 text-center">
            <AlertTriangle className={`mx-auto h-6 w-6 ${criticas > 0 ? 'text-white' : 'text-slate-400'}`} />
            <div className="text-2xl font-bold mt-1">{criticas}</div>
            <div className={`text-xs ${criticas > 0 ? 'text-red-100' : 'text-slate-500'}`}>Críticas</div>
          </CardContent>
        </Card>
        <Card className={`${advertencias > 0 ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-slate-100'} text-white border-0`}>
          <CardContent className="p-4 text-center">
            <AlertCircle className={`mx-auto h-6 w-6 ${advertencias > 0 ? 'text-white' : 'text-slate-400'}`} />
            <div className="text-2xl font-bold mt-1">{advertencias}</div>
            <div className={`text-xs ${advertencias > 0 ? 'text-amber-100' : 'text-slate-500'}`}>Advertencias</div>
          </CardContent>
        </Card>
        <Card className={`${infos > 0 ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-slate-100'} text-white border-0`}>
          <CardContent className="p-4 text-center">
            <Bell className={`mx-auto h-6 w-6 ${infos > 0 ? 'text-white' : 'text-slate-400'}`} />
            <div className="text-2xl font-bold mt-1">{infos}</div>
            <div className={`text-xs ${infos > 0 ? 'text-blue-100' : 'text-slate-500'}`}>Informativas</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de alertas */}
      {alertas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-emerald-500 mb-3" />
            <div className="text-lg font-semibold text-emerald-700">Todo en orden</div>
            <p className="text-sm text-muted-foreground mt-1">No hay alertas pendientes. El sistema está al día.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {alertas.map(alerta => {
            const Icon = getIcon(alerta.tipo);
            const colors = getColors(alerta.severidad);
            return (
              <Card key={alerta.id} className={`${colors.bg} ${colors.border} border-l-4`}>
                <CardContent className="p-3 flex items-start gap-3">
                  <Icon className={`h-5 w-5 ${colors.icon} shrink-0 mt-0.5`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={`${colors.badge} text-[10px]`}>{alerta.severidad}</Badge>
                      <span className="text-sm font-semibold">{alerta.titulo}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{alerta.descripcion}</p>
                    {alerta.trabajador && (
                      <p className="text-xs mt-1">
                        <span className="text-muted-foreground">Trabajador:</span> <span className="font-medium">{alerta.trabajador}</span>
                        {alerta.empresa && <span className="text-muted-foreground"> · {alerta.empresa}</span>}
                      </p>
                    )}
                    {alerta.fecha && (
                      <p className="text-xs mt-1">
                        <span className="text-muted-foreground">Fecha:</span> <span className="font-medium">{new Date(alerta.fecha).toLocaleDateString('es-PE')}</span>
                      </p>
                    )}
                  </div>
                  {alerta.accion && (
                    <Button size="sm" variant="outline" className="text-xs shrink-0" onClick={() => toast.info(`Acción: ${alerta.accion}`)}>
                      {alerta.accion}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}
