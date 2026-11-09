'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

interface Evento {
  id: string;
  titulo: string;
  descripcion: string | null;
  fecha: string;
  tipo: string;
  recurrente: string | null;
}

const TIPO_COLOR: Record<string, string> = {
  pdt601: 'bg-red-100 text-red-800 border-red-200',
  plame: 'bg-blue-100 text-blue-800 border-blue-200',
  cts: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  gratificacion: 'bg-amber-100 text-amber-800 border-amber-200',
  utilidades: 'bg-purple-100 text-purple-800 border-purple-200',
  general: 'bg-gray-100 text-gray-800 border-gray-200',
};

const TIPO_LABEL: Record<string, string> = {
  pdt601: 'PDT-601',
  plame: 'PLAME',
  cts: 'CTS',
  gratificacion: 'Gratificación',
  utilidades: 'Utilidades',
  general: 'General',
};

export function CalendarioTributario() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/calendario').then(r => r.json()).then(data => {
      setEventos(data);
      setLoading(false);
    });
  }, []);

  function diasRestantes(fecha: string): { dias: number; vencido: boolean; proximo: boolean } {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const f = new Date(fecha);
    f.setHours(0, 0, 0, 0);
    const diff = Math.floor((f.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
    return { dias: diff, vencido: diff < 0, proximo: diff >= 0 && diff <= 7 };
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Calendario Tributario</h2>
        <p className="text-sm text-muted-foreground">Próximas obligaciones tributarias y laborales (3 meses)</p>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Cargando calendario...</div>
      ) : (
        <div className="space-y-3">
          {eventos.map(ev => {
            const { dias, vencido, proximo } = diasRestantes(ev.fecha);
            const fechaFmt = new Date(ev.fecha).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' });
            return (
              <Card key={ev.id} className={proximo ? 'border-amber-300 bg-amber-50/40' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={`${TIPO_COLOR[ev.tipo]} text-xs`} variant="outline">
                          {TIPO_LABEL[ev.tipo] || ev.tipo}
                        </Badge>
                        {ev.recurrente && <Badge variant="ghost" className="text-xs">↻ {ev.recurrente}</Badge>}
                        {proximo && <Badge variant="destructive" className="text-xs">URGENTE</Badge>}
                      </div>
                      <h3 className="font-semibold text-sm">{ev.titulo}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{ev.descripcion}</p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {fechaFmt}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {vencido ? (
                        <Badge variant="secondary" className="text-xs">Vencido</Badge>
                      ) : dias === 0 ? (
                        <Badge variant="destructive" className="text-xs">HOY</Badge>
                      ) : (
                        <div className={`text-lg font-bold ${proximo ? 'text-amber-700' : 'text-foreground'}`}>
                          {dias}
                          <div className="text-xs font-normal text-muted-foreground">días</div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
    </div>
  );
}
