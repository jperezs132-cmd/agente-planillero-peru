'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FileSpreadsheet, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { REGIMENES_INFO } from '@/lib/payroll-engine';
import { apiFetchArray } from '@/lib/api-fetch';

interface Empresa { id: string; razonSocial: string; ruc: string; regimen: string; }
interface Trabajador {
  id: string; dni: string; nombres: string; apellidoPaterno: string; apellidoMaterno: string;
  cargo: string | null; fechaIngreso: string; regimenPension: string; afp: string | null; cuspp: string | null;
  situacion: string; tipoContrato: string; remuneracion: number;
}

export function TRegistroPlame() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaId, setEmpresaId] = useState<string>('');
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [validaciones, setValidaciones] = useState<Record<string, Array<{tipo: string; msg: string}>>>({});

  useEffect(() => {
    apiFetchArray('/api/empresas').then(setEmpresas);
  }, []);

  useEffect(() => {
    if (empresaId) {
      apiFetchArray(`/api/trabajadores?empresaId=${empresaId}`).then(data => {
        setTrabajadores(data);
        // Validaciones T-REGISTRO
        const val: Record<string, Array<{tipo: string; msg: string}>> = {};
        for (const t of data) {
          const issues: Array<{tipo: string; msg: string}> = [];
          if (!/^\d{8}$/.test(t.dni)) issues.push({ tipo: 'error', msg: 'DNI inválido (debe tener 8 dígitos)' });
          if (t.regimenPension === 'afp' && !t.cuspp) issues.push({ tipo: 'warn', msg: 'Falta CUSPP para AFP' });
          if (t.regimenPension === 'afp' && !t.afp) issues.push({ tipo: 'error', msg: 'Falta AFP seleccionada' });
          if (!t.cargo) issues.push({ tipo: 'warn', msg: 'Cargo no especificado' });
          if (t.remuneracion < 1025 && t.situacion === 'activo') issues.push({ tipo: 'error', msg: 'Remuneración inferior a RMV (S/ 1,025)' });
          if (!t.fechaIngreso) issues.push({ tipo: 'error', msg: 'Sin fecha de ingreso' });
          if (issues.length > 0) val[t.id] = issues;
        }
        setValidaciones(val);
      });
    }
  }, [empresaId]);

  function exportarCSV() {
    if (!empresaId) { toast.error('Selecciona una empresa'); return; }
    const empresa = empresas.find(e => e.id === empresaId);
    const headers = ['NRO', 'DOC_IDENTIDAD', 'TIPO_DOC', 'APELLIDO_PAT', 'APELLIDO_MAT', 'NOMBRES', 'FECHA_INGRESO', 'TIPO_CONTRATO', 'REGIMEN_PENSION', 'AFP', 'CUSPP', 'CARGO', 'REMUNERACION', 'SITUACION'];
    const rows = trabajadores.map((t, i) => [
      i + 1, t.dni, '1', t.apellidoPaterno, t.apellidoMaterno, t.nombres,
      t.fechaIngreso.slice(0, 10), t.tipoContrato, t.regimenPension, t.afp || '', t.cuspp || '',
      t.cargo || '', t.remuneracion.toFixed(2), t.situacion,
    ]);
    const csv = [headers.join('|'), ...rows.map(r => r.join('|'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `T-REGISTRO_${empresa?.ruc}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Archivo T-REGISTRO exportado');
  }

  function exportarPLAME() {
    if (!empresaId) { toast.error('Selecciona una empresa'); return; }
    const empresa = empresas.find(e => e.id === empresaId);
    const headers = ['NRO', 'DNI', 'TRABAJADOR', 'DIAS_LABORADOS', 'REMUNERACION', 'ONP', 'AFP_APORT', 'AFP_PRIMA', 'AFP_COM', 'RET_5TA', 'NETO'];
    const rows = trabajadores.map((t, i) => {
      const base = t.remuneracion;
      const onp = t.regimenPension === 'onp' ? base * 0.13 : 0;
      const afpAport = t.regimenPension === 'afp' ? base * 0.10 : 0;
      const afpPrima = t.regimenPension === 'afp' ? base * 0.0137 : 0; // Prima 2026 (Ley 32123)
      const afpCom = t.regimenPension === 'afp' && t.afp ?
        base * (t.afp === 'Habitat' ? 0.0147 : t.afp === 'Integra' ? 0.0155 : t.afp === 'Profuturo' ? 0.0169 : 0.0160) : 0;
      const neto = base - onp - afpAport - afpPrima - afpCom;
      return [
        i + 1, t.dni, `${t.apellidoPaterno} ${t.apellidoMaterno} ${t.nombres}`,
        30, base.toFixed(2), onp.toFixed(2), afpAport.toFixed(2), afpPrima.toFixed(2), afpCom.toFixed(2),
        '0.00', neto.toFixed(2),
      ];
    });
    const csv = [headers.join('|'), ...rows.map(r => r.join('|'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PLAME_${empresa?.ruc}_${new Date().toISOString().slice(0, 7)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Archivo PLAME exportado');
  }

  const totalIssues = Object.values(validaciones).reduce((a, v) => a + v.length, 0);
  const empresa = empresas.find(e => e.id === empresaId);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">T-REGISTRO y PLAME</h2>
        <p className="text-sm text-muted-foreground">Generación de archivos y validación de datos para declaración mensual</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>¿Qué es T-REGISTRO y PLAME?</AlertTitle>
        <AlertDescription className="text-sm">
          <strong>T-REGISTRO</strong>: declaración de altas/bajas/modificaciones de trabajadores al MTPE. <strong>PLAME</strong>: Planilla Electrónica Mensual con el detalle de pagos del mes. Ambos se presentan el primer día hábil del mes siguiente.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Selecciona Empresa</CardTitle>
          <CardDescription>Elige la empresa para generar los archivos y validar datos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={empresaId} onValueChange={setEmpresaId}>
            <SelectTrigger><SelectValue placeholder="Selecciona empresa" /></SelectTrigger>
            <SelectContent>
              {empresas.map(e => <SelectItem key={e.id} value={e.id}>{e.razonSocial} — RUC {e.ruc}</SelectItem>)}
            </SelectContent>
          </Select>

          {empresa && (
            <div className="rounded-md bg-muted/30 p-3 text-sm">
              <div className="font-medium">{empresa.razonSocial}</div>
              <div className="text-xs text-muted-foreground mt-1">
                RUC: {empresa.ruc} · Régimen: {REGIMENES_INFO[empresa.regimen as keyof typeof REGIMENES_INFO]?.label}
              </div>
            </div>
          )}

          {empresaId && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button onClick={exportarCSV} variant="outline" className="w-full">
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Exportar T-REGISTRO (CSV)
              </Button>
              <Button onClick={exportarPLAME} variant="outline" className="w-full">
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Exportar PLAME (CSV)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {empresaId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              Validación de datos
              {totalIssues === 0 ? (
                <Badge className="bg-emerald-100 text-emerald-800"><CheckCircle2 className="mr-1 h-3 w-3" /> Sin observaciones</Badge>
              ) : (
                <Badge variant="destructive"><AlertTriangle className="mr-1 h-3 w-3" /> {totalIssues} observación(es)</Badge>
              )}
            </CardTitle>
            <CardDescription>Verificación de los datos necesarios para declaración ante MTPE/SUNAT</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trabajador</TableHead>
                  <TableHead>DNI</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Observaciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trabajadores.map(t => {
                  const issues = validaciones[t.id] || [];
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium text-sm">{t.apellidoPaterno} {t.apellidoMaterno}, {t.nombres}</TableCell>
                      <TableCell className="font-mono text-xs">{t.dni}</TableCell>
                      <TableCell><Badge variant={t.situacion === 'activo' ? 'default' : 'destructive'} className="text-xs">{t.situacion}</Badge></TableCell>
                      <TableCell>
                        {issues.length === 0 ? (
                          <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> OK</span>
                        ) : (
                          <ul className="space-y-1">
                            {issues.map((iss, i) => (
                              <li key={i} className={`text-xs flex items-start gap-1 ${iss.tipo === 'error' ? 'text-red-600' : 'text-amber-600'}`}>
                                <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
                                {iss.msg}
                              </li>
                            ))}
                          </ul>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
