import type { NextAuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth'  // static import (no dynamic)
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from './db'
import { limitar, ipDe } from '@/lib/rate-limit'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credenciales',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'tu@empresa.pe' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null

        // Freno a fuerza bruta: 8 intentos por correo+IP cada 15 minutos
        const rl = limitar(`login:${credentials.email.toLowerCase()}:${ipDe(req?.headers as any)}`, 8, 15 * 60 * 1000)
        if (!rl.permitido) return null

        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
          include: { organization: true },
        })

        if (!user) return null

        // Usar compareSync (más robusto en serverless que compare async)
        const valid = bcrypt.compareSync(credentials.password, user.password)
        if (!valid) return null

        return {
          id: user.id,
          email: user.email,
          name: user.name || user.email,
          role: user.role,
          organizationId: user.organizationId || '',
        } as any
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.organizationId = (user as any).organizationId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).id = token.sub
        ;(session.user as any).role = token.role
        ;(session.user as any).organizationId = token.organizationId
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

// Helper para obtener organizationId del usuario actual (server-side)
export async function getOrgId(): Promise<string | null> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null
    const orgId = (session.user as any).organizationId
    if (orgId) return orgId
    // Fallback: JWT antiguo o sin organizationId -> consultar la BD
    const userId = (session.user as any).id as string | undefined
    const email = session.user.email?.toLowerCase()
    const user = userId
      ? await db.user.findUnique({ where: { id: userId }, select: { organizationId: true } })
      : email
        ? await db.user.findUnique({ where: { email }, select: { organizationId: true } })
        : null
    return user?.organizationId || null
  } catch (e) {
    console.error('[getOrgId] Error:', e)
    return null
  }
}

// Helper para super-admin (ve todas las organizaciones)
export async function isSuperAdmin(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions)
    return (session?.user as any)?.role === 'super_admin'
  } catch (e) {
    console.error('[isSuperAdmin] Error:', e)
    return false
  }
}

// ---------------------------------------------------------------------------
// Alcance de acceso a datos
// - Usuario normal: solo su organizacion
// - super_admin: todas las organizaciones (solo lectura/gestion)
// - Sin sesion o sin organizacion: sin acceso
// ---------------------------------------------------------------------------
export type AuthScope = { authenticated: boolean; superAdmin: boolean; orgId: string | null }

export async function getAuthScope(): Promise<AuthScope> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { authenticated: false, superAdmin: false, orgId: null }
    const superAdmin = (session.user as any).role === 'super_admin'
    const orgId = await getOrgId()
    return { authenticated: true, superAdmin, orgId }
  } catch (e) {
    console.error('[getAuthScope] Error:', e)
    return { authenticated: false, superAdmin: false, orgId: null }
  }
}

// Filtro Prisma para limitar consultas por organizacion. null = sin acceso (responder 401).
export function scopeWhere(scope: AuthScope): { organizationId?: string } | null {
  if (!scope.authenticated) return null
  if (scope.superAdmin) return {}
  if (!scope.orgId) return null
  return { organizationId: scope.orgId }
}
