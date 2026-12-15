import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { limitar, ipDe } from '@/lib/rate-limit'
import { validarPassword } from '@/lib/password-policy'

// Helper robusto (hashSync evita problemas de Promise en serverless)
function hashPassword(plain: string): string {
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(plain, salt)
  if (!hash) throw new Error('bcrypt.hashSync devolvio null')
  return hash
}

// POST /api/auth/register — Registro público de nueva organización + usuario admin
export async function POST(req: NextRequest) {
  try {
    const rl = limitar(`register:${ipDe(req.headers)}`, 5, 60 * 60 * 1000)
    if (!rl.permitido) {
      return NextResponse.json({ message: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429 })
    }
    const body = await req.json()
    const { ruc, razonSocial, email, password, representante, telefono } = body

    // Validaciones
    if (!ruc || ruc.length !== 11) {
      return NextResponse.json({ message: 'RUC debe tener 11 dígitos' }, { status: 400 })
    }
    if (!razonSocial || razonSocial.length < 3) {
      return NextResponse.json({ message: 'Razón social requerida' }, { status: 400 })
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: 'Email inválido' }, { status: 400 })
    }
    const errPass = validarPassword(password)
    if (errPass) {
      return NextResponse.json({ message: errPass }, { status: 400 })
    }

    // Verificar que el RUC no esté registrado
    const existingRuc = await db.organization.findUnique({ where: { ruc } })
    if (existingRuc) {
      return NextResponse.json({ message: 'Este RUC ya está registrado' }, { status: 409 })
    }

    // Verificar que el email no esté registrado
    const existingEmail = await db.user.findUnique({ where: { email: email.toLowerCase() } })
    if (existingEmail) {
      return NextResponse.json({ message: 'Este email ya está registrado' }, { status: 409 })
    }

    // Crear organización + usuario admin en transacción
    const hashedPassword = hashPassword(password)

    const organization = await db.organization.create({
      data: {
        ruc,
        razonSocial,
        email: email.toLowerCase(),
        representante: representante || null,
        telefono: telefono || null,
        plan: 'free',
        limiteTrabajadores: 5,
        estado: 'activa',
        fechaTrial: new Date(),
      },
    })

    const user = await db.user.create({
      data: {
        email: email.toLowerCase(),
        name: representante || razonSocial,
        password: hashedPassword,
        role: 'org_admin',
        organizationId: organization.id,
      },
    })

    // Crear empresa por defecto dentro de la organización
    const empresa = await db.empresa.create({
      data: {
        organizationId: organization.id,
        ruc,
        razonSocial,
        regimen: 'general728',
        representante: representante || null,
        telefono: telefono || null,
        email: email.toLowerCase(),
      },
    })

    return NextResponse.json({
      status: 'ok',
      message: 'Organización creada correctamente',
      organizationId: organization.id,
      userId: user.id,
      empresaId: empresa.id,
      plan: 'free',
      limiteTrabajadores: 5,
    })
  } catch (error) {
    console.error('[register] Error:', error)
    return NextResponse.json(
      {
        status: 'error',
        message: 'Error al crear organización',
        detalle: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
