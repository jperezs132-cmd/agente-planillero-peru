import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware DESACTIVADO — uso personal sin auth
// Todas las rutas son públicas
export function middleware(request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [],
}
