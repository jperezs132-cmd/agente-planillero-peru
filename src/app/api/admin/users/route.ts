import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrgId, isSuperAdmin } from '@/lib/auth'

// GET /api/admin/users — lista todos los usuarios (solo super_admin)
export async function GET() {
  const isSuper = await isSuperAdmin()
  if (!isSuper) {
    return NextResponse.json({ error: 'Requiere super_admin' }, { status: 403 })
  }

  const users = await db.user.findMany({
    include: {
      organization: {
        select: {
          id: true,
          razonSocial: true,
          ruc: true,
          plan: true,
          estado: true,
          limiteTrabajadores: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const orgs = await db.organization.findMany({
    include: {
      _count: { select: { users: true, empresas: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Contar trabajadores por organización
  const orgsWithCount = await Promise.all(
    orgs.map(async (org) => ({
      ...org,
      trabajadoresCount: await db.trabajador.count({ where: { organizationId: org.id } }),
    }))
  )

  return NextResponse.json({ users, organizations: orgsWithCount })
}
