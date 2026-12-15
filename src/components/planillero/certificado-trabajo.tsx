'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { FileText, Printer, User, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetchArray } from '@/lib/api-fetch';

interface TrabajadorRaw {
  id: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  dni: string;
  cargo: string | null;
  area: string | null;
  remuneracion: number;
  fechaIngreso: string;
  tipoContrato: string;
  regimenPension: string;
  afp: string | null;
  asignacionFamiliar: boolean;
  hijos: number;
  empresa: { razonSocial: string; ruc: string; regimen: string; direccion: string | null; representante: string | null };
}

function construirNombreCompleto(t: TrabajadorRaw): string {
  return `${t.apellidoPaterno} ${t.apellidoMaterno}, ${t.nombres}`.trim();
}

function calcularAnosServicio(fechaIngreso: string, fechaEmision: string): { anos: number; meses: number; dias: number } {
  const fi = new Date(fechaIngreso);
  const fe = new Date(fechaEmision);
  let anos = fe.getFullYear() - fi.getFullYear();
  let meses = fe.getMonth() - fi.getMonth();
  let dias = fe.getDate() - fi.getDate();

  if (dias < 0) {
    meses--;
    const mesAnterior = new Date(fe.getFullYear(), fe.getMonth(), 0);
    dias += mesAnterior.getDate();
  }
  if (meses < 0) {
    anos--;
    meses += 12;
  }
  return { anos: Math.max(0, anos), meses: Math.max(0, meses), dias: Math.max(0, dias) };
}

// Convierte número a letras con soporte para decimales y números grandes
function numeroALetras(n: number): string {
  const entero = Math.floor(n);
  const decimal = Math.round((n - entero) * 100);

  function convertir(num: number): string {
    if (num === 0) return 'cero';
    if (num < 0) return 'menos ' + convertir(-num);

    const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const especiales = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
    const decenas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

    if (num < 10) return unidades[num];
    if (num < 20) return especiales[num - 10];
    if (num < 100) {
      const d = Math.floor(num / 10);
      const u = num % 10;
      if (num === 22) return 'veintidós';
      if (num === 23) return 'veintitrés';
      if (num === 26) return 'veintiséis';
      if (u === 0) return decenas[d];
      return `${decenas[d]} y ${unidades[u]}`;
    }
    if (num < 1000) {
      const c = Math.floor(num / 100);
      const resto = num % 100;
      if (num === 100) return 'cien';
      return resto === 0 ? centenas[c] : `${centenas[c]} ${convertir(resto)}`;
    }
    if (num < 1000000) {
      const miles = Math.floor(num / 1000);
      const resto = num % 1000;
      const prefijo = miles === 1 ? 'mil' : miles < 100 ? convertir(miles) + ' mil' : convertir(miles).replace('mil ', '').includes('mil') ? convertir(miles) : convertir(miles) + ' mil';
      return resto === 0 ? prefijo : `${prefijo} ${convertir(resto)}`;
    }
    if (num < 1000000000) {
      const millones = Math.floor(num / 1000000);
      const resto = num % 1000000;
      const prefijo = millones === 1 ? 'un millón' : convertir(millones) + ' millones';
      return resto === 0 ? prefijo : `${prefijo} ${convertir(resto)}`;
    }
    return num.toString();
  }

  let resultado = convertir(entero);
  if (decimal > 0) {
    resultado += ` con ${decimal}/100`;
  } else {
    resultado += ' con 00/100';
  }
  return resultado;
}

export function CertificadoTrabajo() {
  const [trabajadores, setTrabajadores] = useState<TrabajadorRaw[]>([]);
  const [loading, setLoading] = useState(true);
  const [trabSeleccionado, setTrabSeleccionado] = useState('');
  const [fechaEmision, setFechaEmision] = useState(new Date().toISOString().slice(0, 10));
  const [destinatario, setDestinatario] = useState('');
  const [ciudad, setCiudad] = useState('Lima');
  const [trabajadorActivo, setTrabajadorActivo] = useState(true);
  const [fechaCese, setFechaCese] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // CORREGIDO: useEffect en lugar de useMemo
  useEffect(() => {
    apiFetchArray('/api/trabajadores')
      .then(data => {
        setTrabajadores(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const trabajador = trabajadores.find(t => t.id === trabSeleccionado);

  function generar() {
    if (!trabajador) {
      toast.error('Selecciona un trabajador');
      return;
    }

    const t = trabajador;
    const nombreCompleto = construirNombreCompleto(t);
    const fi = new Date(t.fechaIngreso);
    const fe = new Date(fechaEmision);
    const { anos, meses, dias } = calcularAnosServicio(t.fechaIngreso, fechaEmision);

    // Remuneración total con asignación familiar
    const asigFam = t.asignacionFamiliar ? 123 : 0;
    const remuneracionTotal = t.remuneracion + asigFam;

    // Texto de tiempo de servicio
    let tiempoTexto = '';
    if (anos > 0) tiempoTexto += `${anos} año(s)`;
    if (meses > 0) tiempoTexto += `${anos > 0 ? ', ' : ''}${meses} mes(es)`;
    if (dias > 0 && !trabajadorActivo) tiempoTexto += ` y ${dias} día(s)`;
    if (!tiempoTexto) tiempoTexto = 'menos de un mes';

    // Texto de estado del trabajador
    const estadoTexto = trabajadorActivo
      ? 'labora actualmente en nuestra empresa'
      : `laboró en nuestra empresa hasta el ${new Date(fechaCese || fechaEmision).toLocaleDateString('es-PE')}`;

    // Tipo de contrato
    const tipoContratoTexto: Record<string, string> = {
      'indeterminado': 'contrato a plazo indeterminado',
      'plazo_fijo': 'contrato a plazo fijo',
      'obra': 'contrato por obra',
      'servicio': 'contrato por servicio',
      'casual': 'contrato casual',
      'cas': 'contrato administrativo de servicios (CAS)',
      'jornal': 'contrato por jornal',
    };
    const contratoTexto = tipoContratoTexto[t.tipoContrato] || 'relación laboral';

    const win = window.open('', '', 'width=850,height=1100');
    if (!win) {
      toast.error('Permite las ventanas emergentes para generar el certificado');
      return;
    }

    const remuneracionLetras = numeroALetras(remuneracionTotal);

    win.document.write(`
      <html><head><title>Certificado de Trabajo - ${nombreCompleto}</title>
      <style>
        @page { margin: 2cm; }
        body{font-family:'Times New Roman',Georgia,serif;padding:40px;color:#222;line-height:1.8;font-size:13px}
        .empresa{text-align:center;margin-bottom:25px;border-bottom:3px solid #0a7d28;padding-bottom:15px}
        .empresa h1{font-size:20px;margin:0;color:#0a7d28;font-weight:bold}
        .empresa p{font-size:11px;color:#666;margin:3px 0}
        .titulo{text-align:center;font-size:24px;font-weight:bold;margin:35px 0;text-transform:uppercase;letter-spacing:3px;color:#0a7d28}
        .cuerpo{font-size:14px;text-align:justify;margin:25px 0;line-height:2}
        .cuerpo strong{font-weight:bold}
        .cuerpo p{margin:15px 0;text-indent:30px}
        .datos-box{border:1px solid #ddd;border-radius:5px;padding:15px;margin:20px 0;background:#fafafa}
        .datos-box table{width:100%;border-collapse:collapse}
        .datos-box td{padding:4px 8px;font-size:12px;border-bottom:1px solid #eee}
        .datos-box td:first-child{font-weight:bold;color:#555;width:35%}
        .firma{margin-top:80px;text-align:center}
        .firma-linea{border-top:1px solid #333;width:280px;margin:0 auto 5px}
        .firma-nombre{font-weight:bold;font-size:13px}
        .firma-cargo{font-size:11px;color:#666}
        .sello{text-align:center;margin-top:25px;color:#999;font-size:9px;border-top:1px solid #eee;padding-top:10px}
        .ciudad-fecha{text-align:right;margin:20px 0;font-size:13px;font-style:italic}
      </style></head><body>

      <div class="empresa">
        <h1>${t.empresa.razonSocial}</h1>
        <p>RUC: ${t.empresa.ruc}</p>
        ${t.empresa.direccion ? `<p>${t.empresa.direccion}</p>` : ''}
        <p>Régimen Laboral: ${t.empresa.regimen}</p>
      </div>

      <div class="titulo">CERTIFICADO DE TRABAJO</div>

      <div class="cuerpo">
        <p>A quien corresponda:</p>

        <p>La empresa <strong>${t.empresa.razonSocial}</strong>, con RUC N° <strong>${t.empresa.ruc}</strong>,
        debidamente representada por su ${t.empresa.representante ? 'representante legal' : 'gerencia'},
        tiene el agrado de certificar que <strong>${nombreCompleto}</strong>,
        identificado(a) con Documento Nacional de Identidad (DNI) N° <strong>${t.dni}</strong>,
        ${estadoTexto}, desempeñando el cargo de <strong>${t.cargo || 'trabajador'}</strong>${t.area ? ` en el área de <strong>${t.area}</strong>` : ''}.</p>

        <p>El(la) referido(a) trabajador(a) ingresó a prestar servicios bajo modalidad de <strong>${contratoTexto}</strong>,
        con fecha <strong>${fi.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}</strong>.</p>

        <p>El tiempo de servicios ${trabajadorActivo ? 'a la fecha' : 'al momento del cese'} es de <strong>${tiempoTexto}</strong>.</p>

        <p>La remuneración mensual que percibe${trabajadorActivo ? '' : 'ía'} el(la) trabajador(a)
        es de <strong>S/ ${remuneracionTotal.toFixed(2)} (${remuneracionLetras} Soles)</strong>${t.asignacionFamiliar ? `, incluyendo asignación familiar por S/ ${asigFam.toFixed(2)}` : ''}.</p>

        ${t.regimenPension === 'afp' && t.afp
          ? `<p>El(la) trabajador(a) se encuentra afiliado(a) al Sistema Privado de Pensiones (AFP ${t.afp}).</p>`
          : t.regimenPension === 'onp'
          ? `<p>El(la) trabajador(a) se encuentra afiliado(a) al Sistema Nacional de Pensiones (ONP).</p>`
          : ''
        }

        <p>El presente certificado se expide a petición de parte interesada${destinatario ? ` para ser presentado ante <strong>${destinatario}</strong>` : ''}
        y para los fines que estime convenientes.</p>
      </div>

      <div class="ciudad-fecha">
        ${ciudad}, ${fe.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </div>

      <div class="firma">
        <div class="firma-linea"></div>
        <div class="firma-nombre">${t.empresa.representante || 'REPRESENTANTE LEGAL'}</div>
        <div class="firma-cargo">Representante Legal<br>${t.empresa.razonSocial}</div>
      </div>

      <div class="sello">
        Documento generado por Agente Planillero Perú · ${fe.toLocaleDateString('es-PE')}<br>
        Conforme al Art. 49 del D.S. 001-97-TR (TUO de la Ley de Productividad y Competitividad Laboral)
      </div>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 300);
    toast.success('Certificado generado correctamente');
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6" /> Certificado de Trabajo
        </h2>
        <p className="text-sm text-muted-foreground">Documento legal conforme al Art. 49 del D.S. 001-97-TR</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generar Certificado</CardTitle>
          <CardDescription>Selecciona el trabajador y completa los datos para generar el certificado</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Trabajador *</Label>
              {loading ? (
                <div className="text-sm text-muted-foreground">Cargando trabajadores...</div>
              ) : (
                <Select value={trabSeleccionado} onValueChange={setTrabSeleccionado}>
                  <SelectTrigger><SelectValue placeholder="Selecciona trabajador" /></SelectTrigger>
                  <SelectContent>
                    {trabajadores.map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        {construirNombreCompleto(t)} — {t.empresa?.razonSocial || 'Sin empresa'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label>Fecha de Emisión *</Label>
              <Input type="date" value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Ciudad de emisión</Label>
              <Input value={ciudad} onChange={e => setCiudad(e.target.value)} placeholder="Lima, Arequipa, Trujillo..." />
            </div>
            <div className="space-y-2">
              <Label>Destinatario (opcional)</Label>
              <Input placeholder="Ej: Banco BCP / Embassy / AFP Habitat..." value={destinatario} onChange={e => setDestinatario(e.target.value)} />
            </div>
          </div>

          {/* Estado del trabajador */}
          <div className="rounded-md border p-3 bg-muted/20 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm">Trabajador activo</Label>
                <p className="text-xs text-muted-foreground">
                  {trabajadorActivo ? 'Constancia de trabajo (sigue laborando)' : 'Certificado de cese (ya no labora)'}
                </p>
              </div>
              <Switch checked={trabajadorActivo} onCheckedChange={setTrabajadorActivo} />
            </div>
            {!trabajadorActivo && (
              <div className="space-y-2">
                <Label className="text-xs">Fecha de cese</Label>
                <Input type="date" value={fechaCese} onChange={e => setFechaCese(e.target.value)} />
              </div>
            )}
          </div>

          {/* Datos del trabajador seleccionado */}
          {trabajador && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
              <div className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <User className="h-4 w-4" /> {construirNombreCompleto(trabajador)}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                <div><span className="text-blue-700">DNI:</span> <span className="font-medium">{trabajador.dni}</span></div>
                <div><span className="text-blue-700">Cargo:</span> <span className="font-medium">{trabajador.cargo || '-'}</span></div>
                <div><span className="text-blue-700">Área:</span> <span className="font-medium">{trabajador.area || '-'}</span></div>
                <div><span className="text-blue-700">Ingreso:</span> <span className="font-medium">{new Date(trabajador.fechaIngreso).toLocaleDateString('es-PE')}</span></div>
                <div><span className="text-blue-700">Sueldo:</span> <span className="font-medium">S/ {trabajador.remuneracion.toFixed(2)}</span></div>
                <div><span className="text-blue-700">Contrato:</span> <span className="font-medium">{trabajador.tipoContrato}</span></div>
                <div><span className="text-blue-700">Pensión:</span> <span className="font-medium">{trabajador.regimenPension === 'afp' ? `AFP ${trabajador.afp}` : 'ONP'}</span></div>
                <div><span className="text-blue-700">Asig. Fam.:</span> <span className="font-medium">{trabajador.asignacionFamiliar ? 'Sí' : 'No'}</span></div>
                <div><span className="text-blue-700">Empresa:</span> <span className="font-medium">{trabajador.empresa?.razonSocial || '-'}</span></div>
              </div>
              {(() => {
                const { anos, meses } = calcularAnosServicio(trabajador.fechaIngreso, fechaEmision);
                return (
                  <div className="mt-2 pt-2 border-t border-blue-200 text-xs">
                    <span className="text-blue-700">Tiempo de servicio:</span>{' '}
                    <Badge variant="outline" className="text-xs">{anos} año(s), {meses} mes(es)</Badge>
                  </div>
                );
              })()}
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={generar} disabled={!trabajador} className="flex-1">
              <Printer className="mr-2 h-4 w-4" /> Generar e Imprimir Certificado
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Información legal */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-4 text-xs">
          <div className="font-semibold text-amber-800 mb-1">Marco Legal</div>
          <p className="text-amber-700">
            El certificado de trabajo se rige por el <strong>Art. 49 del D.S. 001-97-TR</strong> (TUO de la Ley de Productividad
            y Competitividad Laboral), que establece la obligación del empleador de entregar constancia de trabajo al trabajador
            que cesare, dentro de las 48 horas siguientes. La negativa injustificada genera multa.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
