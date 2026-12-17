import {
  Beef,
  Check,
  Coffee,
  Copy,
  Fish,
  Flame,
  Link2,
  Pizza,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useState } from 'react'
import {
  CUISINE_PRESETS,
  TEMPLATE_DEFINITIONS,
  createDefaultSiteConfig,
  type PresetIconKey,
} from '../data/presets'

function PresetIcon({ iconKey }: { iconKey: PresetIconKey }) {
  switch (iconKey) {
    case 'flame':
      return <Flame className="h-4 w-4 text-orange-600 shrink-0" />
    case 'pizza':
      return <Pizza className="h-4 w-4 text-amber-600 shrink-0" />
    case 'coffee':
      return <Coffee className="h-4 w-4 text-amber-800 shrink-0" />
    case 'fish':
      return <Fish className="h-4 w-4 text-sky-600 shrink-0" />
    case 'beef':
      return <Beef className="h-4 w-4 text-rose-700 shrink-0" />
    default:
      return <UtensilsCrossed className="h-4 w-4 text-slate-700 shrink-0" />
  }
}
import { createId, slugify } from '../db/storage'
import type {
  ClientAccount,
  IntegrationMode,
  TemplateId,
} from '../types/site'

interface QuickCreateModalProps {
  open: boolean
  ownerUserId: string
  existingClients: ClientAccount[]
  onClose: () => void
  onCreate: (account: ClientAccount) => Promise<void>
}

export function QuickCreateModal({
  open,
  ownerUserId,
  existingClients,
  onClose,
  onCreate,
}: QuickCreateModalProps) {
  const [name, setName] = useState('')
  const [presetId, setPresetId] = useState('mexicana')
  const [templateId, setTemplateId] = useState<TemplateId>('classic-editorial')
  const [cloneFromId, setCloneFromId] = useState('')
  const [orderMode, setOrderMode] = useState<IntegrationMode>('direct_url')
  const [directUrl, setDirectUrl] = useState('')
  const [cuid, setCuid] = useState('')
  const [ruid, setRuid] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      const now = new Date().toISOString()
      const slug = slugify(name)
      const clonedSource = existingClients.find((c) => c.id === cloneFromId)

      const site = clonedSource
        ? structuredClone(clonedSource.site)
        : createDefaultSiteConfig(presetId, templateId, name.trim())

      site.templateId = templateId
      site.business.name = name.trim()
      if (phone.trim()) site.business.phone = phone.trim()
      if (address.trim()) site.business.address = address.trim()

      site.ordering.mode = orderMode
      if (orderMode === 'direct_url' && directUrl.trim()) {
        site.ordering.directUrl = directUrl.trim()
      } else if (orderMode === 'menutech_widget') {
        site.ordering.cuid = cuid.trim()
        site.ordering.ruid = ruid.trim()
        if (ruid.trim()) {
          site.reservations.mode = 'menutech_widget'
          site.reservations.ruid = ruid.trim()
        }
      }

      site.seo.metaTitle = `${name.trim()} | ${site.business.cuisine} — Ordena Online`
      site.seo.canonicalUrl = `https://${slug}.menutech.io/`

      const newAccount: ClientAccount = {
        id: createId('cli'),
        slug,
        domain: `${slug}.menutech.io`,
        status: 'draft',
        ownerUserId,
        assignedEmail: `contacto@${slug}.com`,
        notes: clonedSource
          ? `Clonado desde ${clonedSource.site.business.name}`
          : `Creado con preset ${presetId}`,
        tags: [
          site.business.cuisine,
          orderMode === 'menutech_widget'
            ? 'CUID/RUID'
            : orderMode === 'direct_url'
              ? 'Enlace Directo'
              : 'Informativa',
        ],
        createdAt: now,
        updatedAt: now,
        site,
      }

      await onCreate(newAccount)
      setName('')
      setDirectUrl('')
      setCuid('')
      setRuid('')
      setPhone('')
      setAddress('')
      setCloneFromId('')
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Crear Nueva Cuenta Web en Segundos
              </h2>
              <p className="text-xs text-slate-500">
                Auto-rellena textos, SEO y diseño desde un giro o clona un cliente existente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nombre del Restaurante o Negocio *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Taquería El Fogón"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Teléfono (opcional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Dirección (opcional)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Av. Reforma #120"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {existingClients.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Copy className="h-3.5 w-3.5 text-slate-500" />
                Opcional: Clonar diseño y textos de una cuenta existente
              </label>
              <select
                value={cloneFromId}
                onChange={(e) => {
                  const id = e.target.value
                  setCloneFromId(id)
                  const found = existingClients.find((c) => c.id === id)
                  if (found) setTemplateId(found.site.templateId)
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
              >
                <option value="">-- Usar auto-relleno inteligente por giro --</option>
                {existingClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    Clonar: {c.site.business.name} ({c.domain})
                  </option>
                ))}
              </select>
            </div>
          )}

          {!cloneFromId && (
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                1. Elige Giro / Auto-relleno Instantáneo
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CUISINE_PRESETS.map((p) => {
                  const active = presetId === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPresetId(p.id)
                        setTemplateId(p.recommendedTemplate)
                      }}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                        active
                          ? 'border-orange-500 bg-orange-50 font-semibold text-orange-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <PresetIcon iconKey={p.iconKey} />
                      <span className="leading-tight">{p.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              2. Elige Plantilla Base
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {TEMPLATE_DEFINITIONS.map((tpl) => {
                const active = templateId === tpl.id
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        <span>{tpl.name}</span>
                        <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {tpl.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">{tpl.bestFor}</p>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-orange-600" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Link2 className="h-3.5 w-3.5 text-orange-600" />
              3. ¿Cómo ordenan online en esta cuenta?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'direct_url' as const, label: 'Enlace Directo (URL)' },
                { id: 'menutech_widget' as const, label: 'Widget CUID / RUID' },
                { id: 'none' as const, label: 'Sin botón de orden' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOrderMode(m.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    orderMode === m.id
                      ? 'border-orange-500 bg-white text-orange-700 shadow-xs'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {orderMode === 'direct_url' && (
              <input
                type="url"
                value={directUrl}
                onChange={(e) => setDirectUrl(e.target.value)}
                placeholder="https://order.toasttab.com/... o https://wa.me/..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-orange-500 focus:outline-none"
              />
            )}

            {orderMode === 'menutech_widget' && (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cuid}
                  onChange={(e) => setCuid(e.target.value)}
                  placeholder="CUID (ej. 9af9df64-956d-...)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={ruid}
                  onChange={(e) => setRuid(e.target.value)}
                  placeholder="RUID (opcional / reservas)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-orange-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="sticky bottom-0 z-10 -mx-6 -mb-5 flex justify-end gap-2 border-t border-slate-200 bg-white px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50"
            >
              {submitting ? 'Creando...' : 'Crear y Abrir Editor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
