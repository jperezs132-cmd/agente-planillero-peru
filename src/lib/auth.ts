import type { NextAuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth'  // static import (no dynamic)
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credenciales',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'tu@empresa.pe' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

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
// Si no hay sesión (uso personal sin auth), devuelve la primera organización
export async function getOrgId(): Promise<string | null> {
  try {
    const session = await getServerSession(authOptions)
    const orgId = (session?.user as any)?.organizationId
    if (orgId) return orgId

    // Sin sesión — devolver la primera organización disponible (uso personal)
    const firstOrg = await db.organization.findFirst()
    return firstOrg?.id || null
  } catch (e) {
    console.error('[getOrgId] Error:', e)
    // Fallback: buscar cualquier organización
    try {
      const firstOrg = await db.organization.findFirst()
      return firstOrg?.id || null
    } catch {
      return null
    }
  }
}

// Helper para super-admin (ve todas las organizaciones)
// Sin auth, siempre es super_admin (uso personal)
export async function isSuperAdmin(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions)
    if ((session?.user as any)?.role === 'super_admin') return true
    // Sin sesión — modo personal, acceso total
    return true
  } catch {
    return true
  }
}
