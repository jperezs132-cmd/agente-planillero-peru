'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Building2,
  Users,
  Shield,
  KeyRound,
  Search,
  Copy,
  Check,
  Ban,
  CheckCircle,
  Crown,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'

interface OrgData {
  id: string
  ruc: string
  razonSocial: string
  email: string
  plan: string
  estado: string
  limiteTrabajadores: number
  createdAt: string
  trabajadoresCount: number
  _count: { users: number; empresas: number }
}

interface UserData {
  id: string
  email: string
  name: string | null
  role: string
  createdAt: string
  organization: {
    id: string
    razonSocial: string
    ruc: string
    plan: string
    estado: string
    limiteTrabajadores: number
  } | null
}

export default function AdminPanel() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [orgs, setOrgs] = useState<OrgData[]>([])
  const [users, setUsers] = useState<UserData[]>([])
  const [search, setSearch] = useState('')
  const [resetDialog, setResetDialog] = useState<UserData | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [resetting, setResetting] = useState(false)
  const [copied, setCopied] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      if (res.ok) {
        const data = await res.json()
        setOrgs(data.organizations || [])
        setUsers(data.users || [])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated') {
      if ((session.user as any)?.role !== 'super_admin') {
        router.push('/')
      } else {
        loadData()
      }
    }
  }, [status, session, router, loadData])

  async function handleResetPassword(user: UserData) {
    setResetting(true)
    setTempPassword(null)
    setResetDialog(user)
    try {
      const res = await fetch('/api/admin/reset-user-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      })
      const data = await res.json()
      if (res.ok && data.tempPassword) {
        setTempPassword(data.tempPassword)
        toast.success(`Contraseña reseteada para ${user.email}`)
      } else {
        toast.error(data.error || data.message || 'Error al resetear')
      }
    } catch {
      toast.error('Error de conexión')
    } finally {
      setResetting(false)
    }
  }

  async function changeOrgStatus(org: OrgData, newEstado: string) {
    try {
      const res = await fetch(`/api/admin/organizations/${org.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: newEstado }),
      })
      if (res.ok) {
        toast.success(`${org.razonSocial}: ${newEstado}`)
        loadData()
      }
    } catch {
      toast.error('Error')
    }
  }

  async function changeOrgPlan(org: OrgData, newPlan: string) {
    try {
      const res = await fetch(`/api/admin/organizations/${org.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: newPlan }),
      })
      if (res.ok) {
        toast.success(`${org.razonSocial} → plan ${newPlan}`)
        loadData()
      }
    } catch {
      toast.error('Error')
    }
  }

  function copyPassword() {
    if (tempPassword) {
      navigator.clipboard.writeText(tempPassword)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.organization?.razonSocial.toLowerCase().includes(search.toLowerCase())
  )

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Crown className="h-6 w-6 text-amber-500" />
              Panel Super Admin
            </h1>
            <p className="text-sm text-muted-foreground">
              Gestiona organizaciones, usuarios y contraseñas
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/')}>
            ← Volver al sistema
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Building2 className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{orgs.length}</p>
                  <p className="text-xs text-muted-foreground">Organizaciones</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-emerald-600" />
                <div>
                  <p className="text-2xl font-bold">{users.length}</p>
                  <p className="text-xs text-muted-foreground">Usuarios</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{orgs.filter((o) => o.estado === 'activa').length}</p>
                  <p className="text-xs text-muted-foreground">Activas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {orgs.reduce((sum, o) => sum + o.trabajadoresCount, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Trabajadores totales</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Organizaciones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" /> Organizaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Razón Social</th>
                    <th className="pb-2 pr-4">RUC</th>
                    <th className="pb-2 pr-4">Plan</th>
                    <th className="pb-2 pr-4">Trab.</th>
                    <th className="pb-2 pr-4">Estado</th>
                    <th className="pb-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {orgs.map((org) => (
                    <tr key={org.id} className="border-b">
                      <td className="py-3 pr-4 font-medium">{org.razonSocial}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{org.ruc}</td>
                      <td className="py-3 pr-4">
                        <select
                          value={org.plan}
                          onChange={(e) => changeOrgPlan(org, e.target.value)}
                          className="text-xs border rounded px-2 py-1"
                        >
                          <option value="free">Free (5)</option>
                          <option value="basico">Básico (50)</option>
                          <option value="pro">Pro (200)</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        {org.trabajadoresCount}/{org.limiteTrabajadores === 999999 ? '∞' : org.limiteTrabajadores}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          className={
                            org.estado === 'activa'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }
                        >
                          {org.estado}
                        </Badge>
                      </td>
                      <td className="py-3">
                        {org.estado === 'activa' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => changeOrgStatus(org, 'suspendida')}
                          >
                            <Ban className="h-3 w-3 mr-1" /> Suspender
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => changeOrgStatus(org, 'activa')}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" /> Activar
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Usuarios */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" /> Usuarios
              </CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Usuario</th>
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">Rol</th>
                    <th className="pb-2 pr-4">Organización</th>
                    <th className="pb-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b">
                      <td className="py-3 pr-4 font-medium">{user.name || '-'}</td>
                      <td className="py-3 pr-4 text-xs">{user.email}</td>
                      <td className="py-3 pr-4">
                        <Badge
                          className={
                            user.role === 'super_admin'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {user.organization?.razonSocial || '—'}
                      </td>
                      <td className="py-3">
                        {user.role !== 'super_admin' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResetPassword(user)}
                          >
                            <KeyRound className="h-3 w-3 mr-1" /> Reset password
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialog de contraseña temporal */}
      <Dialog open={!!resetDialog} onOpenChange={(open) => !open && setResetDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" /> Contraseña temporal
            </DialogTitle>
            <DialogDescription>
              {resetDialog && `Usuario: ${resetDialog.email}`}
            </DialogDescription>
          </DialogHeader>
          {resetting ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : tempPassword ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-xs text-amber-700 mb-2">CONTRASEÑA TEMPORAL:</p>
                <div className="flex items-center gap-2">
                  <code className="text-lg font-mono font-bold bg-white px-3 py-1 rounded border">
                    {tempPassword}
                  </code>
                  <Button size="sm" variant="outline" onClick={copyPassword}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="text-sm space-y-1 text-muted-foreground">
                <p>
                  <strong>Instrucciones para el cliente:</strong>
                </p>
                <p>1. Comunica esta contraseña por WhatsApp o teléfono</p>
                <p>2. El usuario entra con su email + esta contraseña</p>
                <p>3. Deberá cambiarla desde su perfil</p>
                <p>
                  <strong>Usuario:</strong> {resetDialog?.email}
                </p>
              </div>
              <Button className="w-full" onClick={() => setResetDialog(null)}>
                Listo
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
