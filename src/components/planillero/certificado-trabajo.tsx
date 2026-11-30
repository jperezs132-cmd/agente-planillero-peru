'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FileText, Printer, User, Building2 } from 'lucide-react';

interface TrabajadorInfo {
  id: string;
  nombreCompleto: string;
  dni: string;
  cargo: string | null;
  remuneracion: number;
  fechaIngreso: string;
  empresa: { razonSocial: string; ruc: string; regimen: string };
}

export function CertificadoTrabajo() {
  const [trabajadores, setTrabajadores] = useState<TrabajadorInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [trabSeleccionado, setTrabSeleccionado] = useState('');
  const [fechaEmision, setFechaEmision] = useState(new Date().toISOString().slice(0, 10));
  const [destinatario, setDestinatario] = useState('');

  useMemo(() => {
    fetch('/api/trabajadores')
      .then(r => r.json())
      .then(data => {
        setTrabajadores(data);
        setLoading(false);
      });
  }, []);

  const trabajador = trabajadores.find(t => t.id === trabSeleccionado);

  function generar() {
    if (!trabajador) return;
    const win = window.open('', '', 'width=800,height=1000');
    if (!win) return;
    const t = trabajador;
    const fi = new Date(t.fechaIngreso);
    const fe = new Date(fechaEmision);
    const anosServicio = fe.getFullYear() - fi.getFullYear();

    win.document.write(`
      <html><head><title>Certificado de Trabajo - ${t.nombreCompleto}</title>
      <style>
        body{font-family:Georgia,serif;padding:50px;color:#222;line-height:1.8}
        .empresa{text-align:center;margin-bottom:30px;border-bottom:2px solid #0a7d28;padding-bottom:15px}
        .empresa h1{font-size:18px;margin:0;color:#0a7d28}
        .empresa p{font-size:11px;color:#666;margin:2px 0}
        .titulo{text-align:center;font-size:22px;font-weight:bold;margin:30px 0;text-transform:uppercase;letter-spacing:2px}
        .cuerpo{font-size:14px;text-align:justify;margin:20px 0}
        .cuerpo strong{font-weight:bold}
        .firma{margin-top:80px;text-align:center}
        .firma-linea{border-top:1px solid #333;width:300px;margin:0 auto 5px}
        .firma-nombre{font-weight:bold;font-size:13px}
        .firma-cargo{font-size:11px;color:#666}
        .sello{text-align:center;margin-top:30px;color:#999;font-size:10px}
      </style></head><body>
      <div class="empresa">
        <h1>${t.empresa.razonSocial}</h1>
        <p>RUC: ${t.empresa.ruc}</p>
        <p>Régimen Laboral: ${t.empresa.regimen}</p>
      </div>

      <div class="titulo">Certificado de Trabajo</div>

      <div class="cuerpo">
        <p>${t.empresa.razonSocial}, con RUC N° ${t.empresa.ruc}, certifica que <strong>${t.nombreCompleto}</strong>,
        identificado(a) con Documento Nacional de Identidad N° <strong>${t.dni}</strong>,
        ha laborado y/o labora en nuestra empresa desempeñando el cargo de <strong>${t.cargo || 'trabajador'}</strong>,
        con fecha de ingreso <strong>${fi.toLocaleDateString('es-PE')}</strong>.</p>

        <p>El(la) referido(a) trabajador(a) viene percibiendo una remuneración mensual de
        <strong>S/ ${t.remuneracion.toFixed(2)} (${numeroALetras(t.remuneracion)} Y 00/100 Soles)</strong>.</p>

        <p>El tiempo de servicios a la fecha es de <strong>${anosServicio} año(s)</strong>.</p>

        <p>El presente certificado se expide a pedido del interesado${destinatario ? ` para ser presentado a <strong>${destinatario}</strong>` : ''}
        y para los fines que estime convenientes.</p>

        <p>Lima, ${fe.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.</p>
      </div>

      <div class="firma">
        <div class="firma-linea"></div>
        <div class="firma-nombre">REPRESENTANTE LEGAL</div>
        <div class="firma-cargo">${t.empresa.razonSocial}</div>
      </div>

      <div class="sello">
        Certificado generado por Agente Planillero Perú · ${fe.toLocaleDateString('es-PE')}<br>
        Documento válido sin firma manuscrita según Ley N° 27269
      </div>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
  }

  function numeroALetras(n: number): string {
    const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const especiales = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve'];
    const decenas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
    const miles = ['', 'mil', 'dos mil', 'tres mil', 'cuatro mil', 'cinco mil', 'seis mil', 'siete mil', 'ocho mil', 'nueve mil'];

    if (n === 0) return 'cero';
    if (n < 10) return unidades[n];
    if (n < 20) return especiales[n - 10];
    if (n < 100) {
      const d = Math.floor(n / 10);
      const u = n % 10;
      return u === 0 ? decenas[d] : `${decenas[d]} y ${unidades[u]}`;
    }
    if (n < 1000) {
      const c = Math.floor(n / 100);
      const resto = n % 100;
      return resto === 0 ? centenas[c] : `${centenas[c]} ${numeroALetras(resto)}`;
    }
    if (n < 10000) {
      const m = Math.floor(n / 1000);
      const resto = n % 1000;
      return resto === 0 ? miles[m] : `${miles[m]} ${numeroALetras(resto)}`;
    }
    return n.toString();
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6" /> Certificado de Trabajo
        </h2>
        <p className="text-sm text-muted-foreground">Documento legal con datos del trabajador para trámites</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generar Certificado</CardTitle>
          <CardDescription>Selecciona el trabajador y genera el certificado en PDF</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Trabajador *</Label>
              {loading ? (
                <div className="text-sm text-muted-foreground">Cargando...</div>
              ) : (
                <Select value={trabSeleccionado} onValueChange={setTrabSeleccionado}>
                  <SelectTrigger><SelectValue placeholder="Selecciona trabajador" /></SelectTrigger>
                  <SelectContent>
                    {trabajadores.map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.nombreCompleto} — {t.empresa.razonSocial}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label>Fecha de Emisión</Label>
              <Input type="date" value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Destinatario (opcional)</Label>
            <Input placeholder="Ej: Banco de Crédito del Perú / Embassy of USA / etc." value={destinatario} onChange={e => setDestinatario(e.target.value)} />
          </div>

          {trabajador && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
              <div className="text-sm font-semibold text-blue-900 mb-1 flex items-center gap-2">
                <User className="h-4 w-4" /> {trabajador.nombreCompleto}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div><span className="text-blue-700">DNI:</span> <span className="font-medium">{trabajador.dni}</span></div>
                <div><span className="text-blue-700">Cargo:</span> <span className="font-medium">{trabajador.cargo || '-'}</span></div>
                <div><span className="text-blue-700">Ingreso:</span> <span className="font-medium">{new Date(trabajador.fechaIngreso).toLocaleDateString('es-PE')}</span></div>
                <div><span className="text-blue-700">Sueldo:</span> <span className="font-medium">S/ {trabajador.remuneracion.toFixed(2)}</span></div>
              </div>
            </div>
          )}

          <Button onClick={generar} disabled={!trabajador} className="w-full">
            <Printer className="mr-2 h-4 w-4" /> Generar e Imprimir Certificado
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
