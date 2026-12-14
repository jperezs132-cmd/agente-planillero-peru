'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Plus, Pencil, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO } from '@/lib/payroll-engine';

interface Trabajador {
  id: string;
  dni: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  cargo: string | null;
  area: string | null;
  remuneracion: number;
  tipoRemuneracion: string;
  regimenPension: string;
  afp: string | null;
  asignacionFamiliar: boolean;
  hijos: number;
  situacion: string;
  fechaIngreso: string;
  tipoContrato: string;
  empresa: { id: string; razonSocial: string; regimen: string };
}

export function TrabajadoresManager({ empresaId, onBack }: { empresaId: string; onBack: () => void }) {
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [empresa, setEmpresa] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const blankForm = {
    dni: '', nombres: '', apellidoPaterno: '', apellidoMaterno: '',
    cargo: '', area: '', remuneracion: 1230, tipoRemuneracion: 'mensual',
    regimenPension: 'onp', afp: 'Habitat', asignacionFamiliar: false, hijos: 0,
    tipoContrato: 'indeterminado', fechaIngreso: new Date().toISOString().slice(0, 10),
    telefono: '', email: '', direccion: '',
    horasSemanales: 48, horasDiarias: 8, jornadaPattern: 'lun_sab_8h', diasLaboradosMes: 26,
  };
  const [form, setForm] = useState<any>(blankForm);

  useEffect(() => {
    load();
    loadEmpresa();
  }, [empresaId]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`/api/trabajadores?empresaId=${empresaId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTrabajadores(Array.isArray(data) ? data : []);
    } catch {
      setTrabajadores([]);
    } finally {
      setLoading(false);
    }
  }
  async function loadEmpresa() {
    try {
      const res = await fetch(`/api/empresas/${empresaId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setEmpresa(data);
    } catch {
      // empresa no encontrada
    }
  }

  function openNew() {
    setEditId(null);
    setForm(blankForm);
    setOpen(true);
  }
  function openEdit(t: Trabajador) {
    setEditId(t.id);
    setForm({
      dni: t.dni, nombres: t.nombres, apellidoPaterno: t.apellidoPaterno, apellidoMaterno: t.apellidoMaterno,
      cargo: t.cargo || '', area: t.area || '', remuneracion: t.remuneracion, tipoRemuneracion: t.tipoRemuneracion,
      regimenPension: t.regimenPension, afp: t.afp || 'Habitat', asignacionFamiliar: t.asignacionFamiliar,
      hijos: t.hijos, tipoContrato: t.tipoContrato, fechaIngreso: t.fechaIngreso.slice(0, 10),
      telefono: '', email: '', direccion: '',
    });
    setOpen(true);
  }

  async function save() {
    if (!form.dni || !form.nombres || !form.apellidoPaterno) {
      toast.error('DNI, nombres y apellido paterno son obligatorios');
      return;
    }
    try {
      const body = { ...form, empresaId };
      const url = editId ? `/api/trabajadores/${editId}` : '/api/trabajadores';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      toast.success(editId ? 'Trabajador actualizado' : 'Trabajador creado');
      setOpen(false);
      load();
    } catch { toast.error('Error al guardar'); }
  }

  async function del(id: string, nombre: string) {
    if (!confirm(`¿Eliminar al trabajador "${nombre}"?`)) return;
    const res = await fetch(`/api/trabajadores/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Trabajador eliminado'); load(); }
  }

  const fmt = (n: number) => `S/ ${n.toFixed(2)}`;
  const fullName = (t: Trabajador) => `${t.apellidoPaterno} ${t.apellidoMaterno}, ${t.nombres}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Volver</Button>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">{empresa?.razonSocial}</h2>
          <p className="text-sm text-muted-foreground">
            RUC {empresa?.ruc} · {empresa && REGIMENES_INFO[empresa.regimen as keyof typeof REGIMENES_INFO]?.label}
          </p>
        </div>
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Nuevo Trabajador</Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Trabajadores ({trabajadores.length})</CardTitle></CardHeader>
        <CardContent>
          {loading ? <div className="text-center py-8 text-muted-foreground">Cargando...</div> :
            trabajadores.length === 0 ? <div className="text-center py-8 text-muted-foreground">
              <User className="mx-auto mb-2 h-8 w-8 opacity-30" /> No hay trabajadores registrados.
            </div> :
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Trabajador</TableHead>
                    <TableHead>DNI</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Contrato</TableHead>
                    <TableHead>Pensión</TableHead>
                    <TableHead className="text-right">Remuneración</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trabajadores.map(t => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">{fullName(t)}</TableCell>
                      <TableCell className="font-mono text-xs">{t.dni}</TableCell>
                      <TableCell>{t.cargo || '-'}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{t.tipoContrato}</Badge></TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{t.regimenPension === 'afp' ? `AFP ${t.afp}` : t.regimenPension === 'onp' ? 'ONP' : 'Sin sistema'}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {fmt(t.remuneracion)}<span className="text-xs text-muted-foreground">/{t.tipoRemuneracion === 'diario' ? 'día' : 'mes'}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={t.situacion === 'activo' ? 'default' : 'destructive'} className="text-xs">{t.situacion}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(t)}><Pencil className="h-3 w-3" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => del(t.id, fullName(t))}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          }
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Editar Trabajador' : 'Nuevo Trabajador'}</DialogTitle>
            <DialogDescription>Completa los datos. Los campos con * son obligatorios.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-2">
            {/* Datos personales */}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Datos personales</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2"><Label>DNI *</Label><Input value={form.dni} onChange={e => setForm({ ...form, dni: e.target.value })} maxLength={8} placeholder="8 dígitos" /></div>
                <div className="space-y-2"><Label>Nombres *</Label><Input value={form.nombres} onChange={e => setForm({ ...form, nombres: e.target.value })} placeholder="Ej: Juan Carlos" /></div>
                <div className="space-y-2"><Label>Apellido Paterno *</Label><Input value={form.apellidoPaterno} onChange={e => setForm({ ...form, apellidoPaterno: e.target.value })} /></div>
                <div className="space-y-2"><Label>Apellido Materno</Label><Input value={form.apellidoMaterno} onChange={e => setForm({ ...form, apellidoMaterno: e.target.value })} /></div>
                <div className="space-y-2"><Label>Cargo</Label><Input value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="Ej: Operario" /></div>
                <div className="space-y-2"><Label>Área</Label><Input value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} placeholder="Ej: Producción" /></div>
              </div>
            </div>

            <Separator />

            {/* Datos contractuales */}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Datos contractuales</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Tipo Contrato</Label>
                  <Select value={form.tipoContrato} onValueChange={(v) => setForm({ ...form, tipoContrato: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="indeterminado">Indeterminado</SelectItem>
                      <SelectItem value="plazo_fijo">Plazo fijo</SelectItem>
                      <SelectItem value="obra">Por obra</SelectItem>
                      <SelectItem value="servicio">Por servicio</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="cas">CAS</SelectItem>
                      <SelectItem value="jornal">Jornal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sistema Pensión</Label>
                  <Select value={form.regimenPension} onValueChange={(v) => setForm({ ...form, regimenPension: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="onp">ONP</SelectItem>
                      <SelectItem value="afp">AFP</SelectItem>
                      <SelectItem value="ninguno">Ninguno</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.regimenPension === 'afp' && (
                  <div className="space-y-2">
                    <Label>AFP</Label>
                    <Select value={form.afp} onValueChange={(v) => setForm({ ...form, afp: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Integra">Integra</SelectItem>
                        <SelectItem value="Habitat">Habitat</SelectItem>
                        <SelectItem value="Prima">Prima</SelectItem>
                        <SelectItem value="Profuturo">Profuturo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Remuneración */}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Remuneración y fechas</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Remuneración (S/)</Label>
                  <Input type="number" step="0.01" value={form.remuneracion} onChange={e => setForm({ ...form, remuneracion: parseFloat(e.target.value) })} placeholder="Mín. S/ 1,230" />
                </div>
                <div className="space-y-2">
                  <Label>Tipo Remuneración</Label>
                  <Select value={form.tipoRemuneracion} onValueChange={(v) => setForm({ ...form, tipoRemuneracion: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mensual">Mensual</SelectItem>
                      <SelectItem value="diario">Diario (jornal)</SelectItem>
                      <SelectItem value="quincenal">Quincenal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fecha Ingreso</Label>
                  <Input type="date" value={form.fechaIngreso} onChange={e => setForm({ ...form, fechaIngreso: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                <div className="space-y-2">
                  <Label>N° Hijos menores</Label>
                  <Input type="number" min={0} value={form.hijos} onChange={e => setForm({ ...form, hijos: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Switch id="asig" checked={form.asignacionFamiliar} onCheckedChange={(v) => setForm({ ...form, asignacionFamiliar: v })} />
                  <Label htmlFor="asig">Recibe asignación familiar</Label>
                </div>
              </div>
            </div>

            {/* Jornada y horas variables */}
            <Separator />
            <div className="space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Jornada y horas (variable según régimen)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de jornada</Label>
                  <Select
                    value={form.jornadaPattern || 'lun_sab_8h'}
                    onValueChange={(v) => {
                      const patterns: Record<string, {horasSem: number, horasDia: number, dias: number}> = {
                        'lun_sab_8h': { horasSem: 48, horasDia: 8, dias: 26 },
                        'lun_vie_8h': { horasSem: 40, horasDia: 8, dias: 22 },
                        'lun_dom_8h': { horasSem: 56, horasDia: 8, dias: 30 },
                        'lun_sab_7h': { horasSem: 42, horasDia: 7, dias: 26 },
                        'turno_12h': { horasSem: 48, horasDia: 12, dias: 15 },
                        'acumulativa': { horasSem: 48, horasDia: 8, dias: 26 },
                      };
                      const p = patterns[v] || patterns['lun_sab_8h'];
                      setForm({ ...form, jornadaPattern: v, horasSemanales: p.horasSem, horasDiarias: p.horasDia, diasLaboradosMes: p.dias });
                    }}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lun_sab_8h">Lun-Sáb 8h/día (48h sem, 26 días, 208h mes)</SelectItem>
                      <SelectItem value="lun_vie_8h">Lun-Vie 8h/día (40h sem, 22 días, 173h mes)</SelectItem>
                      <SelectItem value="lun_dom_8h">Lun-Dom 8h/día (56h sem, 30 días, 243h mes)</SelectItem>
                      <SelectItem value="lun_sab_7h">Lun-Sáb 7h/día (42h sem, 26 días, 182h mes)</SelectItem>
                      <SelectItem value="turno_12h">Turno 12h (minero, 48h sem prom, 15 días)</SelectItem>
                      <SelectItem value="acumulativa">Jornada acumulativa (agrario, variable)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Días laborados del mes</Label>
                  <Input
                    type="number"
                    min={0}
                    max={30}
                    value={form.diasLaboradosMes ?? 26}
                    onChange={e => setForm({ ...form, diasLaboradosMes: parseInt(e.target.value) || 26 })}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Horas semanales: {form.horasSemanales || 48} ·
                    Horas diarias: {form.horasDiarias || 8} ·
                    Horas mensuales: {Math.round((form.horasSemanales || 48) * 4.333)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={save}>{editId ? 'Guardar cambios' : 'Crear trabajador'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
