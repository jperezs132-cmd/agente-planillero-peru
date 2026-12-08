'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, Trash2, Loader2, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'

interface LogoUploaderProps {
  empresaId: string
  logoUrl: string | null
  razonSocial: string
  onUpdated?: (logoUrl: string | null) => void
}

export function LogoUploader({ empresaId, logoUrl, razonSocial, onUpdated }: LogoUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [currentLogo, setCurrentLogo] = useState<string | null>(logoUrl)
  const fileRef = useRef<HTMLInputElement>(null)

  // Generar iniciales para fallback
  const iniciales = razonSocial
    .split(' ')
    .filter(w => w.length > 2 && !['S.A.C', 'SAC', 'S.A', 'SA', 'EIRL', 'E.I.R.L'].includes(w.toUpperCase()))
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'EM'

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('logo', file)
      const res = await fetch(`/api/empresas/${empresaId}/logo`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (res.ok) {
        // Recargar el logo con timestamp para evitar cache
        const newUrl = `data:${file.type};base64,${await file.arrayBuffer().then(b => Buffer.from(b).toString('base64'))}`
        setCurrentLogo(newUrl)
        onUpdated?.(newUrl)
        toast.success('Logo actualizado correctamente')
      } else {
        toast.error(data.error || 'Error al subir logo')
      }
    } catch (err) {
      toast.error('Error de conexión')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function handleDelete() {
    setUploading(true)
    try {
      const res = await fetch(`/api/empresas/${empresaId}/logo`, { method: 'DELETE' })
      if (res.ok) {
        setCurrentLogo(null)
        onUpdated?.(null)
        toast.success('Logo eliminado')
      } else {
        toast.error('Error al eliminar')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      {/* Preview del logo */}
      <div className="h-16 w-16 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden bg-slate-50">
        {currentLogo ? (
          <img src={currentLogo} alt="Logo" className="h-full w-full object-contain" />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-teal-500 to-emerald-600 text-white font-bold text-lg">
            {iniciales}
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 mr-1" />
            )}
            {currentLogo ? 'Cambiar' : 'Subir logo'}
          </Button>
          {currentLogo && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Quitar
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          PNG, JPG, SVG o WebP · máx 2MB
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
          onChange={handleUpload}
          className="hidden"
        />
      </div>
    </div>
  )
}

// Componente para mostrar logo en documentos (boletas, certificados, etc.)
export function LogoDisplay({
  logoUrl,
  razonSocial,
  size = 'md',
}: {
  logoUrl: string | null
  razonSocial: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const iniciales = razonSocial
    .split(' ')
    .filter(w => w.length > 2 && !['S.A.C', 'SAC', 'S.A', 'SA', 'EIRL', 'E.I.R.L'].includes(w.toUpperCase()))
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'EM'

  const sizes = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-16 w-16 text-lg',
    lg: 'h-20 w-20 text-xl',
  }

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={razonSocial}
        className={`${sizes[size]} object-contain rounded`}
      />
    )
  }

  return (
    <div className={`${sizes[size]} rounded bg-gradient-to-br from-teal-600 to-emerald-700 flex items-center justify-center text-white font-bold`}>
      {iniciales}
    </div>
  )
}
