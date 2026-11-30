'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileSpreadsheet, Upload, Download, CheckCircle2, AlertTriangle, FileDown } from 'lucide-react';
import { toast } from 'sonner';

interface TrabajadorImportado {
  dni: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  cargo: string;
  remuneracion: number;
  regimenPension: string;
  afp: string;
  fechaIngreso: string;
  hijos: number;
  empresaId: string;
  _estado?: 'ok' | 'error';
  _mensaje?: string;
}

export function ImportarExcel() {
  const [empresaId, setEmpresaId] = useState('');
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [trabajadores, setTrabajadores] = useState<TrabajadorImportado[]>([]);
  const [importando, setImportando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useState(() => {
    fetch('/api/empresas').then(r => r.json()).then(setEmpresas);
  });

  function parseCSV(text: string): TrabajadorImportado[] {
    const lines = text.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split('|').map(h => h.trim().toLowerCase());
    const data: TrabajadorImportado[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split('|');
      const row: any = {};
      headers.forEach((h, idx) => row[h] = cols[idx]?.trim() || '');
      data.push({
        dni: row.dni || row.documento || '',
        nombres: row.nombres || row.nombre || '',
        apellidoPaterno: row.apellidopaterno || row.apellido_paterno || row.apellido || '',
        apellidoMaterno: row.apellidomaterno || row.apellido_materno || '',
        cargo: row.cargo || row.puesto || '',
        remuneracion: parseFloat(row.remuneracion || row.sueldo || '0') || 0,
        regimenPension: (row.regimenpension || row.pension || row.sistema || 'onp').toLowerCase(),
        afp: row.afp || '',
        fechaIngreso: row.fechaingreso || row.ingreso || new Date().toISOString().slice(0, 10),
        hijos: parseInt(row.hijos || '0') || 0,
        empresaId,
      });
    }
    return data;
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!empresaId) {
      toast.error('Selecciona una empresa primero');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      // Validar
      const validated = parsed.map(t => {
        if (!t.dni || t.dni.length !== 8) return { ...t, _estado: 'error', _mensaje: 'DNI inválido' };
        if (!t.nombres) return { ...t, _estado: 'error', _mensaje: 'Nombres requeridos' };
        if (!t.apellidoPaterno) return { ...t, _estado: 'error', _mensaje: 'Apellido paterno requerido' };
        if (t.remuneracion < 1230) return { ...t, _estado: 'error', _mensaje: 'Remuneración < RMV' };
        return { ...t, _estado: 'ok' };
      });
      setTrabajadores(validated);
      toast.success(`${validated.filter(t => t._estado === 'ok').length} trabajadores listos para importar`);
    };
    reader.readAsText(file);
  }

  async function importar() {
    const ok = trabajadores.filter(t => t._estado === 'ok');
    if (ok.length === 0) {
      toast.error('No hay trabajadores válidos para importar');
      return;
    }
    setImportando(true);
    let exito = 0;
    let error = 0;
    for (const t of ok) {
      try {
        const res = await fetch('/api/trabajadores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            empresaId: t.empresaId,
            dni: t.dni,
            nombres: t.nombres,
            apellidoPaterno: t.apellidoPaterno,
            apellidoMaterno: t.apellidoMaterno,
            cargo: t.cargo,
            remuneracion: t.remuneracion,
            regimenPension: t.regimenPension === 'afp' ? 'afp' : 'onp',
            afp: t.regimenPension === 'afp' ? (t.afp || 'Habitat') : null,
            fechaIngreso: t.fechaIngreso,
            hijos: t.hijos,
            asignacionFamiliar: t.hijos > 0,
            tipoContrato: 'indeterminado',
            tipoRemuneracion: 'mensual',
            horasSemanales: 48,
            situacion: 'activo',
          }),
        });
        if (res.ok) exito++;
        else error++;
      } catch {
        error++;
      }
    }
    setImportando(false);
    toast.success(`${exito} trabajadores importados${error > 0 ? `, ${error} con error` : ''}`);
    setTrabajadores([]);
  }

  function descargarPlantilla() {
    const csv = [
      'DNI|Apellidos Paterno|Apellido Materno|Nombres|Cargo|Remuneracion|RegimenPension|AFP|FechaIngreso|Hijos',
      '44567890|Vargas|Mendoza|Ana Lucia|Contadora|3000|afp|Habitat|2023-01-15|2',
      '44567891|Ramos|Quispe|Pedro Martin|Operario|1230|onp||2023-01-15|0',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_trabajadores.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const ok = trabajadores.filter(t => t._estado === 'ok').length;
  const errores = trabajadores.filter(t => t._estado === 'error').length;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6" /> Importar desde Excel/CSV
        </h2>
        <p className="text-sm text-muted-foreground">Carga masiva de trabajadores desde un archivo</p>
      </div>

      <Alert>
        <FileDown className="h-4 w-4" />
        <AlertTitle>Formato del archivo</AlertTitle>
        <AlertDescription className="text-xs">
          El archivo debe ser CSV (separado por pipe |) con columnas:
          <strong> DNI | Apellido Paterno | Apellido Materno | Nombres | Cargo | Remuneración | RegimenPension (onp/afp) | AFP | FechaIngreso (YYYY-MM-DD) | Hijos</strong>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Paso 1: Seleccionar empresa y archivo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Empresa destino *</Label>
            <Select value={empresaId} onValueChange={setEmpresaId}>
              <SelectTrigger><SelectValue placeholder="Selecciona empresa" /></SelectTrigger>
              <SelectContent>
                {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.razonSocial}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={descargarPlantilla}>
              <Download className="mr-2 h-4 w-4" /> Descargar plantilla
            </Button>
            <Button onClick={() => fileRef.current?.click()} disabled={!empresaId}>
              <Upload className="mr-2 h-4 w-4" /> Subir archivo CSV
            </Button>
            <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFile} className="hidden" />
          </div>
        </CardContent>
      </Card>

      {trabajadores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              Paso 2: Revisar e importar
              <Badge className="bg-emerald-100 text-emerald-800">{ok} válidos</Badge>
              {errores > 0 && <Badge className="bg-red-100 text-red-800">{errores} con error</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Estado</TableHead>
                    <TableHead className="text-xs">DNI</TableHead>
                    <TableHead className="text-xs">Trabajador</TableHead>
                    <TableHead className="text-xs">Cargo</TableHead>
                    <TableHead className="text-xs">Remun.</TableHead>
                    <TableHead className="text-xs">Pensión</TableHead>
                    <TableHead className="text-xs">Ingreso</TableHead>
                    <TableHead className="text-xs">Mensaje</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trabajadores.map((t, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        {t._estado === 'ok' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell className="text-xs font-mono">{t.dni}</TableCell>
                      <TableCell className="text-xs">{t.apellidoPaterno} {t.apellidoMaterno}, {t.nombres}</TableCell>
                      <TableCell className="text-xs">{t.cargo}</TableCell>
                      <TableCell className="text-xs font-mono">S/ {t.remuneracion.toFixed(0)}</TableCell>
                      <TableCell className="text-xs">{t.regimenPension} {t.afp}</TableCell>
                      <TableCell className="text-xs">{t.fechaIngreso}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{t._mensaje || 'OK'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="p-4 border-t">
              <Button onClick={importar} disabled={ok === 0 || importando} className="w-full">
                {importando ? 'Importando...' : `Importar ${ok} trabajador(es)`}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
