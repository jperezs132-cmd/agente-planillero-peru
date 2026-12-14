// Límite de intentos en memoria (ventana deslizante).
// LIMITACIÓN: en Vercel (serverless) cada instancia tiene su propia memoria, así que
// es una defensa básica contra fuerza bruta. Para un límite global usar Upstash/Redis.
const intentos = new Map<string, number[]>()

export function limitar(clave: string, max: number, ventanaMs: number): { permitido: boolean; reintentarEnSeg: number } {
  const ahora = Date.now()
  const recientes = (intentos.get(clave) || []).filter((t) => ahora - t < ventanaMs)
  if (recientes.length >= max) {
    intentos.set(clave, recientes)
    return { permitido: false, reintentarEnSeg: Math.ceil((ventanaMs - (ahora - recientes[0])) / 1000) }
  }
  recientes.push(ahora)
  intentos.set(clave, recientes)
  // Limpieza ocasional para no crecer sin límite
  if (intentos.size > 5000) {
    for (const [k, v] of intentos) if (!v.some((t) => ahora - t < ventanaMs)) intentos.delete(k)
  }
  return { permitido: true, reintentarEnSeg: 0 }
}

export function ipDe(headers: Headers | Record<string, string | string[] | undefined> | undefined): string {
  if (!headers) return 'desconocida'
  const get = (n: string) => {
    if (typeof (headers as Headers).get === 'function') return (headers as Headers).get(n) || undefined
    const v = (headers as Record<string, string | string[] | undefined>)[n]
    return Array.isArray(v) ? v[0] : v
  }
  return (get('x-forwarded-for') || get('x-real-ip') || 'desconocida').split(',')[0].trim()
}
