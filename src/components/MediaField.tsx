import { ImagePlus, Loader2, Sparkles, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import type { AppSettings, MediaAsset } from '../types/site'
import { optimizeAndPrepareImage } from '../utils/imageOptimizer'

interface MediaFieldProps {
  label: string
  asset: MediaAsset
  onChange: (next: MediaAsset) => void
  settings: AppSettings
  maxWidthOrHeight?: number
  allowRemove?: boolean
  onRemove?: () => void
}

export function MediaField({
  label,
  asset,
  onChange,
  settings,
  maxWidthOrHeight = 1400,
  allowRemove = false,
  onRemove,
}: MediaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [optimizing, setOptimizing] = useState(false)

  async function handleFile(file: File) {
    setOptimizing(true)
    try {
      const res = await optimizeAndPrepareImage(file, asset.alt || label, {
        maxWidthOrHeight,
        cloudinaryCloudName: settings.cloudinaryCloudName,
        cloudinaryUploadPreset: settings.cloudinaryUploadPreset,
      })
      onChange(res.asset)
      toast.success(
        res.uploadedToCloudinary
          ? `Subida a Cloudinary (${res.optimizedKb} KB, -${res.savedPercent}%)`
          : `Optimizada a WebP: ${res.originalKb} KB → ${res.optimizedKb} KB (-${res.savedPercent}%)`,
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al optimizar imagen')
    } finally {
      setOptimizing(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <div className="flex items-center gap-1.5">
          {asset.sizeKb ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <Sparkles className="h-3 w-3" /> {asset.sizeKb} KB
            </span>
          ) : null}
          {allowRemove && onRemove ? (
            <button
              type="button"
              onClick={onRemove}
              className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
              title="Quitar imagen"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {asset.url ? (
            <img
              src={asset.url}
              alt={asset.alt || label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-slate-400">
              Sin foto
            </div>
          )}
        </div>

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex gap-1.5">
            <input
              type="url"
              value={asset.url.startsWith('data:') ? '' : asset.url}
              placeholder={
                asset.url.startsWith('data:')
                  ? 'Imagen optimizada local lista (pega URL para reemplazar)'
                  : 'Pega URL de imagen o sube archivo...'
              }
              onChange={(e) => onChange({ ...asset, url: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={optimizing}
              onClick={() => inputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {optimizing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>Subir</span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleFile(file)
                e.target.value = ''
              }}
            />
          </div>

          <input
            type="text"
            value={asset.alt}
            placeholder="Texto alternativo SEO (ej. Tacos de carne asada recién hechos)"
            onChange={(e) => onChange({ ...asset, alt: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}
