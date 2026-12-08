-- ============================================
-- Agente Planillero Perú — Migración v2 Multi-tenant
-- EJECUTAR EN: Supabase SQL Editor
-- https://supabase.com/dashboard/project/bonfbedxinkkvcusfrvo/sql/new
--
-- ESTE SCRIPT:
-- 1. Borra todas las tablas existentes (data demo se siembra después)
-- 2. Crea el nuevo schema con Organization + organizationId + logoUrl
-- 3. Es seguro ejecutarlo múltiples veces (DROP IF EXISTS)
-- ============================================

-- Dropear tablas en orden de dependencias
DROP TABLE IF EXISTS "DetallePlanilla" CASCADE;
DROP TABLE IF EXISTS "Adelanto" CASCADE;
DROP TABLE IF EXISTS "Planilla" CASCADE;
DROP TABLE IF EXISTS "EventoCalendario" CASCADE;
DROP TABLE IF EXISTS "Trabajador" CASCADE;
DROP TABLE IF EXISTS "Empresa" CASCADE;
DROP TABLE IF EXISTS "NormaLaboral" CASCADE;
DROP TABLE IF EXISTS "Parametro" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;
DROP TABLE IF EXISTS "Organization" CASCADE;

-- ============ ORGANIZATION (tenant) ============
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "ruc" TEXT NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "nombreComercial" TEXT,
    "email" TEXT NOT NULL,
    "telefono" TEXT,
    "direccion" TEXT,
    "representante" TEXT,
    "logoUrl" TEXT,
    "colorPrimario" TEXT NOT NULL DEFAULT '#0f766e',
    "plan" TEXT NOT NULL DEFAULT 'free',
    "limiteTrabajadores" INTEGER NOT NULL DEFAULT 5,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "fechaTrial" TIMESTAMP(3),
    "fechaSuscripcion" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Organization_ruc_key" ON "Organization"("ruc");
CREATE UNIQUE INDEX "Organization_email_key" ON "Organization"("email");

-- ============ USER ============
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'org_admin',
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ EMPRESA ============
CREATE TABLE "Empresa" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL DEFAULT 'default',
    "ruc" TEXT NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "nombreComercial" TEXT,
    "regimen" TEXT NOT NULL,
    "direccion" TEXT,
    "actividadEcon" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "representante" TEXT,
    "inicioOperaciones" TIMESTAMP(3),
    "logoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Empresa_organizationId_idx" ON "Empresa"("organizationId");

ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ TRABAJADOR ============
CREATE TABLE "Trabajador" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL DEFAULT 'default',
    "empresaId" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidoPaterno" TEXT NOT NULL,
    "apellidoMaterno" TEXT NOT NULL,
    "fechaNacimiento" TIMESTAMP(3),
    "sexo" TEXT,
    "direccion" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "cargo" TEXT,
    "area" TEXT,
    "fechaIngreso" TIMESTAMP(3) NOT NULL,
    "fechaCese" TIMESTAMP(3),
    "tipoContrato" TEXT NOT NULL,
    "regimenPension" TEXT NOT NULL,
    "afp" TEXT,
    "cuspp" TEXT,
    "bancoSueldo" TEXT,
    "ctaBancaria" TEXT,
    "situacion" TEXT NOT NULL DEFAULT 'activo',
    "hijos" INTEGER NOT NULL DEFAULT 0,
    "asignacionFamiliar" BOOLEAN NOT NULL DEFAULT false,
    "horasSemanales" INTEGER NOT NULL DEFAULT 48,
    "horasDiarias" INTEGER NOT NULL DEFAULT 8,
    "jornadaPattern" TEXT NOT NULL DEFAULT 'lun_sab_8h',
    "diasLaboradosMes" INTEGER NOT NULL DEFAULT 26,
    "remuneracion" DOUBLE PRECISION NOT NULL,
    "tipoRemuneracion" TEXT NOT NULL DEFAULT 'mensual',
    "esDiscapacitado" BOOLEAN NOT NULL DEFAULT false,
    "sindicalizado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Trabajador_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Trabajador_organizationId_idx" ON "Trabajador"("organizationId");
CREATE INDEX "Trabajador_empresaId_idx" ON "Trabajador"("empresaId");

ALTER TABLE "Trabajador" ADD CONSTRAINT "Trabajador_empresaId_fkey"
    FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ ADELANTO ============
CREATE TABLE "Adelanto" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL DEFAULT 'default',
    "trabajadorId" TEXT NOT NULL,
    "periodo" TEXT NOT NULL,
    "monto" DOUBLE PRECISION NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Adelanto_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Adelanto_organizationId_idx" ON "Adelanto"("organizationId");

ALTER TABLE "Adelanto" ADD CONSTRAINT "Adelanto_trabajadorId_fkey"
    FOREIGN KEY ("trabajadorId") REFERENCES "Trabajador"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ PLANILLA ============
CREATE TABLE "Planilla" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL DEFAULT 'default',
    "empresaId" TEXT NOT NULL,
    "periodo" TEXT NOT NULL,
    "regimen" TEXT NOT NULL,
    "fechaGenerada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'borrador',
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Planilla_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Planilla_empresaId_periodo_key" ON "Planilla"("empresaId", "periodo");
CREATE INDEX "Planilla_organizationId_idx" ON "Planilla"("organizationId");

ALTER TABLE "Planilla" ADD CONSTRAINT "Planilla_empresaId_fkey"
    FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ DETALLE PLANILLA ============
CREATE TABLE "DetallePlanilla" (
    "id" TEXT NOT NULL,
    "planillaId" TEXT NOT NULL,
    "trabajadorId" TEXT NOT NULL,
    "diasLaborados" INTEGER NOT NULL DEFAULT 30,
    "horasNormales" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "horasExtras25" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "horasExtras35" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "horasExtras100" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "remuneracionBasica" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "asignacionFamiliar" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "horasExtrasMonto" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bonificaciones" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gratificaciones" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "otrosHaberes" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalIngresos" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "onp" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "afpAporte" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "afpPrima" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "afpComision" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "afpSeguro" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "retencion5ta" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "otrosDescuentos" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalDescuentos" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "essalud" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "essaludVida" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "senati" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "netoPagar" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DetallePlanilla_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "DetallePlanilla" ADD CONSTRAINT "DetallePlanilla_planillaId_fkey"
    FOREIGN KEY ("planillaId") REFERENCES "Planilla"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DetallePlanilla" ADD CONSTRAINT "DetallePlanilla_trabajadorId_fkey"
    FOREIGN KEY ("trabajadorId") REFERENCES "Trabajador"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ NORMA LABORAL (global) ============
CREATE TABLE "NormaLaboral" (
    "id" TEXT NOT NULL,
    "regimen" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "baseLegal" TEXT NOT NULL,
    "ejemplo" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NormaLaboral_pkey" PRIMARY KEY ("id")
);

-- ============ EVENTO CALENDARIO ============
CREATE TABLE "EventoCalendario" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL,
    "tipo" TEXT NOT NULL,
    "recurrente" TEXT,
    "empresaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EventoCalendario_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "EventoCalendario" ADD CONSTRAINT "EventoCalendario_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ PARAMETRO (global) ============
CREATE TABLE "Parametro" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "descripcion" TEXT,
    "categoria" TEXT NOT NULL DEFAULT 'general',
    "fuente" TEXT,
    "fechaVigencia" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Parametro_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Parametro_clave_key" ON "Parametro"("clave");

-- ============================================
-- LISTO. Ejecuta ahora POST /api/admin/init
-- desde la consola del navegador para sembrar datos.
-- ============================================
