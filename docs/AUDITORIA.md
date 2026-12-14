# Auditoría técnica — hallazgos y estado

Estado al implementar la rama `mejoras-auditoria`. Los puntos marcados **PENDIENTE** requieren
una decisión (idealmente de un contador o laboralista) antes de cambiar el cálculo.

## Hecho
- Autorización por organización en las APIs; middleware que valida el JWT; `/api/admin/init` protegido.
- Tasas legales en un solo archivo (`src/lib/tasas.ts`) con fuente y vigencia.
- **EsSalud agrario corregido de 4% a 6%** (Ley 31969, ene 2024 – dic 2028). Cita legal corregida: Ley 31110.
- Pruebas del motor v1 con valores calculados a mano (`npm run test`) y CI en GitHub Actions.
- Errores de tipos corregidos; `tsc` limpio salvo la generación de Prisma (se genera en CI).
- Contraseña mínima de 10 caracteres con letras y números; límite de intentos en login,
  registro y recuperación (en memoria: para un límite global usar Redis/Upstash).

## PENDIENTE — cálculo (alto impacto)
1. **Tres lugares calculan planilla** (`payroll-engine.ts`, `payroll-engine-v2.ts` y `planilla-multi-regimen.tsx`). Unificar en un motor.
2. **Quinta categoría (v1)**: proyecta `ingreso del mes × 12`; no incluye las 2 gratificaciones y usa un umbral fijo de S/ 3,208. Probablemente retiene de menos para sueldos de ≈ S/ 2,750–3,208 y para altos ingresos.
3. **Quinta categoría (v2)**: usa el mes de hoy por defecto y divide el impuesto anual entre 12/9/8/5/4/1 **sin restar lo ya retenido**; en diciembre retiene el impuesto anual completo (puede dar neto negativo).
4. **v2 `mesCompleto`** usa la fecha del servidor y paga a trabajadores mensuales solo por días no domingo (24/30).
5. **Valor hora extra** con tres divisores distintos (v1: 205.7 h, v2: 208 h; práctica común: sueldo/30/8 = 240 h).
6. Microempresa y CAS excluidos de quinta categoría "por niveles de remuneración": validar con un contador.
7. El módulo Configuración (parámetros en BD) no alimenta los motores.
8. Valores sin verificar en `tasas.ts` (marcados "POR VERIFICAR"): prima AFP, comisiones AFP, SENATI, EsSalud Vida, tope asegurable, UIT.
9. Cita del bono de cierre de faena agrario ("Ley 31047") a revisar contra la Ley 31110 y su reglamento.

## PENDIENTE — otros
- Aritmética de dinero con `number`: pasar a céntimos enteros o `decimal.js` y definir regla de redondeo.
- Quitar `ignoreBuildErrors` de `next.config.ts` cuando el CI esté en verde.
- Valores por defecto `organizationId = "default"` en el esquema Prisma: pueden mezclar datos; migrar.
- Registro de auditoría (quién cambió qué), respaldos y revisión de la Ley de Protección de Datos Personales.
- Eliminar carpetas sin uso (`examples`, `mini-services`, `upload`, `download`, `.zscripts`).
- Componentes de 700+ líneas y navegación sin URLs por módulo.
