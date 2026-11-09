'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CreditCard, IdCard, Search, CheckCircle2, AlertTriangle, XCircle, User, Building2, Info } from 'lucide-react';
import { toast } from 'sonner';

interface DniResult {
  valido: boolean;
  dni: string;
  formato: boolean;
  mensaje: string;
  consultado: boolean;
  titular?: { nombres: string; apellidoPaterno: string; apellidoMaterno: string };
  fuente?: string;
  requiereToken?: boolean;
  observaciones: string[];
}

interface CuentaResult {
  valido: boolean;
  tipo: 'cuenta' | 'cci' | 'desconocido';
  banco?: { codigo: string; nombre: string; abrev: string };
  errores: string[];
  observaciones: string[];
  formatoLimpio?: string;
}

export function Verificadores() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Verificadores</h2>
        <p className="text-sm text-muted-foreground">
          Verifica DNI (con consulta a EsSalud) y cuentas bancarias peruanas
        </p>
      </div>

      <Tabs defaultValue="dni">
        <TabsList>
          <TabsTrigger value="dni" className="gap-2"><IdCard className="h-4 w-4" /> Verificador de DNI</TabsTrigger>
          <TabsTrigger value="cuenta" className="gap-2"><CreditCard className="h-4 w-4" /> Verificador de Cuentas</TabsTrigger>
        </TabsList>
        <TabsContent value="dni" className="mt-4">
          <VerificadorDNI />
        </TabsContent>
        <TabsContent value="cuenta" className="mt-4">
          <VerificadorCuenta />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function VerificadorDNI() {
  const [dni, setDni] = useState('');
  const [resultado, setResultado] = useState<DniResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [tokenApisperu, setTokenApisperu] = useState('');
  const [tokenApiPeruDev, setTokenApiPeruDev] = useState('');
  const [mostrarTokens, setMostrarTokens] = useState(false);

  async function verificar() {
    if (dni.replace(/\D/g, '').length !== 8) {
      toast.error('El DNI debe tener 8 dígitos');
      return;
    }
    setLoading(true);
    setResultado(null);
    try {
      const res = await fetch('/api/verificar/dni', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dni,
          tokenApisperu: tokenApisperu || undefined,
          tokenApiPeruDev: tokenApiPeruDev || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResultado(data);
      if (data.consultado && data.titular) {
        toast.success(`Titular encontrado: ${data.titular.nombres} ${data.titular.apellidoPaterno}`);
      } else if (data.valido) {
        if (data.requiereToken) {
          toast.info('DNI válido por formato. Configura un token para consulta RENIEC.');
        } else {
          toast.info('DNI válido por formato, titular no encontrado');
        }
      } else {
        toast.error('DNI inválido');
      }
    } catch {
      toast.error('Error al verificar DNI');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><IdCard className="h-5 w-5" /> Verificador de DNI</CardTitle>
          <CardDescription>Valida el formato y consulta el titular en RENIEC vía apisperu.com</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dni">Número de DNI (8 dígitos)</Label>
            <Input
              id="dni"
              placeholder="Ej: 44567890"
              maxLength={8}
              value={dni}
              onChange={e => setDni(e.target.value.replace(/\D/g, ''))}
              onKeyDown={e => e.key === 'Enter' && verificar()}
            />
            <p className="text-xs text-muted-foreground">Solo 8 dígitos numéricos</p>
          </div>

          <Button onClick={verificar} disabled={loading || dni.length !== 8} className="w-full">
            {loading ? (
              <><span className="animate-spin mr-2">⏳</span> Consultando...</>
            ) : (
              <><Search className="mr-2 h-4 w-4" /> Verificar DNI</>
            )}
          </Button>

          <Button variant="ghost" size="sm" onClick={() => setMostrarTokens(!mostrarTokens)} className="w-full text-xs">
            {mostrarTokens ? 'Ocultar' : 'Mostrar'} configuración de API (opcional)
          </Button>

          {mostrarTokens && (
            <div className="space-y-3 rounded-md border bg-muted/30 p-3">
              <div className="text-xs font-semibold">Configuración de APIs (opcional)</div>
              <div className="space-y-2">
                <Label className="text-xs">Token apisperu.com (gratis, 1000 consultas/mes)</Label>
                <Input
                  type="password"
                  placeholder="Ingresa tu token de apisperu.com"
                  value={tokenApisperu}
                  onChange={e => setTokenApisperu(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Regístrate gratis en <span className="font-mono">apisperu.com</span> → obtén tu token
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Token apiperu.dev (alternativa)</Label>
                <Input
                  type="password"
                  placeholder="Ingresa tu token de apiperu.dev"
                  value={tokenApiPeruDev}
                  onChange={e => setTokenApiPeruDev(e.target.value)}
                />
              </div>
            </div>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>¿Cómo funciona?</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <div><strong>1.</strong> Valida el formato (8 dígitos).</div>
              <div><strong>2.</strong> Si hay token configurado, consulta <strong>RENIEC</strong> vía apisperu.com (datos oficiales).</div>
              <div><strong>3.</strong> Sin token: busca en la base local de trabajadores registrados (para demostración).</div>
              <div className="text-muted-foreground mt-1">
                Para DNIs de tus trabajadores ya registrados (ej. <span className="font-mono">44567890</span>) funcionará sin token.
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resultado</CardTitle>
          <CardDescription>Datos del titular y validación</CardDescription>
        </CardHeader>
        <CardContent>
          {!resultado ? (
            <div className="flex h-64 items-center justify-center text-center text-sm text-muted-foreground">
              <div>
                <IdCard className="mx-auto mb-3 h-10 w-10 opacity-30" />
                Ingresa un DNI y presiona "Verificar"
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Estado */}
              <div className={`rounded-lg p-4 border ${resultado.valido ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                <div className="flex items-center gap-2 mb-1">
                  {resultado.valido ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-700" />
                  )}
                  <span className={`font-semibold ${resultado.valido ? 'text-emerald-800' : 'text-red-800'}`}>
                    {resultado.valido ? 'DNI VÁLIDO' : 'DNI INVÁLIDO'}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">{resultado.mensaje}</div>
              </div>

              {/* Datos del DNI */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">DNI consultado:</span>
                  <span className="font-mono font-bold">{resultado.dni}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Formato:</span>
                  <Badge variant={resultado.formato ? 'default' : 'destructive'} className="text-xs">
                    {resultado.formato ? 'Válido' : 'Inválido'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Titular encontrado:</span>
                  <Badge variant={resultado.consultado ? 'default' : 'secondary'} className="text-xs">
                    {resultado.consultado ? 'Sí' : 'No'}
                  </Badge>
                </div>
                {resultado.fuente && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fuente:</span>
                    <span className="text-xs">{resultado.fuente}</span>
                  </div>
                )}
              </div>

              {/* Titular */}
              {resultado.titular && (
                <>
                  <Separator />
                  <div className="rounded-lg bg-primary/5 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <User className="h-4 w-4" /> Datos del Titular
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <div className="text-xs text-muted-foreground">Nombres</div>
                        <div className="font-medium">{resultado.titular.nombres || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Apellido Paterno</div>
                        <div className="font-medium">{resultado.titular.apellidoPaterno || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Apellido Materno</div>
                        <div className="font-medium">{resultado.titular.apellidoMaterno || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Nombre completo</div>
                        <div className="font-medium text-xs">
                          {`${resultado.titular.apellidoPaterno} ${resultado.titular.apellidoMaterno}, ${resultado.titular.nombres}`.trim()}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Aviso si requiere token */}
              {resultado.requiereToken && (
                <Alert className="border-amber-200 bg-amber-50">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <AlertTitle className="text-amber-800">Consulta RENIEC disponible</AlertTitle>
                  <AlertDescription className="text-xs text-amber-700">
                    Para consultar cualquier DNI contra la base oficial de RENIEC, registra tu token gratuito en <span className="font-mono">apisperu.com</span> (1000 consultas gratis/mes). Luego ingrésalo en la configuración de arriba.
                  </AlertDescription>
                </Alert>
              )}

              {/* Observaciones */}
              {resultado.observaciones.length > 0 && (
                <div className="space-y-1">
                  {resultado.observaciones.map((o, i) => (
                    <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                      <Info className="h-3 w-3 mt-0.5 shrink-0" /> {o}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function VerificadorCuenta() {
  const [cuenta, setCuenta] = useState('');
  const [resultado, setResultado] = useState<CuentaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [bancos, setBancos] = useState<Array<{ codigo: string; nombre: string; abrev: string; longitudCuenta: number[] }>>([]);

  async function cargarBancos() {
    const res = await fetch('/api/verificar/cuenta');
    const data = await res.json();
    setBancos(data.bancos);
  }

  async function verificar() {
    if (!cuenta.trim()) {
      toast.error('Ingresa un número de cuenta');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/verificar/cuenta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cuenta }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResultado(data);
      if (data.valido) {
        toast.success(`Cuenta válida${data.banco ? ` - ${data.banco.nombre}` : ''}`);
      } else {
        toast.error('Cuenta inválida');
      }
    } catch {
      toast.error('Error al verificar cuenta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Verificador de Cuenta Bancaria</CardTitle>
          <CardDescription>Valida número de cuenta o CCI (20 dígitos) e identifica el banco</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cuenta">Número de cuenta o CCI</Label>
            <Input
              id="cuenta"
              placeholder="Ej: 194-1234567-0-12 (cuenta) o 00219400123456701234 (CCI)"
              value={cuenta}
              onChange={e => setCuenta(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && verificar()}
            />
            <p className="text-xs text-muted-foreground">
              Acepta dígitos con guiones/espacios (se ignoran). Cuenta: 12-14 dígitos · CCI: 20 dígitos
            </p>
          </div>
          <Button onClick={verificar} disabled={loading || !cuenta.trim()} className="w-full">
            {loading ? 'Verificando...' : <><Search className="mr-2 h-4 w-4" /> Verificar Cuenta</>}
          </Button>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>¿Qué hace y qué NO hace este verificador?</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <div><strong>SÍ hace:</strong> Valida formato (longitud correcta), identifica el banco por CCI (3 primeros dígitos = código SBS), muestra el desglose del CCI.</div>
              <div><strong>NO hace:</strong> No obtiene el titular de la cuenta. En Perú, el nombre del titular de una cuenta bancaria es información protegida por la SBS y solo la entrega el banco al propio titular (con DNI) o vía orden judicial/SUNAT. Para verificar titular: pide al trabajador su boleta de pago o estado de cuenta donde conste el nombre.</div>
              <div className="mt-1"><strong>CCI (20 dígitos)</strong>: identifica banco exacto. <strong>Número de cuenta (12-14)</strong>: identifica bancos compatibles por longitud.</div>
            </AlertDescription>
          </Alert>

          <details>
            <summary className="cursor-pointer text-sm font-medium hover:underline">Ver listado de bancos peruanos</summary>
            <Button size="sm" variant="link" onClick={cargarBancos} className="p-0 h-auto">Cargar listado</Button>
            {bancos.length > 0 && (
              <ScrollArea className="h-48 mt-2 border rounded-md p-2">
                <div className="space-y-1 text-xs">
                  {bancos.map(b => (
                    <div key={b.codigo} className="flex justify-between border-b pb-1">
                      <span><span className="font-mono">{b.codigo}</span> · {b.nombre}</span>
                      <span className="text-muted-foreground">{b.longitudCuenta.join('/')}d</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </details>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resultado</CardTitle>
          <CardDescription>Validación y datos del banco</CardDescription>
        </CardHeader>
        <CardContent>
          {!resultado ? (
            <div className="flex h-64 items-center justify-center text-center text-sm text-muted-foreground">
              <div>
                <CreditCard className="mx-auto mb-3 h-10 w-10 opacity-30" />
                Ingresa una cuenta o CCI y presiona "Verificar"
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`rounded-lg p-4 border ${resultado.valido ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                <div className="flex items-center gap-2 mb-1">
                  {resultado.valido ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-700" />
                  )}
                  <span className={`font-semibold ${resultado.valido ? 'text-emerald-800' : 'text-red-800'}`}>
                    {resultado.valido ? 'CUENTA VÁLIDA' : 'CUENTA INVÁLIDA'}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {resultado.tipo === 'cci' ? 'CCI (Código Interbancario)' : resultado.tipo === 'cuenta' ? 'Número de cuenta' : 'Formato no reconocido'}
                </div>
              </div>

              {resultado.formatoLimpio && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Número (limpio):</span>
                  <span className="font-mono font-bold text-xs">{resultado.formatoLimpio}</span>
                </div>
              )}

              {resultado.banco && (
                <div className="rounded-lg bg-primary/5 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Building2 className="h-4 w-4" /> Banco Detectado
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nombre:</span>
                      <span className="font-medium">{resultado.banco.nombre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Abreviatura:</span>
                      <span className="font-medium">{resultado.banco.abrev}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Código SBS:</span>
                      <span className="font-mono">{resultado.banco.codigo}</span>
                    </div>
                  </div>
                </div>
              )}

              {resultado.errores.length > 0 && (
                <div className="space-y-1">
                  {resultado.errores.map((e, i) => (
                    <div key={i} className="text-xs text-red-600 flex items-start gap-1">
                      <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" /> {e}
                    </div>
                  ))}
                </div>
              )}

              {resultado.observaciones.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold uppercase text-muted-foreground">Detalle</div>
                    {resultado.observaciones.map((o, i) => (
                      <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                        <Info className="h-3 w-3 mt-0.5 shrink-0" /> {o}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
