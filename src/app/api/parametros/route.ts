import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Parámetros por defecto con valores vigentes 2026
const PARAMETROS_DEFAULT = [
  // Remuneración
  { clave: 'RMV', valor: '1230.00', descripcion: 'Remuneración Mínima Vital', categoria: 'remuneracion', fuente: 'D.S. 2559163-1 (set 2026), vigente desde 01-oct-2026' },
  { clave: 'UIT', valor: '5500.00', descripcion: 'Unidad Impositiva Tributaria 2026', categoria: 'remuneracion', fuente: 'D.S. 301-2025-EF (17-dic-2025)' },
  { clave: 'ASIGNACION_FAMILIAR', valor: '123.00', descripcion: '10% RMV (hijos menores)', categoria: 'remuneracion', fuente: 'Ley 25129, calculado sobre RMV vigente' },
  { clave: 'RMV_DIARIA', valor: '41.00', descripcion: 'RMV / 30 días', categoria: 'remuneracion', fuente: 'Calculado: RMV / 30' },
  { clave: 'REM_MAX_ASEGURABLE', valor: '12732.70', descripcion: 'Remuneración máxima asegurable AFP 2026', categoria: 'remuneracion', fuente: 'SBS nov 2026' },

  // ONP
  { clave: 'ONP', valor: '0.13', descripcion: 'Aporte ONP trabajador (13%)', categoria: 'pensiones', fuente: 'D.L. 19990' },

  // AFP
  { clave: 'AFP_APORTACION', valor: '0.10', descripcion: 'AFP aporte obligatorio (10%)', categoria: 'pensiones', fuente: 'Ley 25897' },
  { clave: 'AFP_PRIMA', valor: '0.0137', descripcion: 'AFP prima de seguro (1.37% Ley 32123)', categoria: 'pensiones', fuente: 'Ley 32123 (reducción de prima)' },
  { clave: 'AFP_INTEGRA', valor: '0.0155', descripcion: 'AFP Integra comisión sobre flujo (1.55%)', categoria: 'pensiones', fuente: 'SBS nov 2026' },
  { clave: 'AFP_HABITAT', valor: '0.0147', descripcion: 'AFP Habitat comisión sobre flujo (1.47%)', categoria: 'pensiones', fuente: 'SBS nov 2026' },
  { clave: 'AFP_PRIMA_AFP', valor: '0.0160', descripcion: 'AFP Prima comisión sobre flujo (1.60%)', categoria: 'pensiones', fuente: 'SBS nov 2026' },
  { clave: 'AFP_PROFUTURO', valor: '0.0169', descripcion: 'AFP Profuturo comisión sobre flujo (1.69%)', categoria: 'pensiones', fuente: 'SBS nov 2026' },

  // EsSalud
  { clave: 'ESSALUD_GENERAL', valor: '0.09', descripcion: 'EsSalud tasa general empleador (9%)', categoria: 'empleador', fuente: 'Ley 27056' },
  { clave: 'ESSALUD_AGRARIO', valor: '0.04', descripcion: 'EsSalud tasa reducida agrario (4%)', categoria: 'empleador', fuente: 'Ley 31047 art. 9' },

  // Otros aportes empleador
  { clave: 'SENATI', valor: '0.0075', descripcion: 'SENATI empresas industriales (0.75%)', categoria: 'empleador', fuente: 'D.L. 11589' },
  { clave: 'CONAFOVICER', valor: '0.02', descripcion: 'CONAFOVICER construcción civil (2%)', categoria: 'empleador', fuente: 'D.S. 011-2019-TR' },
  { clave: 'SCTR_PENSION', valor: '0.0053', descripcion: 'SCTR Pensión (0.53%)', categoria: 'empleador', fuente: 'D.S. 003-2013-SA (referencial)' },
  { clave: 'SCTR_SALUD', valor: '0.0104', descripcion: 'SCTR Salud (1.04%)', categoria: 'empleador', fuente: 'D.S. 003-2013-SA (referencial)' },
  { clave: 'APORTE_MINERO_TRAB', valor: '0.005', descripcion: 'Aporte Complementario Minero trabajador (0.5%)', categoria: 'pensiones', fuente: 'D.S. 030-89-TR' },
  { clave: 'APORTE_MINERO_EMPL', valor: '0.005', descripcion: 'Aporte Complementario Minero empleador (0.5%)', categoria: 'empleador', fuente: 'D.S. 030-89-TR' },
  { clave: 'VIDA_LEY', valor: '20.00', descripcion: 'Vida Ley aporte mensual empleador (S/)', categoria: 'empleador', fuente: 'Ley 26790 (referencial)' },

  // Jornada
  { clave: 'HORAS_SEMANALES', valor: '48', descripcion: 'Jornada semanal estándar', categoria: 'jornada', fuente: 'D.S. 007-2002-TR' },
  { clave: 'HORAS_DIARIAS', valor: '8', descripcion: 'Jornada diaria estándar', categoria: 'jornada', fuente: 'D.S. 007-2002-TR' },
  { clave: 'DIAS_MES', valor: '30', descripcion: 'Días del mes para cálculo', categoria: 'jornada', fuente: 'Estándar contable' },

  // Escala IR 5ta categoría
  { clave: 'IR_DEDUCCION_UIT', valor: '7', descripcion: 'UIT de deducción 5ta categoría (7 UIT)', categoria: 'impuestos', fuente: 'Art. 46 LIR' },
  { clave: 'IR_TRAMO1', valor: '0.08', descripcion: 'IR tramo 1: hasta 5 UIT (8%)', categoria: 'impuestos', fuente: 'Art. 53 LIR' },
  { clave: 'IR_TRAMO2', valor: '0.14', descripcion: 'IR tramo 2: 5-20 UIT (14%)', categoria: 'impuestos', fuente: 'Art. 53 LIR' },
  { clave: 'IR_TRAMO3', valor: '0.17', descripcion: 'IR tramo 3: 20-35 UIT (17%)', categoria: 'impuestos', fuente: 'Art. 53 LIR' },
  { clave: 'IR_TRAMO4', valor: '0.20', descripcion: 'IR tramo 4: 35-45 UIT (20%)', categoria: 'impuestos', fuente: 'Art. 53 LIR' },
  { clave: 'IR_TRAMO5', valor: '0.30', descripcion: 'IR tramo 5: >45 UIT (30%)', categoria: 'impuestos', fuente: 'Art. 53 LIR' },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categoria = searchParams.get('categoria');

  // Asegurar que existan los parámetros por defecto
  const count = await db.parametro.count();
  if (count === 0) {
    await db.parametro.createMany({
      data: PARAMETROS_DEFAULT.map(p => ({
        ...p,
        fechaVigencia: new Date('2026-10-01'),
      })),
    });
  }

  const where = categoria ? { categoria } : {};
  const parametros = await db.parametro.findMany({ where, orderBy: { categoria: 'asc' } });
  return NextResponse.json(parametros);
}

export async function PUT(req: NextRequest) {
  const { clave, valor, fuente, fechaVigencia } = await req.json();

  const parametro = await db.parametro.update({
    where: { clave },
    data: {
      valor: String(valor),
      fuente: fuente || undefined,
      fechaVigencia: fechaVigencia ? new Date(fechaVigencia) : new Date(),
    },
  });
  return NextResponse.json(parametro);
}

export async function POST(req: NextRequest) {
  const data = await req.json();

  // Si es "reset", restaurar valores por defecto
  if (data.reset) {
    await db.parametro.deleteMany({});
    await db.parametro.createMany({
      data: PARAMETROS_DEFAULT.map(p => ({
        ...p,
        fechaVigencia: new Date(),
      })),
    });
    return NextResponse.json({ ok: true, message: 'Parámetros restaurados a valores por defecto' });
  }

  // Crear nuevo parámetro
  const parametro = await db.parametro.create({
    data: {
      clave: data.clave,
      valor: String(data.valor),
      descripcion: data.descripcion || null,
      categoria: data.categoria || 'general',
      fuente: data.fuente || null,
      fechaVigencia: new Date(),
    },
  });
  return NextResponse.json(parametro, { status: 201 });
}
