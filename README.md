# 🇵🇪 Agente Planillero Perú

Sistema integral de gestión de planillas de remuneraciones para Perú, con soporte para **6 regímenes laborales**, cálculos conforme a normativa vigente (SUNAT/MTPE/SBS), y **18 módulos** funcionales.

## ✨ Características principales

### 📊 Gestión
- **Dashboard** con KPIs, gráficos y métricas en tiempo real
- **Empresas** con auto-búsqueda de RUC (razón social desde SUNAT)
- **Trabajadores** con verificación de DNI (EsSalud/RENIEC)
- **Planillas mensuales** con cálculo automático y boletas de pago PDF

### 🧮 Cálculos
- **Planilla Multi-Régimen**: 5 pestañas especializadas (General 728, Construcción Civil, Agrario, Minero, Resumen)
- **Calculadora** individual con detalle paso a paso
- **Cuadro de Cálculos** completo con todas las secciones
- **Liquidación por Cese** con formato legal (CTS, gratificación trunca, vacaciones truncas, indemnización)
- **Certificado de Trabajo** PDF con número en letras
- **Beneficios Sociales** (CTS, gratificaciones, vacaciones, utilidades)

### 🔧 Herramientas
- **Verificadores** de DNI (EsSalud) y cuentas bancarias (CCI)
- **T-REGISTRO / PLAME** con exportación CSV
- **Importar desde Excel/CSV** carga masiva de trabajadores
- **Exportar planilla a Excel** (.csv compatible)
- **Alertas Inteligentes** (vencimientos, aniversarios, anomalías)
- **Historial Comparativo** con gráficos de tendencias
- **Command Palette** (Ctrl+K) para navegación rápida

### 📅 Referencia
- **Normas Laborales**: 28 normas con ejemplos prácticos
- **Calendario Tributario**: vista mensual con feriados nacionales 2026 + aniversarios laborales
- **Configuración de Tasas**: 30 parámetros editables con alerta de desactualización

## 🏗️ Regímenes laborales soportados

| Régimen | Base Legal | Características |
|---|---|---|
| **General (DL 728)** | D.S. 05-95-TR | CTS, gratificaciones, utilidades 10%, vacaciones 30 días |
| **MYPE Microempresa** | Ley 28015 | Sin CTS, sin gratif, vacaciones 15 días |
| **Construcción Civil** | D.S. 011-2019-TR | BUC 32%/30%, CONAFOVICER 2%, utilidades 20% |
| **Régimen Agrario** | Ley 31110 | BETA 30% RMV, EsSalud 6%, CTS 9.72%, gratif 16.66% |
| **Régimen Minero** | D.S. 030-89-TR | IMM (RMV+25%), bonos subsuelo/noche 35%, aporte minero 0.5% |
| **Jornal Diario** | Normas generales | Pago por día, descanso semanal 1/6 |

## 💰 Tasas vigentes implementadas (2026)

| Concepto | Valor | Base Legal |
|---|---|---|
| RMV | S/ 1,230 | D.S. 015-2026-TR (vigente 01/10/2026; 2.º tramo a S/ 1,300 en 1S-2027) |
| UIT | S/ 5,500 | D.S. 301-2025-EF |
| ONP | 13% | D.L. 19990 |
| AFP Aporte | 10% | Ley 25897 |
| AFP Prima | 1.37% | Ley 32123 (reducida) |
| EsSalud General | 9% | Ley 27056 |
| EsSalud Agrario | 6% | Ley 31969 (ene 2024 – dic 2028) |
| Asignación Familiar | S/ 123 | 10% RMV |
| Rem. Máx. Asegurable | S/ 12,732.70 | SBS nov 2026 |

## 🛠️ Stack tecnológico

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Lenguaje**: TypeScript 5
- **Base de datos**: Prisma ORM + PostgreSQL (Supabase)
- **UI**: Tailwind CSS 4 + shadcn/ui + Lucide Icons
- **Gráficos**: Recharts
- **Estado**: React Hooks + TanStack Query
- **Autenticación**: NextAuth.js v4 (disponible)

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/agente-planillero-peru.git
cd agente-planillero-peru

# Instalar dependencias
bun install

# Configurar base de datos
bun run db:push

# Poblar con datos de ejemplo (6 empresas, 14 trabajadores, 28 normas)
bunx tsx scripts/seed.ts

# Iniciar servidor de desarrollo
bun run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── api/                    # API routes (18 endpoints)
│   │   ├── empresas/           # CRUD empresas
│   │   ├── trabajadores/       # CRUD trabajadores + fechas-ingreso
│   │   ├── planillas/          # Generación y detalle de planillas
│   │   ├── parametros/         # Configuración de tasas
│   │   ├── adelantos/          # Adelantos y descuentos
│   │   ├── exportar-planilla/  # Exportar a Excel/CSV
│   │   ├── verificar/          # DNI, RUC, cuenta bancaria
│   │   ├── calculo/            # Cálculo de planilla
│   │   ├── beneficios/         # Beneficios sociales
│   │   ├── normas/             # Normas laborales
│   │   ├── calendario/         # Eventos tributarios
│   │   └── dashboard/          # KPIs consolidados
│   ├── page.tsx                # SPA principal con sidebar
│   └── layout.tsx
├── components/
│   └── planillero/             # 18 componentes de módulos
│       ├── dashboard.tsx
│       ├── planilla-multi-regimen.tsx
│       ├── liquidacion-cese.tsx
│       ├── certificado-trabajo.tsx
│       ├── calculadora-planilla.tsx
│       ├── cuadro-calculos.tsx
│       ├── calendario-tributario.tsx
│       ├── configuracion.tsx
│       └── ...
├── lib/
│   ├── payroll-engine.ts       # Motor de cálculo V1
│   ├── payroll-engine-v2.ts    # Motor V2 (por régimen)
│   ├── feriados-pe.ts          # 48 feriados nacionales 2025-2027
│   ├── validadores-pe.ts       # 30+ bancos peruanos
│   └── db.ts                   # Prisma client
└── prisma/
    └── schema.prisma           # 8 modelos (User, Empresa, Trabajador, Planilla, etc.)
```

## 📋 Módulos del sistema (18)

| # | Módulo | Función |
|---|---|---|
| 1 | Dashboard | KPIs, gráficos, costos consolidados |
| 2 | Planilla Multi-Régimen | 5 pestañas con cálculos por régimen |
| 3 | Empresas | CRUD + auto-búsqueda RUC |
| 4 | Trabajadores | CRUD + jornadas variables (6 patrones) |
| 5 | Planillas | Generación mensual + boletas PDF + exportar Excel |
| 6 | Liquidación por Cese | CTS, gratif trunca, vac truncas, indemnización |
| 7 | Certificado de Trabajo | PDF legal con número en letras |
| 8 | Calculadora | Cálculo individual con detalle |
| 9 | Cuadro de Cálculos | Tabla completa 5 secciones |
| 10 | Beneficios Sociales | CTS, gratif, vac, utilidades |
| 11 | Verificadores | DNI (EsSalud) + Cuentas bancarias (CCI) |
| 12 | Importar Excel | Carga masiva CSV con validación |
| 13 | T-REGISTRO / PLAME | Validación + exportación CSV |
| 14 | Alertas Inteligentes | Vencimientos, aniversarios, anomalías |
| 15 | Historial Comparativo | Tendencias mensuales con gráficos |
| 16 | Normas Laborales | 28 normas con ejemplos |
| 17 | Calendario Tributario | Vista mensual + feriados + aniversarios |
| 18 | Configuración Tasas | 30 parámetros editables + alerta vigencia |

## ⌨️ Atajos de teclado

| Atajo | Acción |
|---|---|
| `Ctrl+K` / `⌘K` | Abrir búsqueda global (Command Palette) |
| `↑↓` | Navegar resultados |
| `Enter` | Seleccionar |
| `Esc` | Cerrar |

## 🧮 Fórmulas implementadas

### CTS (D.S. 001-97-TR)
```
CTS = (RC_CTS ÷ 12 × meses) + (RC_CTS ÷ 360 × días)
RC_CTS = sueldo + asig. familiar + 1/6 gratificación
```

### Gratificación Trunca (Ley 27735)
```
Gratif = (RC ÷ 6) × meses calendario completos
Bonificación = Gratif × 9% (EsSalud)
```

### Vacaciones Truncas (D.S. 012-2021-TR)
```
Vacaciones = (RC ÷ 12 × meses) + (RC ÷ 360 × días)
RC = sueldo + asig. familiar (sin 1/6 gratif)
```

### Quinta Categoría (Art. 53 LIR)
```
Proyección = sueldo × 12 + gratificaciones
Renta neta = Proyección - 7 UIT
Tramos: 8% / 14% / 17% / 20% / 30%
```

## 📝 Licencia

MIT License - Libre uso para fines educativos y comerciales.

## ⚠️ Disclaimer

Este software es una herramienta de apoyo para gestión de planillas. Los cálculos se basan en la normativa peruana vigente a noviembre 2026. **Verifica siempre los resultados contra las fuentes oficiales** (SUNAT, MTPE, SBS) antes de usarlos para declaraciones reales.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Add nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request


## Desarrollo y calidad

```bash
npm run test        # pruebas del motor de cálculo (vitest)
npm run typecheck   # verificación de tipos
```

- Las tasas legales viven en un solo archivo: `src/lib/tasas.ts` (con fuente y vigencia).
- Hallazgos pendientes de la auditoría: ver `docs/AUDITORIA.md`.
- Nunca subas `.env` ni credenciales. Configura las variables en Vercel (ver `.env.example`).
