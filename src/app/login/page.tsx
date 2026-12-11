'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calculator, Loader2, Phone, Mail, MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (res?.error) {
      setError('Email o contraseña incorrectos')
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-blue-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Agente Planillero Perú</CardTitle>
          <CardDescription>Inicia sesión para acceder al sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.pe"
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Ingresando...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </Button>
          </form>
          <div className="mt-6 space-y-2 text-center text-sm">
            <Link
              href="/forgot-password"
              className="text-muted-foreground hover:text-teal-600 block"
            >
              ¿Olvidaste tu contraseña?
            </Link>
            <div className="text-muted-foreground">
              ¿No tienes cuenta?{' '}
              <Link href="/register" className="text-teal-600 hover:underline font-medium">
                Registra tu empresa
              </Link>
            </div>
          </div>

          {/* Recuadro de soporte */}
          <div className="mt-6 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-2 text-center">
              ¿Sin acceso a tu correo?
            </p>
            <div className="flex flex-col gap-1.5 text-xs">
              <a
                href="https://wa.me/51999888777"
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 text-green-600 hover:underline"
              >
                <MessageCircle className="h-3 w-3" /> WhatsApp: +51 999 888 777
              </a>
              <a
                href="tel:015551234"
                className="flex items-center gap-2 text-slate-600 hover:underline"
              >
                <Phone className="h-3 w-3" /> Teléfono: 01-555-1234
              </a>
              <a
                href="mailto:soporte@agente-planillero.pe"
                className="flex items-center gap-2 text-slate-600 hover:underline"
              >
                <Mail className="h-3 w-3" /> soporte@agente-planillero.pe
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
