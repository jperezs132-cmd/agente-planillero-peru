'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, Plus, Pencil, Trash2, Users, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO, type Regimen } from '@/lib/payroll-engine';

interface Empresa {
  id: string;
  ruc: string;
  razonSocial: string;
  nombreComercial: string | null;
  regimen: string;
  direccion: string | null;
  actividadEcon: string | null;
  telefono: string | null;
  email: string | null;
  representante: string | null;
  _count: { trabajadores: number; planillas: number };
}

export function EmpresasManager({ onSelectEmpresa }: { onSelectEmpresa: (id: string) => void }) {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState({
    ruc: '',
    razonSocial: '',
    nombreComercial: '',
    regimen: 'general728',
    direccion: '',
    actividadEcon: '',
    telefono: '',
    email: '',
    representante: '',
  });

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/empresas');
    const data = await res.json();
    setEmpresas(data);
    setLoading(false);
  }

  function openNew() {
    setEditId(null);
    setForm({ ruc: '', razonSocial: '', nombreComercial: '', regimen: 'general728', direccion: '', actividadEcon: '', telefono: '', email: '', representante: '' });
    setOpen(true);
  }

  function openEdit(e: Empresa) {
    setEditId(e.id);
    setForm({
      ruc: e.ruc,
      razonSocial: e.razonSocial,
      nombreComercial: e.nombreComercial || '',
      regimen: e.regimen,
      direccion: e.direccion || '',
      actividadEcon: e.actividadEcon || '',
      telefono: e.telefono || '',
      email: e.email || '',
      representante: e.representante || '',
    });
    setOpen(true);
  }

  async function save() {
    if (!form.ruc || !form.razonSocial) {
      toast.error('RUC y Razón Social son obligatorios');
      return;
    }
    try {
      const url = editId ? `/api/empresas/${editId}` : '/api/empresas';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success(editId ? 'Empresa actualizada' : 'Empresa creada');
      setOpen(false);
      load();
    } catch {
      toast.error('Error al guardar');
    }
  }

  async function del(id: string, nombre: string) {
    if (!confirm(`¿Eliminar la empresa "${nombre}"? Se borrarán también sus trabajadores y planillas.`)) return;
    const res = await fetch(`/api/empresas/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Empresa eliminada');
      load();
    } else toast.error('Error al eliminar');
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Empresas</h2>
          <p className="text-sm text-muted-foreground">{empresas.length} empresa(s) registrada(s)</p>
        </div>
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Nueva Empresa</Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Cargando empresas...</div>
      ) : empresas.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          <Building2 className="mx-auto mb-3 h-10 w-10 opacity-30" />
          No hay empresas registradas. Crea tu primera empresa.
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {empresas.map(e => (
            <Card key={e.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base leading-tight">{e.razonSocial}</CardTitle>
                    {e.nombreComercial && <p className="text-xs text-muted-foreground mt-1">{e.nombreComercial}</p>}
                  </div>
                  <Badge variant="secondary" className="ml-2 text-xs">{REGIMENES_INFO[e.regimen as Regimen]?.label || e.regimen}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">RUC:</span><span className="font-mono">{e.ruc}</span></div>
                {e.actividadEcon && <div className="flex justify-between"><span className="text-muted-foreground">Actividad:</span><span className="text-right">{e.actividadEcon}</span></div>}
                <div className="flex justify-between gap-2 pt-2 border-t">
                  <span className="flex items-center gap-1 text-xs"><Users className="h-3 w-3" /> {e._count.trabajadores} trab.</span>
                  <span className="flex items-center gap-1 text-xs"><FileText className="h-3 w-3" /> {e._count.planillas} planillas</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => onSelectEmpresa(e.id)}>
                    <Users className="mr-1 h-3 w-3" /> Gestionar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(e)}><Pencil className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => del(e.id, e.razonSocial)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Editar Empresa' : 'Nueva Empresa'}</DialogTitle>
            <DialogDescription>Completa los datos de la empresa. Los campos con * son obligatorios.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>RUC *</Label>
                <Input value={form.ruc} onChange={e => setForm({ ...form, ruc: e.target.value })} maxLength={11} />
              </div>
              <div className="space-y-2">
                <Label>Régimen *</Label>
                <Select value={form.regimen} onValueChange={(v) => setForm({ ...form, regimen: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(REGIMENES_INFO).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Razón Social *</Label>
              <Input value={form.razonSocial} onChange={e => setForm({ ...form, razonSocial: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Nombre Comercial</Label>
                <Input value={form.nombreComercial} onChange={e => setForm({ ...form, nombreComercial: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Actividad Económica</Label>
                <Input value={form.actividadEcon} onChange={e => setForm({ ...form, actividadEcon: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Dirección</Label>
                <Input value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Representante Legal</Label>
                <Input value={form.representante} onChange={e => setForm({ ...form, representante: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="rounded-md bg-muted/30 p-3 text-xs text-muted-foreground">
              <strong>Régimen seleccionado:</strong> {REGIMENES_INFO[form.regimen as Regimen]?.label}<br />
              {REGIMENES_INFO[form.regimen as Regimen]?.descripcion}<br />
              <strong>Base legal:</strong> {REGIMENES_INFO[form.regimen as Regimen]?.baseLegal}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={save}>{editId ? 'Guardar cambios' : 'Crear empresa'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
