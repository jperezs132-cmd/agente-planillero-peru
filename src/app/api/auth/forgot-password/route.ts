import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { Resend } from 'resend'
import crypto from 'crypto'
import { limitar, ipDe } from '@/lib/rate-limit'

const resend = new Resend(process.env.RESEND_API_KEY)

function hashPassword(plain: string): string {
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(plain, salt)
  if (!hash) throw new Error('bcrypt.hashSync devolvio null')
  return hash
}

// POST /api/auth/forgot-password — solicita reset, envía email con link
export async function POST(req: NextRequest) {
  try {
    const rl = limitar(`forgot:${ipDe(req.headers)}`, 5, 60 * 60 * 1000)
    if (!rl.permitido) {
      return NextResponse.json({ message: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429 })
    }
    const { email } = await req.json()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: 'Email inválido' }, { status: 400 })
    }

    const emailLower = email.toLowerCase()
    const user = await db.user.findUnique({ where: { email: emailLower } })

    // Por seguridad, siempre respondemos lo mismo (no revelar si el email existe)
    const genericResponse = {
      status: 'ok',
      message:
        'Si el email está registrado, recibirás un enlace para restablecer tu contraseña en los próximos minutos.',
    }

    if (!user) {
      // No revelar que el email no existe
      return NextResponse.json(genericResponse)
    }

    // Generar token único
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

    // Invalidar tokens anteriores del mismo email
    await db.passwordReset.updateMany({
      where: { email: emailLower, usado: false },
      data: { usado: true },
    })

    // Crear nuevo token
    await db.passwordReset.create({
      data: {
        email: emailLower,
        token,
        expiresAt,
        usado: false,
      },
    })

    // Construir URL de reset
    const baseUrl = process.env.NEXTAUTH_URL || 'https://agente-planillero-peru.vercel.app'
    const resetUrl = `${baseUrl}/reset-password?token=${token}`

    // Enviar email
    const { error } = await resend.emails.send({
      from: 'Agente Planillero Perú <onboarding@resend.dev>',
      to: emailLower,
      subject: 'Recuperar tu contraseña - Agente Planillero Perú',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #0f766e, #0d9488); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 22px;">Agente Planillero Perú</h1>
            <p style="color: #ccfbf1; margin: 5px 0 0; font-size: 14px;">Sistema integral de planillas</p>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
            <h2 style="color: #0f766e; margin-top: 0;">Recuperar tu contraseña</h2>
            <p style="color: #475569; font-size: 15px;">Hola ${user.name || ''},</p>
            <p style="color: #475569; font-size: 15px;">
              Recibimos una solicitud para restablecer la contraseña de tu cuenta.
              Haz clic en el botón para crear una nueva:
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: #0f766e; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">
                Restablecer contraseña
              </a>
            </div>
            <p style="color: #94a3b8; font-size: 13px;">
              O copia este enlace: <br>
              <a href="${resetUrl}" style="color: #0f766e; word-break: break-all;">${resetUrl}</a>
            </p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 25px 0;">
            <p style="color: #94a3b8; font-size: 12px;">
              Este enlace expira en 1 hora.<br>
              Si no solicitaste este cambio, ignora este email y tu contraseña seguirá igual.<br><br>
              <strong>Agente Planillero Perú</strong>
            </p>
          </div>
        </div>
      `,
    })

    if (error) {
      console.error('[forgot-password] Resend error:', error)
      // No revelar el error al usuario por seguridad
    }

    return NextResponse.json(genericResponse)
  } catch (error) {
    console.error('[forgot-password] Error:', error)
    return NextResponse.json(
      { status: 'error', message: 'Error al procesar la solicitud' },
      { status: 500 }
    )
  }
}
