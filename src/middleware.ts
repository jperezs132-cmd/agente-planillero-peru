export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    /*
     * Protege TODO excepto:
     * - api/auth (NextAuth endpoints)
     * - api/admin/init (endpoint de inicialización público)
     * - _next/static, _next/image (assets)
     * - favicon.ico, logo.svg
     * - login, register (páginas de auth)
     */
    '/((?!api/auth|api/admin/init|_next/static|_next/image|favicon.ico|logo.svg|login|register).*)',
  ],
}
