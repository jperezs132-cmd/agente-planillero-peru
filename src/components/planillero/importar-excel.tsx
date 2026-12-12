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
import * as XLSX from 'xlsx';
import { apiFetchArray } from '@/lib/api-fetch';

interface TrabajadorImportado {
  dni: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  cargo: string;
  area?: string;
  remuneracion: number;
  regimenPension: string;
  afp: string;
  cuspp: string;
  fechaIngreso: string;
  hijos: number;
  bancoSueldo?: string;
  ctaBancaria?: string;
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
    apiFetchArray('/api/empresas').then(setEmpresas);
  });

  function parseCSV(text: string): TrabajadorImportado[] {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];
    // Detectar delimitador: pipe, coma, punto y coma o tab
    const sample = lines[0];
    let delim = '|';
    if (sample.includes('|')) delim = '|';
    else if (sample.includes(';')) delim = ';';
    else if (sample.includes('\t')) delim = '\t';
    else delim = ',';
    const headers = sample.split(delim).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ''));
    const data: TrabajadorImportado[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(delim).map(c => c.trim().replace(/^"|"$/g, ''));
      const row: any = {};
      headers.forEach((h, idx) => row[h] = cols[idx] || '');
      data.push({
        dni: (row.dni || row.documento || '').toString().replace(/\.0$/, ''),
        nombres: row.nombres || row.nombre || '',
        apellidoPaterno: row.apellidopaterno || row.apellido_paterno || row.apellido || '',
        apellidoMaterno: row.apellidomaterno || row.apellido_materno || '',
        cargo: row.cargo || row.puesto || '',
        area: row.area || row.departamento || '',
        remuneracion: parseFloat(row.remuneracion || row.sueldo || '0') || 0,
        regimenPension: (row.regimenpension || row.pension || row.sistema || 'onp').toLowerCase(),
        afp: row.afp || '',
        cuspp: (row.cuspp || row.codigocussp || row.cussp || '').toString().toUpperCase(),
        fechaIngreso: (row.fechaingreso || row.ingreso || new Date().toISOString().slice(0, 10)).toString(),
        hijos: parseInt(row.hijos || '0') || 0,
        bancoSueldo: row.banco || row.bancosueldo || '',
        ctaBancaria: row.ctabancaria || row.cuenta || row.numerocuenta || '',
        empresaId,
      });
    }
    return data;
  }

  function parseExcel(arrayBuffer: ArrayBuffer): TrabajadorImportado[] {
    const wb = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
    if (rows.length < 2) return [];
    const headers = rows[0].map((h: any) => h.toString().trim().toLowerCase());
    const data: TrabajadorImportado[] = [];
    for (let i = 1; i < rows.length; i++) {
      const row: any = {};
      headers.forEach((h: string, idx: number) => row[h] = rows[i][idx]);
      if (!row.dni && !row.nombres) continue;
      let fecha = (row.fechaingreso || row.ingreso || '').toString();
      if (row.fechaingreso instanceof Date) {
        fecha = row.fechaingreso.toISOString().slice(0, 10);
      } else if (fecha.includes('/')) {
        // DD/MM/YYYY -> YYYY-MM-DD
        const [d, m, y] = fecha.split('/');
        fecha = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      }
      data.push({
        dni: (row.dni || row.documento || '').toString().replace(/\.0$/, ''),
        nombres: row.nombres || row.nombre || '',
        apellidoPaterno: row.apellidopaterno || row.apellido_paterno || row.apellido || '',
        apellidoMaterno: row.apellidomaterno || row.apellido_materno || '',
        cargo: row.cargo || row.puesto || '',
        area: row.area || row.departamento || '',
        remuneracion: parseFloat(row.remuneracion || row.sueldo || '0') || 0,
        regimenPension: (row.regimenpension || row.pension || row.sistema || 'onp').toLowerCase(),
        afp: row.afp || '',
        cuspp: (row.cuspp || row.codigocussp || row.cussp || '').toString().toUpperCase(),
        fechaIngreso: fecha || new Date().toISOString().slice(0, 10),
        hijos: parseInt(row.hijos || '0') || 0,
        bancoSueldo: row.banco || row.bancosueldo || '',
        ctaBancaria: row.ctabancaria || row.cuenta || row.numerocuenta || '',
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
    const nombre = file.name.toLowerCase();
    if (nombre.endsWith('.xlsx') || nombre.endsWith('.xls')) {
      // Excel real
      const reader = new FileReader();
      reader.onload = (ev) => {
        const buf = ev.target?.result as ArrayBuffer;
        const parsed = parseExcel(buf);
        validarYSetTrabajadores(parsed);
      };
      reader.readAsArrayBuffer(file);
    } else {
      // CSV / TXT
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const parsed = parseCSV(text);
        validarYSetTrabajadores(parsed);
      };
      reader.readAsText(file);
    }
  }

  function validarYSetTrabajadores(parsed: TrabajadorImportado[]) {
    const validated = parsed.map(t => {
      if (!t.dni || t.dni.length !== 8) return { ...t, _estado: 'error' as const, _mensaje: 'DNI inválido (debe tener 8 dígitos)' };
      if (!t.nombres) return { ...t, _estado: 'error' as const, _mensaje: 'Nombres requerido' };
      if (!t.apellidoPaterno) return { ...t, _estado: 'error' as const, _mensaje: 'Apellido paterno requerido' };
      if (t.remuneracion < 1230 && t.remuneracion > 0) return { ...t, _estado: 'error' as const, _mensaje: 'Remuneración < RMV (S/ 1,230)' };
      if (t.remuneracion <= 0) return { ...t, _estado: 'error' as const, _mensaje: 'Remuneración requerida' };
      return { ...t, _estado: 'ok' as const };
    });
    setTrabajadores(validated);
    const okCount = validated.filter(t => t._estado === 'ok').length;
    const errCount = validated.filter(t => t._estado === 'error').length;
    if (okCount > 0) {
      toast.success(`${okCount} trabajadores válidos listos para importar`);
    }
    if (errCount > 0) {
      toast.warning(`${errCount} trabajadores con errores - revísalos en la tabla`);
    }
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
            area: t.area || null,
            remuneracion: t.remuneracion,
            regimenPension: t.regimenPension === 'afp' ? 'afp' : 'onp',
            afp: t.regimenPension === 'afp' ? (t.afp || 'Habitat') : null,
            cuspp: t.cuspp || null,
            bancoSueldo: t.bancoSueldo || null,
            ctaBancaria: t.ctaBancaria || null,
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

  function descargarPlantillaExcel() {
    const ws = XLSX.utils.aoa_to_sheet([
      ['DNI', 'Apellido Paterno', 'Apellido Materno', 'Nombres', 'Cargo', 'Area', 'Remuneracion', 'RegimenPension', 'AFP', 'CUSPP', 'FechaIngreso', 'Hijos', 'Banco', 'CtaBancaria'],
      ['44567890', 'Vargas', 'Mendoza', 'Ana Lucia', 'Asistente Contable', 'Contabilidad', 1700, 'afp', 'Profuturo', 'A1234567890', '2023-01-15', 0, 'BCP', '0011-0123-020123456789'],
      ['44567891', 'Janique', 'Beraun', 'Leydy Valeria', 'Asistente Contable', 'Contabilidad', 1700, 'afp', 'Integra', 'B9876543210', '2023-01-15', 0, 'BBVA', '0011-0145-020123456789'],
      ['44567892', 'Chavez', 'Loayza', 'Maria Elena', 'Operario', 'Produccion', 1230, 'onp', '', '', '2024-03-01', 1, 'Interbank', '200-1234567890'],
      ['44567893', 'Mendoza', 'Rios', 'Carlos Alberto', 'Supervisor', 'Produccion', 2500, 'afp', 'Integra', 'C5555555555', '2022-06-10', 0, 'BCP', '194-1234567890'],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', 'INSTRUCCIONES:', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '1. No cambies los nombres de las columnas (fila 1)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '2. DNI: 8 digitos sin puntos ni guiones', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '3. RegimenPension: onp o afp (minusculas)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '4. AFP: Habitat, Integra, Prima o Profuturo (solo si regimen=afp)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '5. CUSPP: 11 caracteres, se autogenera en mayusculas', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '6. FechaIngreso: YYYY-MM-DD (ej: 2023-01-15)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '7. Remuneracion: minimo S/ 1,230 (RMV vigente)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '8. Hijos menores: entero (0 si no tiene)', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '9. Banco y CtaBancaria: opcionales', '', '', '', '', '', '', '', '', '', '', '', ''],
    ]);
    // Ajustar anchos de columna
    ws['!cols'] = [
      { wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 22 }, { wch: 16 },
      { wch: 13 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 8 },
      { wch: 12 }, { wch: 22 }
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Trabajadores');
    XLSX.writeFile(wb, 'plantilla_trabajadores.xlsx');
  }

  function descargarPlantillaCSV() {
    const csv = [
      'DNI|ApellidoPaterno|ApellidoMaterno|Nombres|Cargo|Area|Remuneracion|RegimenPension|AFP|CUSPP|FechaIngreso|Hijos|Banco|CtaBancaria',
      '44567890|Vargas|Mendoza|Ana Lucia|Asistente Contable|Contabilidad|1700|afp|Profuturo|A1234567890|2023-01-15|0|BCP|0011-0123-020123456789',
      '44567891|Janique|Beraun|Leydy Valeria|Asistente Contable|Contabilidad|1700|afp|Integra|B9876543210|2023-01-15|0|BBVA|0011-0145-020123456789',
      '44567892|Chavez|Loayza|Maria Elena|Operario|Produccion|1230|onp|||2024-03-01|1|Interbank|200-1234567890',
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
        <AlertDescription className="text-xs space-y-1">
          <p>Acepta archivos <strong>.xlsx</strong> (Excel) o <strong>.csv</strong>. Columnas:</p>
          <p className="font-mono text-[10px] bg-muted p-2 rounded">
            DNI · ApellidoPaterno · ApellidoMaterno · Nombres · Cargo · Area · Remuneracion · RegimenPension (onp/afp) · AFP · CUSPP · FechaIngreso (YYYY-MM-DD) · Hijos · Banco · CtaBancaria
          </p>
          <p>Campos mínimos: <strong>DNI, Nombres, ApellidoPaterno, Remuneracion, FechaIngreso</strong>. Los demás son opcionales. Remuneración ≥ S/ 1,230.</p>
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

          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={descargarPlantillaExcel}>
              <FileSpreadsheet className="mr-2 h-4 w-4" /> Descargar plantilla Excel (.xlsx)
            </Button>
            <Button variant="outline" onClick={descargarPlantillaCSV}>
              <Download className="mr-2 h-4 w-4" /> Descargar plantilla CSV
            </Button>
            <Button onClick={() => fileRef.current?.click()} disabled={!empresaId}>
              <Upload className="mr-2 h-4 w-4" /> Subir archivo
            </Button>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.txt" onChange={handleFile} className="hidden" />
          </div>
          {!empresaId && (
            <p className="text-xs text-amber-600">⚠ Selecciona una empresa antes de subir el archivo</p>
          )}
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
