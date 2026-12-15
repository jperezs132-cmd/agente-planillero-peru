import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { limitar, ipDe } from '@/lib/rate-limit'
import { validarPassword } from '@/lib/password-policy'

function hashPassword(plain: string): string {
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(plain, salt)
  if (!hash) throw new Error('bcrypt.hashSync devolvio null')
  return hash
}

// POST /api/auth/reset-password — valida token y actualiza contraseña
export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json()

    if (!token) {
      return NextResponse.json({ message: 'Token requerido' }, { status: 400 })
    }
    const rl = limitar(`reset:${ipDe(req.headers)}`, 10, 60 * 60 * 1000)
    if (!rl.permitido) {
      return NextResponse.json({ message: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429 })
    }
    const errPass = validarPassword(password)
    if (errPass) {
      return NextResponse.json(
        { message: errPass },
        { status: 400 }
      )
    }

    // Buscar token válido
    const reset = await db.passwordReset.findUnique({
      where: { token },
    })

    if (!reset) {
      return NextResponse.json({ message: 'Token inválido' }, { status: 400 })
    }
    if (reset.usado) {
      return NextResponse.json({ message: 'Este enlace ya fue usado' }, { status: 400 })
    }
    if (reset.expiresAt < new Date()) {
      return NextResponse.json({ message: 'El enlace expiró' }, { status: 400 })
    }

    // Actualizar contraseña
    const hashedPassword = hashPassword(password)
    await db.user.update({
      where: { email: reset.email },
      data: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    })

    // Marcar token como usado
    await db.passwordReset.update({
      where: { id: reset.id },
      data: { usado: true },
    })

    return NextResponse.json({
      status: 'ok',
      message: 'Contraseña actualizada correctamente',
    })
  } catch (error) {
    console.error('[reset-password] Error:', error)
    return NextResponse.json(
      { status: 'error', message: 'Error al restablecer contraseña' },
      { status: 500 }
    )
  }
}
