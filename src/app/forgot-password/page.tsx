'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calculator, Loader2, Mail, ArrowLeft, Phone, MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-blue-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Recuperar contraseña</CardTitle>
          <CardDescription>
            {sent
              ? 'Revisa tu correo electrónico'
              : 'Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <Mail className="h-8 w-8 text-emerald-600" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Si el email <span className="text-teal-600">{email}</span> está registrado,
                </p>
                <p className="text-sm text-muted-foreground">
                  recibirás un enlace para restablecer tu contraseña en los próximos minutos.
                  Revisa también tu carpeta de spam.
                </p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                Enviar a otro email
              </Button>
            </div>
          ) : (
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
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
                  </>
                ) : (
                  'Enviar enlace de recuperación'
                )}
              </Button>
            </form>
          )}
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm text-teal-600 hover:underline font-medium inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3 w-3" /> Volver al inicio de sesión
            </Link>
          </div>

          {/* Recuadro de soporte */}
          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-2 text-center">
              ¿No recibiste el email o sin acceso al correo?
            </p>
            <div className="flex flex-col gap-1.5 text-xs">
              <a
                href="https://wa.me/51999888777"
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 text-green-600 hover:underline justify-center"
              >
                <MessageCircle className="h-3 w-3" /> WhatsApp: +51 999 888 777
              </a>
              <a
                href="tel:015551234"
                className="flex items-center gap-2 text-slate-600 hover:underline justify-center"
              >
                <Phone className="h-3 w-3" /> 01-555-1234
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
