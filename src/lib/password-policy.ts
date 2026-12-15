export const PASSWORD_MIN = 10

// Devuelve un mensaje de error o null si la contraseña es aceptable.
export function validarPassword(password: unknown): string | null {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN) {
    return `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres`
  }
  if (password.length > 128) return 'La contraseña es demasiado larga'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'La contraseña debe combinar letras y números'
  }
  return null
}
