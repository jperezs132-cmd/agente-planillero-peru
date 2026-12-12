import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware de autenticación
// - API routes: responden 401 si no hay sesión
// - Páginas: NO se redirigen aquí (useSession en page.tsx lo maneja)
// Esto evita loops de redirección entre middleware y useEffect
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Solo proteger rutas API (no páginas, no assets)
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Rutas API públicas — no requieren autenticación
  const publicApis = ['/api/auth', '/api/admin/init', '/api/parametros', '/api/normas']
  const isPublic = publicApis.some((p) => pathname.startsWith(p))

  if (isPublic) {
    return NextResponse.next()
  }

  // Verificar cookie de sesión de NextAuth
  const sessionToken =
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value

  if (!sessionToken) {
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
