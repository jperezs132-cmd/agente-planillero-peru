// Endpoint: /api/admin/init
// Inicializa la base de datos con datos semilla para SaaS multi-tenant.
// GET  /api/admin/init          -> muestra estado
// POST /api/admin/init          -> ejecuta seed (crea super-admin + org demo + datos)
// POST /api/admin/init?force=1  -> fuerza re-seed

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { db } from '@/lib/db'
import { getAuthScope } from '@/lib/auth'

// Helper robusto para hashear contraseñas (hashSync evita problemas de Promise en serverless)
function hashPassword(plain: string): string {
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(plain, salt)
  if (!hash) throw new Error('bcrypt.hashSync devolvio null')
  return hash
}

// Autorizacion del endpoint de inicializacion:
// - super_admin con sesion valida, o
// - header "x-init-token" igual a la variable de entorno INIT_TOKEN (para sembrar una BD vacia)
async function autorizado(req: NextRequest, soloSuperAdmin = false): Promise<boolean> {
  const scope = await getAuthScope()
  if (scope.authenticated && scope.superAdmin) return true
  if (soloSuperAdmin) return false
  const esperado = process.env.INIT_TOKEN
  const recibido = req.headers.get('x-init-token')
  if (!esperado || !recibido) return false
  const a = Buffer.from(esperado)
  const b = Buffer.from(recibido)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function GET(req: NextRequest) {
  if (!(await autorizado(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  try {
    const orgsCount = await db.organization.count()
    const usersCount = await db.user.count()
    const empresasCount = await db.empresa.count()
    const trabajadoresCount = await db.trabajador.count()
    const normasCount = await db.normaLaboral.count()
    const parametrosCount = await db.parametro.count()
    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      datos: {
        organizations: orgsCount,
        users: usersCount,
        empresas: empresasCount,
        trabajadores: trabajadoresCount,
        normas: normasCount,
        parametros: parametrosCount,
      },
      instrucciones:
        'Si los contadores estan en 0, ejecuta POST /api/admin/init para sembrar datos iniciales.',
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'No se pudo conectar a la base de datos.',
        detalle: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url)
  const force = url.searchParams.get('force') === '1'

  // force=1 BORRA TODA LA BASE DE DATOS: solo super_admin y solo si ALLOW_FORCE_RESEED=1
  if (force) {
    if (process.env.ALLOW_FORCE_RESEED !== '1' || !(await autorizado(req, true))) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }
  } else if (!(await autorizado(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  // Contrasenas iniciales: de variables de entorno o aleatorias (se muestran una sola vez)
  const adminPass = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url')
  const demoPass = process.env.SEED_DEMO_PASSWORD || crypto.randomBytes(12).toString('base64url')

  try {
    const orgsCount = await db.organization.count()
    if (orgsCount > 0 && !force) {
      return NextResponse.json(
        {
          status: 'skipped',
          message: `Ya existen ${orgsCount} organizaciones. Usa ?force=1 para forzar re-seed.`,
        },
        { status: 409 }
      )
    }

    // Limpiar todo
    await db.detallePlanilla.deleteMany()
    await db.planilla.deleteMany()
    await db.adelanto.deleteMany()
    await db.trabajador.deleteMany()
    await db.eventoCalendario.deleteMany()
    await db.empresa.deleteMany()
    await db.normaLaboral.deleteMany()
    await db.parametro.deleteMany()
    await db.user.deleteMany()
    await db.organization.deleteMany()

    // ============ SUPER ADMIN (tú, dueño del SaaS) ============
    const superAdminPassword = hashPassword(adminPass)
    const now = new Date()
    await db.user.create({
      data: {
        email: 'admin@planillero.pe',
        name: 'Super Admin',
        password: superAdminPassword,
        role: 'super_admin',
        organizationId: null,
        createdAt: now,
        updatedAt: now,
      },
    })

    // ============ ORGANIZACIÓN DEMO ============
    const demoOrg = await db.organization.create({
      data: {
        ruc: '20512345671',
        razonSocial: 'Industrial del Sur S.A.C.',
        nombreComercial: 'Indusur',
        email: 'demo@indusur.pe',
        telefono: '01-555-1234',
        direccion: 'Av. Industrial 123, Lima',
        representante: 'Carlos Mendoza Rios',
        plan: 'pro',
        limiteTrabajadores: 200,
        estado: 'activa',
        colorPrimario: '#0f766e',
        createdAt: now,
        updatedAt: now,
      },
    })

    // Verificar que la organización se creó correctamente
    const orgCheck = await db.organization.findUnique({ where: { id: demoOrg.id } })
    if (!orgCheck) {
      throw new Error(`Organization no fue creada correctamente - id: ${demoOrg.id}`)
    }

    // ============ USUARIO ADMIN DE LA ORG DEMO ============
    const orgAdminPassword = hashPassword(demoPass)
    await db.user.create({
      data: {
        email: 'demo@indusur.pe',
        name: 'Carlos Mendoza',
        password: orgAdminPassword,
        role: 'org_admin',
        organizationId: demoOrg.id,
        createdAt: now,
        updatedAt: now,
      },
    })

    // ============ EMPRESA DEMO ============
    const empresa = await db.empresa.create({
      data: {
        organizationId: demoOrg.id,
        ruc: '20512345671',
        razonSocial: 'Industrial del Sur S.A.C.',
        nombreComercial: 'Indusur',
        regimen: 'general728',
        direccion: 'Av. Industrial 123, Lima',
        actividadEcon: 'Fabricacion de productos metalicos',
        telefono: '01-555-1234',
        email: 'contacto@indusur.pe',
        representante: 'Carlos Mendoza Rios',
        createdAt: now,
        updatedAt: now,
      },
    })

    // ============ TRABAJADORES DEMO ============
    const trabajadoresData = [
      {
        dni: '70123456',
        apellidoPaterno: 'Garcia',
        apellidoMaterno: 'Lopez',
        nombres: 'Juan Carlos',
        cargo: 'Operario de Produccion',
        fechaIngreso: new Date('2023-03-15'),
        tipoContrato: 'indeterminado',
        regimenPension: 'afp',
        afp: 'Habitat',
        bancoSueldo: 'BCP',
        ctaBancaria: '0011-0123-020123456789',
        hijos: 1,
        asignacionFamiliar: true,
        horasSemanales: 48,
        horasDiarias: 8,
        jornadaPattern: 'lun_sab_8h',
        diasLaboradosMes: 26,
        remuneracion: 1850,
        sexo: 'M',
      },
      {
        dni: '70876543',
        apellidoPaterno: 'Quispe',
        apellidoMaterno: 'Mamani',
        nombres: 'Ana Lucia',
        cargo: 'Asistente Administrativa',
        fechaIngreso: new Date('2022-01-10'),
        tipoContrato: 'indeterminado',
        regimenPension: 'afp',
        afp: 'Profuturo',
        bancoSueldo: 'Interbank',
        ctaBancaria: '200-1234567890',
        hijos: 0,
        asignacionFamiliar: false,
        horasSemanales: 40,
        horasDiarias: 8,
        jornadaPattern: 'lun_vie_8h',
        diasLaboradosMes: 22,
        remuneracion: 2100,
        sexo: 'F',
      },
      {
        dni: '45678901',
        apellidoPaterno: 'Chavez',
        apellidoMaterno: 'Rios',
        nombres: 'Pedro Martin',
        cargo: 'Supervisor de Produccion',
        fechaIngreso: new Date('2021-06-01'),
        tipoContrato: 'indeterminado',
        regimenPension: 'onp',
        bancoSueldo: 'BBVA',
        ctaBancaria: '0011-0145-020123456789',
        hijos: 2,
        asignacionFamiliar: true,
        horasSemanales: 48,
        horasDiarias: 8,
        jornadaPattern: 'lun_sab_8h',
        diasLaboradosMes: 26,
        remuneracion: 2800,
        sexo: 'M',
      },
    ]
    await Promise.all(
      trabajadoresData.map((t) =>
        db.trabajador.create({ data: { ...t, organizationId: demoOrg.id, empresaId: empresa.id, createdAt: now, updatedAt: now } as any })
      )
    )

    // ============ PARÁMETROS VIGENTES (global) ============
    const parametros = [
      { clave: 'rmv', valor: '1230', descripcion: 'Remuneracion Minima Vital vigente', categoria: 'remuneracion', fuente: 'DS 003-2023-TR' },
      { clave: 'uit', valor: '5500', descripcion: 'Unidad Impositiva Tributaria 2026', categoria: 'tributario', fuente: 'DS 312-2025-EF' },
      { clave: 'essalud', valor: '9', descripcion: 'Tasa EsSalud (%) sobre remuneracion', categoria: 'aportaciones', fuente: 'Ley 26790' },
      { clave: 'essalud_agrario', valor: '4', descripcion: 'Tasa EsSalud Agrario (%)', categoria: 'aportaciones', fuente: 'Ley 31110' },
      { clave: 'afp_comision_habitat', valor: '1.14', descripcion: 'Comision AFP Habitat (%)', categoria: 'afp', fuente: 'SBS' },
      { clave: 'afp_comision_integra', valor: '1.47', descripcion: 'Comision AFP Integra (%)', categoria: 'afp', fuente: 'SBS' },
      { clave: 'afp_comision_prima', valor: '1.45', descripcion: 'Comision AFP Prima (%)', categoria: 'afp', fuente: 'SBS' },
      { clave: 'afp_comision_profuturo', valor: '1.47', descripcion: 'Comision AFP Profuturo (%)', categoria: 'afp', fuente: 'SBS' },
      { clave: 'afp_prima_seguro', valor: '1.37', descripcion: 'Prima de Seguro AFP (%) - Ley 32123', categoria: 'afp', fuente: 'Ley 32123' },
      { clave: 'afp_fondo', valor: '10', descripcion: 'Aporte al fondo AFP (%)', categoria: 'afp', fuente: 'Ley 25897' },
      { clave: 'onp', valor: '13', descripcion: 'Aporte ONP (%)', categoria: 'aportaciones', fuente: 'Ley 19990' },
      { clave: 'asignacion_familiar', valor: '1230', descripcion: 'Asignacion familiar (10% RMV)', categoria: 'remuneracion', fuente: 'Ley 27571' },
      { clave: 'senati', valor: '0.75', descripcion: 'Aporte SENATI (%) - solo regimen industrial', categoria: 'aportaciones', fuente: 'Ley 27978' },
      { clave: 'ir_quinta_escala', valor: '8,14,17,20,30', descripcion: 'Escalas IR 5ta categoria (%)', categoria: 'tributario', fuente: 'Art 53 LIR' },
    ]
    await Promise.all(parametros.map((p) => db.parametro.create({ data: p })))

    // ============ NORMAS LABORALES (global) ============
    const normas = [
      {
        regimen: 'general728',
        categoria: 'marco_legal',
        titulo: 'Decreto Legislativo 728 - Ley de Productividad y Competitividad Laboral',
        contenido: 'Norma principal del regimen laboral privado. Regula contrato de trabajo, jornadas, descansos y extincion del contrato.',
        baseLegal: 'D.S. 05-95-TR (TUO DL 728)',
        ejemplo: 'Empresa privada contrata contador con contrato indeterminado. Tiene CTS, gratificaciones, vacaciones.',
        orden: 1,
      },
      {
        regimen: 'general',
        categoria: 'cese',
        titulo: 'CTS - Compensacion por Tiempo de Servicios',
        contenido: 'Deposito semestral equivalente a un doceavo de la remuneracion por mes laborado y un treintavo por dia.',
        baseLegal: 'D.S. 001-97-TR',
        ejemplo: 'Trabajador con remuneracion S/ 2,000 y 6 meses: 2000/12*6 = S/ 1,000 de CTS.',
        orden: 2,
      },
      {
        regimen: 'general',
        categoria: 'beneficios',
        titulo: 'Gratificaciones por Fiestas Patrias y Navidad',
        contenido: 'Dos gratificaciones al ano (julio y diciembre) equivalentes a una remuneracion mensual cada una.',
        baseLegal: 'Ley 27735',
        ejemplo: 'Trabajador S/ 1,500 recibe S/ 1,500 en julio y S/ 1,500 en diciembre (mas 9% bonificacion si AFP).',
        orden: 3,
      },
      {
        regimen: 'general',
        categoria: 'beneficios',
        titulo: 'Vacaciones - 30 dias calendario',
        contenido: '30 dias calendario de descanso vacacional por cada año de servicio. Truncas proporcionales al cese.',
        baseLegal: 'D.S. 012-2021-TR',
        ejemplo: 'Trabajador cesado a 8 meses: 30/12*8 = 20 dias de vacaciones truncas.',
        orden: 4,
      },
      {
        regimen: 'general',
        categoria: 'cese',
        titulo: 'Indemnizacion por cese injustificado',
        contenido: '1.5 remuneraciones mensuales por año laborado en caso de cese sin causa justa.',
        baseLegal: 'Art. 34 LPCL (Ley 728)',
        ejemplo: 'Trabajador S/ 2,000 con 3 años: 1.5*2000*3 = S/ 9,000.',
        orden: 5,
      },
      {
        regimen: 'general',
        categoria: 'aportaciones',
        titulo: 'Sistema Privado de Pensiones (AFP)',
        contenido: 'Aporte obligatorio del 10% al fondo, comision AFP y prima de seguro 1.37% (Ley 32123). Total ~12.87%.',
        baseLegal: 'Ley 25897, Ley 32123',
        ejemplo: 'Remuneracion S/ 2,000 con Habitat: 10%+1.14%+1.37% = S/ 250.20 de descuento AFP.',
        orden: 6,
      },
    ]
    await Promise.all(normas.map((n) => db.normaLaboral.create({ data: n })))

    // ============ EVENTOS DE CALENDARIO (global) ============
    const eventos = [
      {
        titulo: 'PDT-601 Noviembre 2026',
        descripcion: 'Declaracion y pago de PDT-601 correspondiente a noviembre 2026.',
        fecha: new Date('2026-12-14'),
        tipo: 'pdt601',
        recurrente: 'mensual',
      },
      {
        titulo: 'PLAME Noviembre 2026',
        descripcion: 'Presentacion de Planilla Electronica Mensual (PLAME) ante MTPE.',
        fecha: new Date('2026-12-07'),
        tipo: 'plame',
        recurrente: 'mensual',
      },
      {
        titulo: 'Deposito CTS Noviembre 2026',
        descripcion: 'Deposito semestral de CTS correspondiente a mayo-octubre 2026.',
        fecha: new Date('2026-11-15'),
        tipo: 'cts',
        recurrente: 'semestral',
      },
      {
        titulo: 'Gratificacion Navidad 2026',
        descripcion: 'Pago de gratificacion por Navidad (hasta 15 de diciembre).',
        fecha: new Date('2026-12-15'),
        tipo: 'gratificacion',
        recurrente: 'anual',
      },
    ]
    await Promise.all(eventos.map((e) => db.eventoCalendario.create({ data: e })))

    return NextResponse.json({
      status: 'ok',
      message: 'Base de datos inicializada correctamente (multi-tenant v2).',
      datos: {
        organizations: 1,
        users: 2,
        empresas: 1,
        trabajadores: trabajadoresData.length,
        normas: normas.length,
        parametros: parametros.length,
        eventos: eventos.length,
      },
      credenciales: {
        super_admin: {
          email: 'admin@planillero.pe',
          password: process.env.SEED_ADMIN_PASSWORD ? '(definida en SEED_ADMIN_PASSWORD)' : adminPass,
          role: 'super_admin (ve todas las organizaciones)',
        },
        org_demo: {
          email: 'demo@indusur.pe',
          password: process.env.SEED_DEMO_PASSWORD ? '(definida en SEED_DEMO_PASSWORD)' : demoPass,
          role: 'org_admin (solo ve su organizacion)',
        },
      },
    })
  } catch (error) {
    console.error('[init] Error:', error)
    return NextResponse.json(
      {
        status: 'error',
        message: 'Error al inicializar base de datos.',
        detalle: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
