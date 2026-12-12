import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { isSuperAdmin } from '@/lib/auth'

function hashPassword(plain: string): string {
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(plain, salt)
  if (!hash) throw new Error('bcrypt.hashSync devolvio null')
  return hash
}

// Generar contraseña temporal segura
function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  const symbols = '!@#$%&*'
  let password = ''
  for (let i = 0; i < 10; i++) {
    password += chars[Math.floor(Math.random() * chars.length)]
  }
  password += symbols[Math.floor(Math.random() * symbols.length)]
  return password
}

// POST /api/admin/reset-user-password — super_admin resetea contraseña de cualquier usuario
// Body: { userId: string }
export async function POST(req: NextRequest) {
  const isSuper = await isSuperAdmin()
  if (!isSuper) {
    return NextResponse.json({ error: 'Requiere super_admin' }, { status: 403 })
  }

  try {
    const { userId } = await req.json()
    if (!userId) {
      return NextResponse.json({ error: 'userId requerido' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    // No permitir resetear la contraseña del super_admin a sí mismo por aquí
    if (user.role === 'super_admin') {
      return NextResponse.json(
        { error: 'No puedes resetear tu propia contraseña de super_admin aquí' },
        { status: 400 }
      )
    }

    const tempPassword = generateTempPassword()
    const hashedPassword = hashPassword(tempPassword)

    await db.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      status: 'ok',
      message: 'Contraseña reseteada correctamente',
      email: user.email,
      name: user.name,
      tempPassword, // Se muestra solo al super_admin
      instrucciones:
        'Comunica esta contraseña al usuario por WhatsApp o teléfono. Deberá cambiarla al ingresar.',
    })
  } catch (error) {
    console.error('[reset-user-password] Error:', error)
    return NextResponse.json(
      { status: 'error', message: 'Error al resetear contraseña' },
      { status: 500 }
    )
  }
}
