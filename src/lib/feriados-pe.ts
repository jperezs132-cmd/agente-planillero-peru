// Feriados nacionales del Perú
// Base legal: Decreto Legislativo 1013, Ley 29023, D.S. 012-2024-PCM (calendario oficial)
// Aplican a sector público y privado (descanso remunerado obligatorio)

export interface Feriado {
  fecha: string; // YYYY-MM-DD
  nombre: string;
  tipo: 'nacional' | 'religioso';
  baseLegal: string;
}

// Feriados nacionales del Perú 2026 (16 feriados oficiales)
export const FERIADOS_2026: Feriado[] = [
  { fecha: '2026-01-01', nombre: 'Año Nuevo', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-04-02', nombre: 'Jueves Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-04-03', nombre: 'Viernes Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-05-01', nombre: 'Día del Trabajador', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-06-07', nombre: 'Batalla de Arica y Día de la Bandera', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-06-29', nombre: 'San Pedro y San Pablo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-07-23', nombre: 'Día de la Fuerza Aérea del Perú', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-07-28', nombre: 'Fiestas Patrias - Día de la Independencia', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-07-29', nombre: 'Fiestas Patrias - Día de las Fuerzas Armadas', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-08-06', nombre: 'Batalla de Junín', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-08-30', nombre: 'Santa Rosa de Lima', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-10-08', nombre: 'Combate Naval de Angamos', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-11-01', nombre: 'Día de Todos los Santos', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-12-08', nombre: 'Inmaculada Concepción', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2026-12-09', nombre: 'Batalla de Ayacucho', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2026-12-25', nombre: 'Navidad', tipo: 'religioso', baseLegal: 'Ley 29023' },
];

// Feriados nacionales del Perú 2027 (16 feriados oficiales — proyección estándar)
export const FERIADOS_2027: Feriado[] = [
  { fecha: '2027-01-01', nombre: 'Año Nuevo', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-03-25', nombre: 'Jueves Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-03-26', nombre: 'Viernes Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-05-01', nombre: 'Día del Trabajador', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-06-07', nombre: 'Batalla de Arica y Día de la Bandera', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-06-29', nombre: 'San Pedro y San Pablo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-07-23', nombre: 'Día de la Fuerza Aérea del Perú', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-07-28', nombre: 'Fiestas Patrias - Día de la Independencia', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-07-29', nombre: 'Fiestas Patrias - Día de las Fuerzas Armadas', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-08-06', nombre: 'Batalla de Junín', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-08-30', nombre: 'Santa Rosa de Lima', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-10-08', nombre: 'Combate Naval de Angamos', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-11-01', nombre: 'Día de Todos los Santos', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-12-08', nombre: 'Inmaculada Concepción', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2027-12-09', nombre: 'Batalla de Ayacucho', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2027-12-25', nombre: 'Navidad', tipo: 'religioso', baseLegal: 'Ley 29023' },
];

// Feriados nacionales del Perú 2025 (referencia histórica)
export const FERIADOS_2025: Feriado[] = [
  { fecha: '2025-01-01', nombre: 'Año Nuevo', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-04-17', nombre: 'Jueves Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-04-18', nombre: 'Viernes Santo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-05-01', nombre: 'Día del Trabajador', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-06-07', nombre: 'Batalla de Arica y Día de la Bandera', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-06-29', nombre: 'San Pedro y San Pablo', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-07-23', nombre: 'Día de la Fuerza Aérea del Perú', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-07-28', nombre: 'Fiestas Patrias - Día de la Independencia', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-07-29', nombre: 'Fiestas Patrias - Día de las Fuerzas Armadas', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-08-06', nombre: 'Batalla de Junín', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-08-30', nombre: 'Santa Rosa de Lima', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-10-08', nombre: 'Combate Naval de Angamos', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-11-01', nombre: 'Día de Todos los Santos', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-12-08', nombre: 'Inmaculada Concepción', tipo: 'religioso', baseLegal: 'Ley 29023' },
  { fecha: '2025-12-09', nombre: 'Batalla de Ayacucho', tipo: 'nacional', baseLegal: 'Ley 29023' },
  { fecha: '2025-12-25', nombre: 'Navidad', tipo: 'religioso', baseLegal: 'Ley 29023' },
];

// Combinar todos los años disponibles
export const TODOS_FERIADOS: Feriado[] = [
  ...FERIADOS_2025,
  ...FERIADOS_2026,
  ...FERIADOS_2027,
];

// Función auxiliar: obtener feriado por fecha
export function obtenerFeriado(fecha: Date): Feriado | null {
  const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  return TODOS_FERIADOS.find(f => f.fecha === key) || null;
}

// Función auxiliar: verificar si una fecha es feriado
export function esFeriado(fecha: Date): boolean {
  return obtenerFeriado(fecha) !== null;
}

// Función auxiliar: obtener feriados de un mes específico
export function feriadosDelMes(anio: number, mes: number): Feriado[] {
  return TODOS_FERIADOS.filter(f => {
    const [y, m] = f.fecha.split('-').map(Number);
    return y === anio && (m - 1) === mes;
  });
}

// Función auxiliar: verificar si es domingo (descanso semanal obligatorio)
export function esDomingo(fecha: Date): boolean {
  return fecha.getDay() === 0;
}

// Función auxiliar: verificar si es día no laborable (feriado o domingo)
export function esDiaNoLaborable(fecha: Date): { noLaborable: boolean; motivo: string; tipo: 'feriado' | 'domingo' | 'laborable' } {
  const feriado = obtenerFeriado(fecha);
  if (feriado) {
    return { noLaborable: true, motivo: feriado.nombre, tipo: 'feriado' };
  }
  if (esDomingo(fecha)) {
    return { noLaborable: true, motivo: 'Domingo (descanso semanal)', tipo: 'domingo' };
  }
  return { noLaborable: false, motivo: '', tipo: 'laborable' };
}

// Función auxiliar: contar días laborables en un rango (excluye domingos y feriados)
export function contarDiasLaborables(fechaInicio: Date, fechaFin: Date): number {
  let count = 0;
  const current = new Date(fechaInicio);
  while (current <= fechaFin) {
    if (!esDiaNoLaborable(current).noLaborable) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}
