'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BookOpen, Scale, Clock, Coins, TrendingUp, Calendar, FileX, Gavel } from 'lucide-react';
import { REGIMENES_INFO, type Regimen } from '@/lib/payroll-engine';

interface Norma {
  id: string;
  regimen: string;
  categoria: string;
  titulo: string;
  contenido: string;
  baseLegal: string;
  ejemplo: string | null;
  orden: number;
}

const CATEGORIAS = [
  { value: 'todas', label: 'Todas las categorías' },
  { value: 'marco_legal', label: 'Marco Legal' },
  { value: 'jornada', label: 'Jornada de Trabajo' },
  { value: 'descansos', label: 'Descansos y Feriados' },
  { value: 'remuneracion', label: 'Remuneración' },
  { value: 'aportaciones', label: 'Aportaciones' },
  { value: 'beneficios', label: 'Beneficios Sociales' },
  { value: 'cese', label: 'Cese y Liquidación' },
];

const ICONOS: Record<string, any> = {
  marco_legal: Scale,
  jornada: Clock,
  descansos: Calendar,
  remuneracion: Coins,
  aportaciones: TrendingUp,
  beneficios: TrendingUp,
  cese: Gavel,
};

export function NormasLaborales() {
  const [normas, setNormas] = useState<Norma[]>([]);
  const [loading, setLoading] = useState(true);
  const [regimen, setRegimen] = useState<string>('todos');
  const [categoria, setCategoria] = useState<string>('todas');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    if (regimen !== 'todos') params.set('regimen', regimen);
    if (categoria !== 'todas') params.set('categoria', categoria);
    fetch(`/api/normas?${params}`)
      .then(r => r.json())
      .then(data => { if (!cancelled) { setNormas(data); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [regimen, categoria]);

  // Agrupar por categoría
  const porCategoria: Record<string, Norma[]> = {};
  for (const n of normas) {
    if (!porCategoria[n.categoria]) porCategoria[n.categoria] = [];
    porCategoria[n.categoria].push(n);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Normas Laborales Peruanas</h2>
        <p className="text-sm text-muted-foreground">
          Marco legal vigente con base normativa y ejemplos prácticos por régimen.
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Régimen</label>
              <Select value={regimen} onValueChange={setRegimen}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los regímenes</SelectItem>
                  {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Categoría</label>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIAS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Cargando normas...</div>
      ) : normas.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          <FileX className="mx-auto mb-3 h-10 w-10 opacity-30" />
          No hay normas que coincidan con los filtros.
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(porCategoria).map(([cat, items]) => {
            const Icon = ICONOS[cat] || BookOpen;
            const catLabel = CATEGORIAS.find(c => c.value === cat)?.label || cat;
            return (
              <Card key={cat}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-4 w-4 text-primary" />
                    {catLabel}
                    <Badge variant="secondary" className="ml-1">{items.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {items.map((n) => (
                      <AccordionItem key={n.id} value={n.id}>
                        <AccordionTrigger className="text-sm hover:no-underline">
                          <div className="text-left pr-2">
                            <div className="font-medium">{n.titulo}</div>
                            <div className="text-xs text-muted-foreground mt-1">{n.baseLegal}</div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            <div>
                              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Norma</div>
                              <p className="text-sm leading-relaxed">{n.contenido}</p>
                            </div>
                            {n.ejemplo && (
                              <div className="rounded-md border-l-4 border-primary bg-primary/5 p-3">
                                <div className="text-xs font-semibold uppercase tracking-wide text-primary mb-1 flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" /> Ejemplo práctico
                                </div>
                                <p className="text-sm leading-relaxed">{n.ejemplo}</p>
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Badge variant="outline" className="text-xs">{REGIMENES_INFO[n.regimen as Regimen]?.label || n.regimen}</Badge>
                              <Badge variant="outline" className="text-xs">{n.baseLegal}</Badge>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
