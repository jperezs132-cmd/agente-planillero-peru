-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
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

-- CreateTable
CREATE TABLE "Parametro" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "descripcion" TEXT,
    "categoria" TEXT NOT NULL DEFAULT 'general',
    "fuente" TEXT,
    "fechaVigencia" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Parametro_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_ruc_key" ON "Organization"("ruc");

-- CreateIndex
CREATE UNIQUE INDEX "Organization_email_key" ON "Organization"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Empresa_organizationId_idx" ON "Empresa"("organizationId");

-- CreateIndex
CREATE INDEX "Trabajador_organizationId_idx" ON "Trabajador"("organizationId");

-- CreateIndex
CREATE INDEX "Trabajador_empresaId_idx" ON "Trabajador"("empresaId");

-- CreateIndex
CREATE INDEX "Adelanto_organizationId_idx" ON "Adelanto"("organizationId");

-- CreateIndex
CREATE INDEX "Planilla_organizationId_idx" ON "Planilla"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "Planilla_empresaId_periodo_key" ON "Planilla"("empresaId", "periodo");

-- CreateIndex
CREATE UNIQUE INDEX "Parametro_clave_key" ON "Parametro"("clave");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trabajador" ADD CONSTRAINT "Trabajador_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Adelanto" ADD CONSTRAINT "Adelanto_trabajadorId_fkey" FOREIGN KEY ("trabajadorId") REFERENCES "Trabajador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Planilla" ADD CONSTRAINT "Planilla_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetallePlanilla" ADD CONSTRAINT "DetallePlanilla_planillaId_fkey" FOREIGN KEY ("planillaId") REFERENCES "Planilla"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetallePlanilla" ADD CONSTRAINT "DetallePlanilla_trabajadorId_fkey" FOREIGN KEY ("trabajadorId") REFERENCES "Trabajador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventoCalendario" ADD CONSTRAINT "EventoCalendario_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

