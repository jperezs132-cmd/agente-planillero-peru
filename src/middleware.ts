import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware de autenticación — verifica la cookie de sesión de NextAuth
// Si no hay sesión, redirige a /login (excepto en rutas públicas)
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rutas públicas — no requieren autenticación
  const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/api/auth', '/api/admin/init', '/api/parametros', '/api/normas']
  const isPublic = publicPaths.some((p) => pathname.startsWith(p))

  if (isPublic) {
    return NextResponse.next()
  }

  // Verificar cookie de sesión de NextAuth
  const sessionToken =
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value

  if (!sessionToken) {
    // Para rutas API, responder 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }
    // Para páginas, redirigir a login
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Protege TODO excepto:
     * - _next/static, _next/image (assets)
     * - favicon.ico, logo.svg
     * - api/auth (NextAuth endpoints)
     * - api/admin/init (endpoint de inicialización)
     * - login, register (páginas de auth)
     */
    '/((?!_next/static|_next/image|favicon.ico|logo.svg|api/auth|api/admin/init|api/parametros|api/normas|login|register|forgot-password|reset-password).*)',
  ],
}
