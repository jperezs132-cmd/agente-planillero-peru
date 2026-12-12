// Helper para fetch con manejo automático de errores
// Evita crashes cuando la API responde 401 u otros errores

export async function apiFetch<T = any>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) {
      console.warn(`[apiFetch] ${url} responded ${res.status}`)
      return null
    }
    return await res.json() as T
  } catch (e) {
    console.error(`[apiFetch] Error fetching ${url}:`, e)
    return null
  }
}

// Helper para fetch con arrays — devuelve [] si falla, nunca undefined
export async function apiFetchArray<T = any>(url: string): Promise<T[]> {
  const data = await apiFetch<T[]>(url)
  return Array.isArray(data) ? data : []
}
