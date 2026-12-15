import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope, scopeWhere } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return new Response('No autorizado', { status: 401 });
  const { searchParams } = new URL(req.url);
  const planillaId = searchParams.get('planillaId');
  if (!planillaId) return new Response('planillaId requerido', { status: 400 });

  const planilla = await db.planilla.findFirst({
    where: { id: planillaId, ...scope },
    include: {
      empresa: true,
      detalles: { include: { trabajador: true } },
    },
  });
  if (!planilla) return new Response('Planilla no encontrada', { status: 404 });

  // Generar CSV (compatible con Excel) con BOM para UTF-8
  const headers = [
    'N°', 'DNI', 'Apellidos y Nombres', 'Cargo', 'Días Trab.', 'Horas Trab.',
    'Remun. Básica', 'Asig. Fam.', 'Horas Extras', 'Bonific.', 'Total Ingresos',
    'ONP', 'AFP Aporte', 'AFP Prima', 'AFP Comisión', 'Total AFP',
    'Ret. 5ta', 'Adelantos', 'Otros Desc.', 'Total Descuentos',
    'EsSalud', 'SENATI', 'Total Aportes Empl.',
    'Neto a Pagar', 'Costo Total Empleador',
  ];

  const rows: string[] = [];
  rows.push(headers.join('|'));

  planilla.detalles.forEach((d, i) => {
    const t = d.trabajador;
    const costoEmpl = d.totalIngresos + d.essalud + (d.senati || 0);
    rows.push([
      i + 1, t.dni, `${t.apellidoPaterno} ${t.apellidoMaterno} ${t.nombres}`,
      t.cargo || '', d.diasLaborados, Math.round(d.horasNormales || 0),
      d.remuneracionBasica.toFixed(2), d.asignacionFamiliar.toFixed(2),
      d.horasExtrasMonto.toFixed(2), d.bonificaciones.toFixed(2),
      d.totalIngresos.toFixed(2),
      d.onp.toFixed(2), d.afpAporte.toFixed(2), d.afpPrima.toFixed(2), d.afpComision.toFixed(2),
      (d.afpAporte + d.afpPrima + d.afpComision).toFixed(2),
      d.retencion5ta.toFixed(2), '0.00', d.otrosDescuentos.toFixed(2),
      d.totalDescuentos.toFixed(2),
      d.essalud.toFixed(2), (d.senati || 0).toFixed(2), (d.essalud + (d.senati || 0)).toFixed(2),
      d.netoPagar.toFixed(2), costoEmpl.toFixed(2),
    ].join('|'));
  });

  // Totales
  const totales = planilla.detalles.reduce((acc, d) => ({
    ing: acc.ing + d.totalIngresos,
    desc: acc.desc + d.totalDescuentos,
    neto: acc.neto + d.netoPagar,
    costo: acc.costo + d.totalIngresos + d.essalud + (d.senati || 0),
    essalud: acc.essalud + d.essalud,
  }), { ing: 0, desc: 0, neto: 0, costo: 0, essalud: 0 });

  rows.push(['', '', 'TOTALES', '', '', '', '', '', '', '',
    totales.ing.toFixed(2), '', '', '', '', '', '', '', '',
    totales.desc.toFixed(2), totales.essalud.toFixed(2), '', '',
    totales.neto.toFixed(2), totales.costo.toFixed(2),
  ].join('|'));

  const csv = '\uFEFF' + rows.join('\n');
  const fileName = `Planilla_${planilla.empresa.razonSocial.replace(/\s+/g, '_')}_${planilla.periodo}.csv`;

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    },
  });
}
