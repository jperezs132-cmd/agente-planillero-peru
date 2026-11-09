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
        body: JSON.stringify({ dni }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResultado(data);
      if (data.consultado && data.titular) {
        toast.success(`Titular encontrado: ${data.titular.nombres} ${data.titular.apellidoPaterno}`);
      } else if (data.valido) {
        toast.info('DNI válido por formato, pero no se encontró titular en EsSalud');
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
          <CardDescription>Valida el formato y consulta el titular en la base de EsSalud</CardDescription>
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
              <><span className="animate-spin mr-2">⏳</span> Consultando EsSalud...</>
            ) : (
              <><Search className="mr-2 h-4 w-4" /> Verificar DNI</>
            )}
          </Button>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>¿Cómo funciona?</AlertTitle>
            <AlertDescription className="text-xs">
              El sistema valida el formato (8 dígitos) y consulta la API pública de <strong>EsSalud (Acreditación de Asegurados)</strong>, que devuelve los nombres del titular si está registrado. No todos los DNIs aparecen (solo asegurados). La fuente oficial es RENIEC, pero no tiene API pública gratuita.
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
                  <span className="text-muted-foreground">Consultado en EsSalud:</span>
                  <Badge variant={resultado.consultado ? 'default' : 'secondary'} className="text-xs">
                    {resultado.consultado ? 'Encontrado' : 'No encontrado'}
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
            <AlertTitle>¿Cómo identificar tu banco?</AlertTitle>
            <AlertDescription className="text-xs">
              <strong>CCI (20 dígitos)</strong>: los primeros 3 identifican el banco. <strong>Número de cuenta</strong>: la longitud varía por banco (12-14 dígitos). Para identificarlo sin CCI, regístralo con el banco del trabajador.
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
