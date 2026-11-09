// Seeder: Normas laborales peruanas con ejemplos por régimen
import { db } from '@/lib/db';

async function main() {
  console.log('Limpiando datos previos...');
  await db.detallePlanilla.deleteMany();
  await db.planilla.deleteMany();
  await db.trabajador.deleteMany();
  await db.empresa.deleteMany();
  await db.normaLaboral.deleteMany();
  await db.eventoCalendario.deleteMany();
  await db.user.deleteMany();

  // ============ USUARIO ADMIN ============
  await db.user.create({
    data: {
      email: 'admin@planillero.pe',
      name: 'Administrador',
      password: '$2a$10$placeholder',
      role: 'admin',
    },
  });

  // ============ EMPRESAS DE EJEMPLO ============
  const empresas = [
    {
      ruc: '20512345671',
      razonSocial: 'Industrial del Sur S.A.C.',
      nombreComercial: 'Indusur',
      regimen: 'general728',
      direccion: 'Av. Industrial 123, Lima',
      actividadEcon: 'Fabricacion de productos metalicos',
      telefono: '01-555-1234',
      email: 'contacto@indusur.pe',
      representante: 'Carlos Mendoza Rios',
    },
    {
      ruc: '20587654321',
      razonSocial: 'Agroexportadora Campos Verdes S.A.C.',
      nombreComercial: 'Campos Verdes',
      regimen: 'agrario',
      direccion: 'Carretera Panamericana Sur Km 200, Ica',
      actividadEcon: 'Cultivo de esparragos y uva',
      telefono: '056-234-5678',
      email: 'rrhh@camposverdes.pe',
      representante: 'Maria Quispe Flores',
    },
    {
      ruc: '20599988771',
      razonSocial: 'Constructora Andina S.A.C.',
      nombreComercial: 'Constructora Andina',
      regimen: 'construccion',
      direccion: 'Av. Javier Prado 456, Lima',
      actividadEcon: 'Construccion de edificaciones',
      telefono: '01-444-5566',
      email: 'rrhh@constructora-andina.pe',
      representante: 'Roberto Salazar Pinto',
    },
    {
      ruc: '20511223344',
      razonSocial: 'Municipalidad Distrital Sol de Oro',
      nombreComercial: 'Muni Sol de Oro',
      regimen: 'cas',
      direccion: 'Plaza de Armas, Sol de Oro',
      actividadEcon: 'Administracion publica local',
      telefono: '01-777-8899',
      email: 'talento@soldeoro.gob.pe',
      representante: 'Alcaldesa Patricia Nunez',
    },
    {
      ruc: '20544556677',
      razonSocial: 'Bodega El Progreso EIRL',
      nombreComercial: 'Bodega El Progreso',
      regimen: 'microempresa',
      direccion: 'Jr. Las Flores 789, Lima',
      actividadEcon: 'Comercio minorista',
      telefono: '01-222-3344',
      email: 'bodega.progreso@gmail.com',
      representante: 'Lucia Ramirez Soto',
    },
    {
      ruc: '20577889900',
      razonSocial: 'Minera Aurora del Sur S.A.C.',
      nombreComercial: 'Aurora Sur',
      regimen: 'jornal',
      direccion: 'Km 50 Carretera Central, Junin',
      actividadEcon: 'Extraccion de minerales',
      telefono: '064-234-123',
      email: 'rrhh@aurorasur.pe',
      representante: 'Jorge Fernandez Castro',
    },
  ];

  for (const emp of empresas) {
    await db.empresa.create({ data: emp });
  }

  // ============ TRABAJADORES DE EJEMPLO ============
  const trabajadoresData = [
    { empresaRuc: '20512345671', dni: '44567890', nombres: 'Ana Lucia', apellidoPaterno: 'Vargas', apellidoMaterno: 'Mendoza', cargo: 'Contadora General', area: 'Administracion', remuneracion: 4500, tipoContrato: 'indeterminado', regimenPension: 'afp', afp: 'Habitat', asignacionFamiliar: true, hijos: 2 },
    { empresaRuc: '20512345671', dni: '44567891', nombres: 'Pedro Martin', apellidoPaterno: 'Ramos', apellidoMaterno: 'Quispe', cargo: 'Operario de Produccion', area: 'Planta', remuneracion: 2200, tipoContrato: 'indeterminado', regimenPension: 'onp', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20512345671', dni: '44567892', nombres: 'Sofia Elena', apellidoPaterno: 'Cardenas', apellidoMaterno: 'Lopez', cargo: 'Asistente de RRHH', area: 'RRHH', remuneracion: 2800, tipoContrato: 'plazo_fijo', regimenPension: 'afp', afp: 'Prima', asignacionFamiliar: true, hijos: 1 },
    { empresaRuc: '20587654321', dni: '44567893', nombres: 'Juan Carlos', apellidoPaterno: 'Huaman', apellidoMaterno: 'Rojas', cargo: 'Jefe de Campo', area: 'Operaciones', remuneracion: 3800, tipoContrato: 'indeterminado', regimenPension: 'afp', afp: 'Integra', asignacionFamiliar: true, hijos: 3 },
    { empresaRuc: '20587654321', dni: '44567894', nombres: 'Carmen Rosa', apellidoPaterno: 'Espinoza', apellidoMaterno: 'Torres', cargo: 'Cosechadora', area: 'Campo', remuneracion: 1850, tipoContrato: 'jornal', regimenPension: 'onp', asignacionFamiliar: true, hijos: 2 },
    { empresaRuc: '20587654321', dni: '44567895', nombres: 'Miguel Angel', apellidoPaterno: 'Aquino', apellidoMaterno: 'Soto', cargo: 'Tractorista', area: 'Campo', remuneracion: 2400, tipoContrato: 'indeterminado', regimenPension: 'afp', afp: 'Profuturo', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20599988771', dni: '44567896', nombres: 'Felix Antonio', apellidoPaterno: 'Cabrera', apellidoMaterno: 'Vilca', cargo: 'Operario de Obra', area: 'Obra', remuneracion: 2850, tipoContrato: 'obra', regimenPension: 'afp', afp: 'Integra', asignacionFamiliar: true, hijos: 2 },
    { empresaRuc: '20599988771', dni: '44567897', nombres: 'Jose Luis', apellidoPaterno: 'Mamani', apellidoMaterno: 'Condori', cargo: 'Peon', area: 'Obra', remuneracion: 1850, tipoContrato: 'obra', regimenPension: 'onp', asignacionFamiliar: true, hijos: 1 },
    { empresaRuc: '20511223344', dni: '44567898', nombres: 'Patricia del Carmen', apellidoPaterno: 'Salazar', apellidoMaterno: 'Mendoza', cargo: 'Especialista Administrativo', area: 'Administracion', remuneracion: 3500, tipoContrato: 'cas', regimenPension: 'afp', afp: 'Habitat', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20511223344', dni: '44567899', nombres: 'Luis Alberto', apellidoPaterno: 'Romero', apellidoMaterno: 'Diaz', cargo: 'Apoyo Tecnico', area: 'TI', remuneracion: 2800, tipoContrato: 'cas', regimenPension: 'afp', afp: 'Prima', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20544556677', dni: '44567900', nombres: 'Maria Eugenia', apellidoPaterno: 'Torres', apellidoMaterno: 'Garcia', cargo: 'Vendedora', area: 'Tienda', remuneracion: 1230, tipoContrato: 'indeterminado', regimenPension: 'onp', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20544556677', dni: '44567901', nombres: 'Cristopher Daniel', apellidoPaterno: 'Quispe', apellidoMaterno: 'Mamani', cargo: 'Ayudante', area: 'Tienda', remuneracion: 1230, tipoContrato: 'indeterminado', regimenPension: 'onp', asignacionFamiliar: false, hijos: 0 },
    { empresaRuc: '20577889900', dni: '44567902', nombres: 'Hugo Martin', apellidoPaterno: 'Quispe', apellidoMaterno: 'Chavez', cargo: 'Minero', area: 'Operaciones', remuneracion: 95, tipoContrato: 'jornal', regimenPension: 'afp', afp: 'Integra', tipoRemuneracion: 'diario', asignacionFamiliar: true, hijos: 2 },
    { empresaRuc: '20577889900', dni: '44567903', nombres: 'Edgar Paul', apellidoPaterno: 'Ramos', apellidoMaterno: 'Salazar', cargo: 'Operario', area: 'Operaciones', remuneracion: 88, tipoContrato: 'jornal', regimenPension: 'onp', tipoRemuneracion: 'diario', asignacionFamiliar: false, hijos: 0 },
  ];

  for (const t of trabajadoresData) {
    const empresa = await db.empresa.findUnique({ where: { ruc: t.empresaRuc } });
    if (!empresa) continue;
    const { empresaRuc, ...trabData } = t;
    await db.trabajador.create({
      data: {
        ...trabData,
        empresaId: empresa.id,
        fechaIngreso: new Date(2023, 0, 15),
        horasSemanales: 48,
        situacion: 'activo',
        cuspp: t.regimenPension === 'afp' ? `CUSPP${t.dni.slice(-6)}` : null,
      },
    });
  }

  // ============ NORMAS LABORALES ============
  const normas = [
    {
      regimen: 'general728',
      categoria: 'marco_legal',
      titulo: 'Decreto Legislativo 728 - Ley de Productividad y Competitividad Laboral',
      contenido: 'Norma principal del regimen laboral privado. Regula el contrato de trabajo, jornadas, descansos, extincion del contrato y regimenes especiales. Aplica a todas las empresas privadas del pais, excepto regimenes especiales (agrario, construccion, microempresa, CAS).',
      baseLegal: 'D.S. 05-95-TR (TUO DL 728)',
      ejemplo: 'Una empresa privada contrata a un contador con contrato a plazo indeterminado. El trabajador tiene derecho a CTS, gratificaciones, vacaciones, utilidades, pensiones (AFP/ONP) y asignacion familiar si tiene hijos menores.',
      orden: 1,
    },
    {
      regimen: 'agrario',
      categoria: 'marco_legal',
      titulo: 'Ley 31047 - Ley de Promocion Agraria',
      contenido: 'Regimen laboral especial para trabajadores del sector agrario. Establece tasa reducida de Essalud (4% en lugar de 9%), bonificacion por cierre de faena equivalente a 15 dias de remuneracion, jornada acumulativa y derecho a gratificaciones, vacaciones y utilidades.',
      baseLegal: 'Ley 31047 (2020), D.S. 006-2021-AG, modificado por Ley 31198 (2022)',
      ejemplo: 'Una empresa agroexportadora en Ica contrata 30 trabajadores para cosecha de uva. Paga Essalud al 4% (en lugar de 9%), entrega bono por cierre de faena equivalente a 15 dias al terminar la campana, y debe declarar T-REGISTRO y PLAME mensual.',
      orden: 1,
    },
    {
      regimen: 'construccion',
      categoria: 'marco_legal',
      titulo: 'Regimen de Construccion Civil',
      contenido: 'Regimen especial para trabajadores de obra de construccion civil. Incluye Bonificacion Unificada de Construccion (BUC), bonificacion por movilidad, horas extras con recargo especial (25% las 2 primeras horas, 35% las siguientes, 100% en domingos y feriados).',
      baseLegal: 'D.S. 011-2019-TR, Convenios Colectivos de Construccion Civil',
      ejemplo: 'Una constructora paga a un operario S/ 2,850 mensuales + BUC de S/ 14.50 diarios + movilidad. Las horas extras del operario se pagan al 25% (primeras 2h), 35% (siguientes) y 100% si trabaja domingo o feriado.',
      orden: 1,
    },
    {
      regimen: 'cas',
      categoria: 'marco_legal',
      titulo: 'Decreto Legislativo 1057 - Regimen CAS',
      contenido: 'Regimen especial de Contratacion Administrativa de Servicios para el sector publico. NO incluye CTS, gratificaciones ni utilidades. Si incluye AFP obligatorio, EsSalud 9%, vacaciones (15 dias al ano), descanso medico, y se rige por principios laborales generales.',
      baseLegal: 'D.L. 1057 (2008), D.S. 075-2008-PCM y modificatorias',
      ejemplo: 'Una municipalidad contrata a un especialista en TI bajo CAS por S/ 3,500 mensuales. El trabajador no recibe CTS ni gratificaciones, pero tiene AFP obligatoria, vacaciones de 15 dias, y descuento de 5ta categoria si supera 7 UIT proyectadas.',
      orden: 1,
    },
    {
      regimen: 'microempresa',
      categoria: 'marco_legal',
      titulo: 'Ley 28015 - Ley de la Micro y Pequena Empresa',
      contenido: 'Regimen laboral especial para microempresas (hasta 10 trabajadores) y pequena empresa (hasta 100). NO incluye CTS, gratificaciones, ni utilidades para microempresa. Si incluye vacaciones (15 dias), descanso medico, AFP/ONP y Essalud.',
      baseLegal: 'Ley 28015 (2003), D.S. 007-2008-TR',
      ejemplo: 'Una bodega con 3 trabajadores inscrita en REMYPE. Paga S/ 1,230 mensuales a cada vendedor (RMV vigente desde oct 2026). No entrega CTS ni gratificaciones, pero si vacaciones de 15 dias, aporte a ONP 13% y Essalud 9% a cargo del empleador.',
      orden: 1,
    },
    {
      regimen: 'jornal',
      categoria: 'marco_legal',
      titulo: 'Trabajo por Jornal Diario',
      contenido: 'Modalidad de trabajo pago por dia trabajado, comun en mineria, agricultura de campana y obras. La remuneracion diaria no puede ser inferior a 1/30 de la RMV (S/ 41.00 minimo en 2026 con RMV S/ 1,230). Aplican las normas del regimen general correspondiente: horas extras, descanso semanal, EsSalud, AFP/ONP.',
      baseLegal: 'Art. 7 DS 001-98-TR (TUO LPCL), normas del regimen general aplicables',
      ejemplo: 'Una minera contrata operadores por jornal de S/ 95/dia. El operario trabaja 22 dias al mes = S/ 2,090 bruto. Si labora domingo, recibe recargo del 100%. Tiene derecho a CTS, gratificaciones y vacaciones del regimen general.',
      orden: 1,
    },
    {
      regimen: 'general728',
      categoria: 'jornada',
      titulo: 'Jornada Ordinaria de Trabajo',
      contenido: 'Jornada maxima: 8 horas diarias o 48 horas semanales. Sobretiempo: 2 horas diarias maximas. Calculo del valor hora: remuneracion mensual / (horas semanales x 4.333). Recargo: 25% primeras horas extras, 35% a partir de la 9na hora diaria.',
      baseLegal: 'Art. 4-11 Ley 29797, D.S. 007-2002-TR (TUO Jornada)',
      ejemplo: 'Trabajador con sueldo S/ 3,000 mensuales, jornada 48h semanales. Valor hora normal = 3000 / (48 x 4.333) = S/ 14.42. Hora extra al 25% = S/ 18.03. Si trabaja 10 horas extras en el mes: S/ 180.30 adicionales.',
      orden: 2,
    },
    {
      regimen: 'agrario',
      categoria: 'jornada',
      titulo: 'Jornada Acumulativa Agraria',
      contenido: 'Ley 31047 permite jornada acumulativa: hasta 14 horas diarias en epoca de campana, compensadas con descanso en epoca de baja. Promedio semanal no debe exceder 48 horas. Sobretiempos: 25% primeras 2 horas, 35% siguientes, 100% en dia de descanso.',
      baseLegal: 'Art. 8 Ley 31047, D.S. 006-2021-AG',
      ejemplo: 'En campana de uva (enero-marzo), trabajador cumple 60h semanales (12h x 5 dias). Las 12h extras semanales se compensan con descanso en abril-mayo. Si no se compensan, se pagan como sobretiempo.',
      orden: 2,
    },
    {
      regimen: 'construccion',
      categoria: 'jornada',
      titulo: 'Jornada y Sobretiempos en Construccion',
      contenido: 'Jornada: 48 horas semanales. Sobretiempo: 25% las 2 primeras horas diarias, 35% las siguientes, 100% si trabaja domingo o feriado. BUC (Bonificacion Unificada de Construccion) se paga por dia trabajado.',
      baseLegal: 'Convenio Colectivo de Construccion Civil vigente',
      ejemplo: 'Operario con sueldo basico S/ 2,850. Trabaja 4 horas extras en la semana: 2h x 25% + 2h x 35%. Valor hora normal = 2850/240 = S/ 11.88. Pago extras = (2 x 11.88 x 1.25) + (2 x 11.88 x 1.35) = S/ 61.97.',
      orden: 2,
    },
    {
      regimen: 'general728',
      categoria: 'descansos',
      titulo: 'Descanso Semanal y Feriados',
      contenido: 'Descanso semanal obligatorio de 24 horas consecutivas. Si trabaja en dia de descanso o feriado, recibe recargo del 100% (pago doble). 11 feriados nacionales no laborables al ano.',
      baseLegal: 'D.S. 012-2021-TR (TUO descansos), Ley 29509',
      ejemplo: 'Trabajador con sueldo S/ 3,000 (S/ 100 diarios). Trabaja un domingo. Recibe pago doble: S/ 100 (descanso) + S/ 100 (recargo) = S/ 200 adicional. Si elige compensar con otro dia, solo recibe S/ 100.',
      orden: 3,
    },
    {
      regimen: 'general728',
      categoria: 'remuneracion',
      titulo: 'Remuneracion Minima Vital (RMV)',
      contenido: 'La RMV vigente desde el 1 de octubre de 2026 es S/ 1,230 mensuales (incremento de S/ 170 aplicado en dos tramos: S/ 100 en oct 2026 y S/ 70 en 2027). Ningun trabajador del regimen privado puede recibir menos. Para jornaleros: S/ 41.00 diarios (1230/30). Remuneracion incluye pago principal, asignacion familiar, bonificaciones por condiciones de trabajo.',
      baseLegal: 'D.S. 2559163-1 (set 2026), Decreto Supremo que incrementa la RMV',
      ejemplo: 'Una empresa contrata a un obrero sin experiencia. La remuneracion minima legal es S/ 1,230 mensuales desde oct 2026. Si el trabajador tiene hijo menor, recibe adicional S/ 123 (asignacion familiar = 10% RMV).',
      orden: 4,
    },
    {
      regimen: 'general728',
      categoria: 'remuneracion',
      titulo: 'Asignacion Familiar',
      contenido: 'Trabajador con hijo(s) menor(es) de 18 anos tiene derecho a asignacion familiar equivalente al 10% de la RMV vigente. Monto 2026: S/ 123.00 mensuales (10% de S/ 1,230). Se paga junto con la remuneracion.',
      baseLegal: 'Ley 25129, D.S. 035-90-TR, Ley 31110',
      ejemplo: 'Trabajadora con sueldo S/ 2,500 y un hijo de 10 anos. Recibe S/ 2,500 + S/ 123 = S/ 2,623 mensuales brutos. Si el hijo cumple 18 anos, deja de percibir la asignacion al mes siguiente.',
      orden: 5,
    },
    {
      regimen: 'general728',
      categoria: 'aportaciones',
      titulo: 'Sistema Nacional de Pensiones (ONP)',
      contenido: 'Aporte obligatorio del trabajador: 13% de la remuneracion bruta (incluye asignacion familiar). Lo retiene el empleador y paga a la ONP. Pension: cese a los 65 anos con 20 anos de aportes.',
      baseLegal: 'D.L. 19990, Ley 31192',
      ejemplo: 'Trabajador con sueldo S/ 3,000. ONP = 3000 x 13% = S/ 390. Neto = 3000 - 390 = S/ 2,610 (antes de 5ta categoria y otros descuentos).',
      orden: 6,
    },
    {
      regimen: 'general728',
      categoria: 'aportaciones',
      titulo: 'Sistema Privado de Pensiones (AFP)',
      contenido: 'Aporte obligatorio: 10% + Prima de Seguro 1.37% (reducida por Ley 32123, antes 1.77%) + Comision AFP sobre flujo (variable). Total aproximado: 12.84%-13.06% segun AFP. Lo retiene el empleador y paga a la AFP elegida por el trabajador. Remuneracion maxima asegurable 2026: S/ 12,732.70.',
      baseLegal: 'Ley 25897, Ley 32123 (reduccion prima), SBS tarifas vigentes nov 2026',
      ejemplo: 'Trabajador con sueldo S/ 3,000 en AFP Habitat (comision 1.47%). Aportes: 10% (S/ 300) + 1.37% prima (S/ 41.10) + 1.47% comision (S/ 44.10) = S/ 385.20. Total descuento: 12.84%. Neto = 3000 - 385.20 = S/ 2,614.80.',
      orden: 7,
    },
    {
      regimen: 'general728',
      categoria: 'aportaciones',
      titulo: 'EsSalud (Aporte Empleador)',
      contenido: 'Aporte del empleador: 9% de la remuneracion del trabajador. NO se descuenta del trabajador. Da derecho a seguro regular de salud, prestaciones maternidad, incapacidad temporal, etc.',
      baseLegal: 'Ley 27056, D.S. 002-2009-SA',
      ejemplo: 'Trabajador con sueldo S/ 3,000. EsSalud = 3000 x 9% = S/ 270 pagado por EMPLEADOR. Costo total empleador = 3000 + 270 = S/ 3,270. (No se descuenta del sueldo del trabajador).',
      orden: 8,
    },
    {
      regimen: 'agrario',
      categoria: 'aportaciones',
      titulo: 'EsSalud Reducido Agrario (4%)',
      contenido: 'Regimen agrario tiene tasa reducida de EsSalud: 4% (en lugar de 9%). Aplica solo para trabajadores de actividades agrarias bajo Ley 31047. Resto de aportes (ONP 13% o AFP) se mantienen igual.',
      baseLegal: 'Art. 9 Ley 31047',
      ejemplo: 'Trabajador agrario con sueldo S/ 2,400. EsSalud = 2400 x 4% = S/ 96 (vs S/ 216 si fuera 9%). Ahorro empleador: S/ 120 mensuales por trabajador. ONP/AFPy 5ta categoria igual que regimen general.',
      orden: 9,
    },
    {
      regimen: 'general728',
      categoria: 'aportaciones',
      titulo: 'SENATI (Empresas Industriales)',
      contenido: 'Empresas industriales con mas de 20 trabajadores aportan 0.75% de la masa salarial a SENATI. Lo paga el empleador. Aplica a manufactureras, no a servicios o comercio.',
      baseLegal: 'D.L. 11589, Ley 9942',
      ejemplo: 'Empresa industrial con planilla mensual de S/ 80,000. SENATI = 80,000 x 0.75% = S/ 600 mensuales. Se paga en PDT-601 junto con EsSalud y retenciones.',
      orden: 10,
    },
    {
      regimen: 'general728',
      categoria: 'aportaciones',
      titulo: 'Retencion de 5ta Categoria (Impuesto a la Renta)',
      contenido: 'Trabajadores con remuneracion mensual superior a aprox. S/ 3,208 pagan Impuesto a la Renta de 5ta categoria (umbral: 7 UIT / 12 meses). Sistema: proyeccion anual de ingresos menos 7 UIT (S/ 38,500 con UIT 2026), escala progresiva 8%-30%. El empleador retiene mensualmente.',
      baseLegal: 'Art. 45 LIR, escala vigente 2026 (UIT S/ 5,500 - DS 301-2025-EF)',
      ejemplo: 'Trabajador con sueldo S/ 5,000 mensuales. Proyeccion anual: S/ 60,000. Renta neta: 60,000 - 38,500 = 21,500. Tramo: 5-20 UIT (hasta S/ 110,000), impuesto = 21,500 x 14% - (0.30 x 5500) = 3,010 - 1,650 = S/ 1,360 anuales. Retencion mensual: S/ 113.33.',
      orden: 11,
    },
    {
      regimen: 'general728',
      categoria: 'beneficios',
      titulo: 'Compensacion por Tiempo de Servicios (CTS)',
      contenido: 'Deposito semestral: mayo y noviembre. Equivalente a 1/12 de la remuneracion + asignacion familiar + 1/6 de gratificacion por mes trabajado. Tope: 8 sueldos. Se deposita en banco elegido por el trabajador.',
      baseLegal: 'D.S. 001-97-TR (TUO CTS), Ley 31192',
      ejemplo: 'Trabajador con sueldo S/ 3,000 y asignacion familiar S/ 123 (10% RMV vigente 2026). Trabaja 6 meses completos en el semestre. CTS = (3000 + 123 + 500) / 12 x 6 = S/ 1,811.50. Se deposita en el banco del trabajador antes del 15 de mayo/noviembre.',
      orden: 12,
    },
    {
      regimen: 'general728',
      categoria: 'beneficios',
      titulo: 'Gratificaciones por Fiestas Patrias y Navidad',
      contenido: 'Dos gratificaciones al ano: julio (Fiestas Patrias) y diciembre (Navidad). Monto: 1 remuneracion mensual si laboro los 6 meses del semestre. Adicionalmente 1/6 (bono) si el trabajador recibio bono extraordinario. Prorrateo si no laboro el semestre completo.',
      baseLegal: 'Ley 27735, D.S. 005-2002-TR',
      ejemplo: 'Trabajador con sueldo S/ 3,000 laboro 6 meses en el semestre. Gratificacion = 3,000 + (3,000 / 6) = S/ 3,500. Si solo laboro 4 meses: 3500 x 4/6 = S/ 2,333.33.',
      orden: 13,
    },
    {
      regimen: 'general728',
      categoria: 'beneficios',
      titulo: 'Vacaciones Anuales (30 dias)',
      contenido: '30 dias calendario por ano trabajado. Indemnizacion por vacaciones no gozadas: 30 dias de remuneracion. Truncas: 2.5 dias por mes trabajado si cese antes del ano. Se generan al cumplir 1 ano de servicio.',
      baseLegal: 'D.S. 012-2021-TR (TUO Vacaciones)',
      ejemplo: 'Trabajador con sueldo S/ 3,000 (S/ 100/dia) labora 3 anos. Vacaciones anuales: 30 dias x 100 = S/ 3,000 pagaderas como remuneracion. Si cese con 8 meses de vacaciones no gozadas: 30 dias x 100 x 8/12 = S/ 2,000.',
      orden: 14,
    },
    {
      regimen: 'general728',
      categoria: 'beneficios',
      titulo: 'Utilidades (10% Renta Anual)',
      contenido: 'Distribucion de utilidades: empresas con mas de 20 trabajadores reparten 10% de la renta anual antes de impuestos. Plazo: 30 dias despues de la presentacion de la DJ Anual. Tope: 18 remuneraciones. Si menos de 20 trabajadores, no aplica.',
      baseLegal: 'D.L. 892, D.S. 003-2002-TR, Ley 31192',
      ejemplo: 'Empresa con 50 trabajadores y renta anual de S/ 1,000,000. Utilidades a repartir = 10% x 1,000,000 = S/ 100,000. Si planilla anual fue S/ 500,000, cada trabajador recibe proporcional: (sueldo individual / 500,000) x 100,000.',
      orden: 15,
    },
    {
      regimen: 'agrario',
      categoria: 'beneficios',
      titulo: 'Bonificacion por Cierre de Faena (Regimen Agrario)',
      contenido: 'Trabajadores del regimen agrario con contrato anterior a 2022 mantienen CTS. Los contratados despues de la Ley 31198 reciben bonificacion por cierre de faena equivalente a 15 dias de remuneracion al finalizar la campana agraria, en lugar de CTS.',
      baseLegal: 'Art. 13 Ley 31047, modificado por Ley 31198',
      ejemplo: 'Trabajador contratado en 2023 para campana de uva (3 meses). Sueldo S/ 2,400 mensuales. Al finalizar campana recibe bono por cierre de faena = 15 dias x 80 = S/ 1,200. No recibe CTS por este periodo.',
      orden: 16,
    },
    {
      regimen: 'construccion',
      categoria: 'beneficios',
      titulo: 'Beneficios en Construccion Civil',
      contenido: 'CTS: Si aplica (deposito semestral). Gratificaciones: Si (julio y diciembre). Vacaciones: Si (30 dias). Utilidades: 20% de la renta anual (mayor que el regimen general). Adicionalmente BUC y bonificacion por movilidad.',
      baseLegal: 'Convenio Colectivo de Construccion Civil, D.L. 892 (utilidades 20%)',
      ejemplo: 'Operario con sueldo S/ 2,850 + BUC S/ 14.50/dia. CTS semestral = (2850 + 14.50 x 30 + 475) / 12 x 6 = S/ 1,990. Utilidades: si la empresa genera S/ 500,000 de renta, reparte 20% = S/ 100,000 entre todos los operarios.',
      orden: 17,
    },
    {
      regimen: 'general728',
      categoria: 'cese',
      titulo: 'Liquidacion por Cese',
      contenido: 'Al extinguirse el contrato (renuncia, despido, plazo vencido), el empleador paga en 48 horas: CTS devengada, gratificacion trunca, vacaciones truncas, dias laborados del mes, horas extras pendientes. Multa si no se paga en plazo.',
      baseLegal: 'Art. 39-40 D.S. 001-97-TR (CTS), Art. 23 TUO Vacaciones',
      ejemplo: 'Trabajador cesa el 20 de marzo. Sueldo S/ 3,000. Recibe: dias marzo (20 dias x 100 = 2,000) + CTS trimestre (aprox S/ 600) + gratificacion trunca enero-marzo (3500 x 3/6 = 1,750) + vacaciones truncas (2.5 x 3 x 100 = 750) = Total S/ 5,100.',
      orden: 18,
    },
    {
      regimen: 'general728',
      categoria: 'cese',
      titulo: 'Indemnizacion por Despido Arbitrario',
      contenido: 'Si el empleador despide sin causa justa, paga indemnizacion equivalente a 1.5 remuneraciones por ano (fraccion prorrateada). Tope: 12 remuneraciones. No aplica a plazo fijo (en ese caso, indemnizacion = remuneraciones pendientes).',
      baseLegal: 'Art. 34-38 D.S. 001-97-TR (TUO LPCL)',
      ejemplo: 'Trabajador con sueldo S/ 3,000 despedido arbitrariamente tras 4 anos. Indemnizacion = 1.5 x 3,000 x 4 = S/ 18,000 (no excede tope de 12 remuneraciones = S/ 36,000). Recibe tambien liquidacion normal.',
      orden: 19,
    },
    {
      regimen: 'general728',
      categoria: 'marco_legal',
      titulo: 'T-REGISTRO y PLAME',
      contenido: 'T-REGISTRO: inscripcion de trabajadores en el MTPE (al ingreso/cese/modificacion). PLAME: Planilla Electronica Mensual, declaracion del detalle de pagos del mes. Plazo: primer dia habil del mes siguiente. Multa por omision: hasta 50% UIT.',
      baseLegal: 'D.S. 018-2007-TR, D.S. 015-2011-TR, R.M. 121-2011-TR',
      ejemplo: 'Empresa contrata nuevo trabajador el 5 de junio. Tiene hasta el dia siguiente habil para registrarlo en T-REGISTRO. En julio, presenta PLAME del periodo junio con detalle de pagos, horas, dias laborados y descuentos de cada trabajador.',
      orden: 20,
    },
    {
      regimen: 'general728',
      categoria: 'marco_legal',
      titulo: 'PDT-601 - Planilla Electronica',
      contenido: 'PDT-601 (ahora Formulario Virtual 601) se presenta mensualmente al SUNAT. Incluye: retenciones 5ta categoria, ONP, AFP, Essalud, SENATI, EsSalud Vida. Plazo: segun cronograma SUNAT (generalmente dia 12 del mes siguiente segun ultimo digito RUC).',
      baseLegal: 'R.S. 187-2004-SUNAT, R.S. 063-2013-SUNAT',
      ejemplo: 'Empresa con planilla mensual S/ 50,000 en sueldos. Declara en PDT-601: ONP (si algunos estan en ONP), retenciones 5ta de los que ganan mas de 2500, AFP (10%+prima+comision), EsSalud 9% (4,500), SENATI 0.75% (375 si es industrial).',
      orden: 21,
    },
  ];

  for (const norma of normas) {
    await db.normaLaboral.create({ data: norma });
  }

  // ============ EVENTOS DE CALENDARIO TRIBUTARIO ============
  const eventosCalendario = [
    { titulo: 'PDT-601 Planilla Octubre', descripcion: 'Declaracion y pago de PDT-601 correspondiente a octubre 2026. Cronograma segun ultimo digito de RUC.', fecha: new Date(2026, 10, 12), tipo: 'pdt601', recurrente: 'mensual' },
    { titulo: 'PDT-601 Planilla Noviembre', descripcion: 'Declaracion y pago de PDT-601 correspondiente a noviembre 2026.', fecha: new Date(2026, 11, 14), tipo: 'pdt601', recurrente: 'mensual' },
    { titulo: 'PDT-601 Planilla Diciembre', descripcion: 'Declaracion y pago de PDT-601 correspondiente a diciembre 2026.', fecha: new Date(2027, 0, 12), tipo: 'pdt601', recurrente: 'mensual' },
    { titulo: 'PLAME Octubre', descripcion: 'Presentacion de Planilla Electronica Mensual (PLAME) ante MTPE.', fecha: new Date(2026, 10, 7), tipo: 'plame', recurrente: 'mensual' },
    { titulo: 'PLAME Noviembre', descripcion: 'Presentacion de Planilla Electronica Mensual (PLAME) ante MTPE.', fecha: new Date(2026, 11, 7), tipo: 'plame', recurrente: 'mensual' },
    { titulo: 'PLAME Diciembre', descripcion: 'Presentacion de Planilla Electronica Mensual (PLAME) ante MTPE.', fecha: new Date(2027, 0, 7), tipo: 'plame', recurrente: 'mensual' },
    { titulo: 'Deposito CTS Noviembre 2026', descripcion: 'Deposito semestral de CTS (mayo-octubre). Plazo hasta el 15 de noviembre.', fecha: new Date(2026, 10, 15), tipo: 'cts', recurrente: 'semestral' },
    { titulo: 'Deposito CTS Mayo 2027', descripcion: 'Deposito semestral de CTS (noviembre-abril). Plazo hasta el 15 de mayo.', fecha: new Date(2027, 4, 15), tipo: 'cts', recurrente: 'semestral' },
    { titulo: 'Pago Gratificacion Navidad 2026', descripcion: 'Pago de gratificacion de diciembre. Tope: 1 sueldo + 1/6 si recibio bono extraordinario.', fecha: new Date(2026, 11, 15), tipo: 'gratificacion', recurrente: 'anual' },
    { titulo: 'Pago Gratificacion Fiestas Patrias 2027', descripcion: 'Pago de gratificacion de julio. Plazo: primera quincena de julio.', fecha: new Date(2027, 6, 15), tipo: 'gratificacion', recurrente: 'anual' },
    { titulo: 'Reparto de Utilidades 2026', descripcion: 'Plazo para reparto de utilidades (30 dias despues de DJ Anual). Empresas con 20+ trabajadores.', fecha: new Date(2027, 3, 30), tipo: 'utilidades', recurrente: 'anual' },
    { titulo: 'DJ Anual Renta 3era Categoria', descripcion: 'Declaracion Jurada Anual del Impuesto a la Renta. Necesaria para reparto de utilidades.', fecha: new Date(2027, 2, 31), tipo: 'general', recurrente: 'anual' },
  ];

  for (const ev of eventosCalendario) {
    await db.eventoCalendario.create({ data: ev });
  }

  console.log('Seed completado exitosamente.');
  console.log('Empresas:', await db.empresa.count());
  console.log('Trabajadores:', await db.trabajador.count());
  console.log('Normas laborales:', await db.normaLaboral.count());
  console.log('Eventos calendario:', await db.eventoCalendario.count());

  // ============ GENERAR PLANILLAS AUTOMÁTICAMENTE ============
  // Genera planilla de octubre 2026 para cada empresa con sus trabajadores activos
  console.log('Generando planillas automáticas...');
  const { calcularPlanilla } = await import('../src/lib/payroll-engine');
  const periodo = '2026-10';
  const empresasDB = await db.empresa.findMany();
  for (const emp of empresasDB) {
    const trabajadores = await db.trabajador.findMany({
      where: { empresaId: emp.id, situacion: 'activo' },
    });
    if (trabajadores.length === 0) continue;

    const planilla = await db.planilla.create({
      data: {
        empresaId: emp.id,
        periodo,
        regimen: emp.regimen,
        estado: 'cerrada',
      },
    });

    for (const t of trabajadores) {
      const input = {
        regimen: emp.regimen,
        remuneracionMensual: t.tipoRemuneracion === 'diario' ? t.remuneracion * 30 : t.remuneracion,
        diasLaborados: 30,
        horasExtras25: 0,
        horasExtras35: 0,
        horasExtras100: 0,
        horasNormalesMes: t.horasSemanales * 4.333,
        sistemaPension: t.regimenPension,
        afp: t.afp || undefined,
        tieneAsignacionFamiliar: t.asignacionFamiliar,
        otrosHaberes: 0,
        otrosDescuentos: 0,
        esIndustrial: emp.actividadEcon?.toLowerCase().includes('fabric') || false,
      };
      const calc = calcularPlanilla(input as any);
      await db.detallePlanilla.create({
        data: {
          planillaId: planilla.id,
          trabajadorId: t.id,
          diasLaborados: 30,
          horasNormales: t.horasSemanales * 4.333,
          remuneracionBasica: calc.remuneracionBasica,
          asignacionFamiliar: calc.asignacionFamiliar,
          horasExtrasMonto: calc.horasExtrasMonto,
          bonificaciones: calc.bonificaciones,
          totalIngresos: calc.totalIngresos,
          onp: calc.onp,
          afpAporte: calc.afpAporte,
          afpPrima: calc.afpPrima,
          afpComision: calc.afpComision,
          retencion5ta: calc.retencion5ta,
          otrosDescuentos: calc.otrosDescuentos,
          totalDescuentos: calc.totalDescuentos,
          essalud: calc.essalud,
          essaludVida: calc.essaludVida,
          senati: calc.senati,
          netoPagar: calc.netoPagar,
        },
      });
    }
  }
  console.log('Planillas generadas:', await db.planilla.count());
  console.log('Detalles de planilla:', await db.detallePlanilla.count());
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
