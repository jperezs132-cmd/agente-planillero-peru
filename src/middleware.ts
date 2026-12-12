import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Middleware de autenticacion
// - API routes: responden 401 si no hay una sesion VALIDA (se verifica la firma del JWT)
// - Paginas: NO se redirigen aqui (useSession en page.tsx lo maneja)
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Solo proteger rutas API (no paginas, no assets)
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Siempre publicas: login/registro/recuperacion (/api/auth) y /api/admin/init,
  // que se protege a si misma (token de inicializacion o super_admin).
  const alwaysPublic = ['/api/auth', '/api/admin/init']
  if (alwaysPublic.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Publicas SOLO para lectura (GET). Modificarlas exige sesion.
  const publicReadOnly = ['/api/parametros', '/api/normas']
  if (request.method === 'GET' && publicReadOnly.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Verifica firma y vigencia del JWT de NextAuth (maneja cookies fragmentadas)
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  if (!token) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Solo aplicar a rutas API
    '/((?!_next/static|_next/image|favicon.ico|logo.svg).*)',
  ],
}
