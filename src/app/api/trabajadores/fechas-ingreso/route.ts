import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthScope, scopeWhere } from '@/lib/auth';

// Devuelve todos los trabajadores con su fecha de ingreso y empresa
// Para que el calendario pueda mostrar aniversarios laborales
export async function GET() {
  const scope = scopeWhere(await getAuthScope());
  if (!scope) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const trabajadores = await db.trabajador.findMany({
    where: { situacion: 'activo', ...scope },
    include: {
      empresa: {
        select: { razonSocial: true, regimen: true },
      },
    },
    orderBy: { fechaIngreso: 'asc' },
  });

  // Transformar para enviar solo lo necesario
  const resultado = trabajadores.map(t => {
    const fi = new Date(t.fechaIngreso);
    const hoy = new Date();
    // Calcular años de servicio
    const anosServicio = hoy.getFullYear() - fi.getFullYear();
    const mesesServicio = (hoy.getFullYear() - fi.getFullYear()) * 12 + (hoy.getMonth() - fi.getMonth());

    return {
      id: t.id,
      nombreCompleto: `${t.apellidoPaterno} ${t.apellidoMaterno}, ${t.nombres}`,
      dni: t.dni,
      cargo: t.cargo,
      fechaIngreso: t.fechaIngreso,
      diaIngreso: fi.getDate(),
      mesIngreso: fi.getMonth() + 1, // 1-12
      anioIngreso: fi.getFullYear(),
      anosServicio,
      mesesServicio,
      empresa: t.empresa?.razonSocial || 'Sin empresa',
      regimen: t.empresa?.regimen || '',
    };
  });

  return NextResponse.json(resultado);
}
