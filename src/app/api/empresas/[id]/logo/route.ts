import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrgId } from '@/lib/auth'

// POST /api/empresas/[id]/logo — subir logo (base64 data URL)
// Acepta: PNG, JPG, SVG, WebP — máx 2MB
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const orgId = await getOrgId()
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const empresa = await db.empresa.findFirst({
    where: { id: params.id, organizationId: orgId },
  })
  if (!empresa) {
    return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('logo') as File
    if (!file) {
      return NextResponse.json({ error: 'No se envió archivo' }, { status: 400 })
    }

    // Validar tipo
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp']
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: 'Formato no soportado. Use PNG, JPG, SVG o WebP.' }, { status: 400 })
    }

    // Validar tamaño (2MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'El archivo excede 2MB' }, { status: 400 })
    }

    // Convertir a base64 data URL
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')
    const dataUrl = `data:${file.type};base64,${base64}`

    // Guardar en DB
    await db.empresa.update({
      where: { id: params.id },
      data: { logoUrl: dataUrl },
    })

    return NextResponse.json({
      status: 'ok',
      message: 'Logo actualizado',
      logoUrl: dataUrl.substring(0, 50) + '...',
      size: file.size,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// DELETE /api/empresas/[id]/logo — quitar logo
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const orgId = await getOrgId()
  if (!orgId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const empresa = await db.empresa.findFirst({
    where: { id: params.id, organizationId: orgId },
  })
  if (!empresa) {
    return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
  }

  await db.empresa.update({
    where: { id: params.id },
    data: { logoUrl: null },
  })

  return NextResponse.json({ status: 'ok', message: 'Logo eliminado' })
}
