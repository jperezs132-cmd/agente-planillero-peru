import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isSuperAdmin } from '@/lib/auth'

// PATCH /api/admin/organizations/[id] — suspender/activar/cambiar plan
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const isSuper = await isSuperAdmin()
  if (!isSuper) {
    return NextResponse.json({ error: 'Requiere super_admin' }, { status: 403 })
  }

  try {
    const data = await req.json()
    const updateData: any = { updatedAt: new Date() }
    if (data.estado) updateData.estado = data.estado
    if (data.plan) {
      updateData.plan = data.plan
      const limits: Record<string, number> = {
        free: 5,
        basico: 50,
        pro: 200,
        enterprise: 999999,
      }
      if (limits[data.plan]) updateData.limiteTrabajadores = limits[data.plan]
    }

    const org = await db.organization.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json({ status: 'ok', organization: org })
  } catch (error) {
    return NextResponse.json({ error: 'Error al actualizar' }, { status: 500 })
  }
}
