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
import { createId, slugify } from '../db/storage'
import type {
  ClientAccount,
  IntegrationMode,
  TemplateId,
} from '../types/site'

function PresetIcon({ iconKey }: { iconKey: PresetIconKey }) {
  switch (iconKey) {
    case 'flame':
      return <Flame className="h-4 w-4 text-orange-600 shrink-0" />
    case 'pizza':
      return <Pizza className="h-4 w-4 text-amber-600 shrink-0" />
    case 'coffee':
      return <Coffee className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0" />
    case 'fish':
      return <Fish className="h-4 w-4 text-sky-600 shrink-0" />
    case 'beef':
      return <Beef className="h-4 w-4 text-rose-600 shrink-0" />
    default:
      return <UtensilsCrossed className="h-4 w-4 text-slate-600 dark:text-slate-300 shrink-0" />
  }
}

interface QuickCreateModalProps {
  open: boolean
  ownerUserId: string
  githubOwner: string
  existingClients: ClientAccount[]
  onClose: () => void
  onCreate: (account: ClientAccount) => Promise<void>
}

export function QuickCreateModal({
  open,
  ownerUserId,
  githubOwner,
  existingClients,
  onClose,
  onCreate,
}: QuickCreateModalProps) {
  const [name, setName] = useState('')
  const [customDomain, setCustomDomain] = useState('')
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

  const previewSlug = slugify(name || 'mi-restaurante')
  const defaultRepo = `${githubOwner || 'yesimenutech'}/${previewSlug}`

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

      const cleanDom = customDomain
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/\/.*$/, '')
      const finalDomain = cleanDom || `${slug}.com`

      site.seo.metaTitle = `${name.trim()} | ${site.business.cuisine} — Ordena Online`
      site.seo.canonicalUrl = `https://${finalDomain}/`

      const newAccount: ClientAccount = {
        id: createId('cli'),
        slug,
        domain: finalDomain,
        githubRepo: `${githubOwner || 'yesimenutech'}/${slug}`,
        publishedUrl: '',
        lastPublishedAt: '',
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
      setCustomDomain('')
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Crear Nueva Web en Segundos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auto-rellena textos, SEO y prepara su repositorio GitHub + dominio GoDaddy.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nombre del Restaurante *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Taquería El Fogón"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Dominio GoDaddy (opcional)
              </label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="ej. taqueriaelfogon.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
              <span className="mt-1 block text-[10px] text-slate-400 font-mono">
                Repo sugerido: {defaultRepo}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Teléfono (opcional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Dirección (opcional)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Av. Reforma #120"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {existingClients.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Copy className="h-3.5 w-3.5 text-slate-500" />
                Opcional: Clonar diseño de otra web ya hecha
              </label>
              <select
                value={cloneFromId}
                onChange={(e) => {
                  const id = e.target.value
                  setCloneFromId(id)
                  const found = existingClients.find((c) => c.id === id)
                  if (found) setTemplateId(found.site.templateId)
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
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
              <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                1. Giro del Restaurante (Auto-relleno)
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
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 font-semibold text-orange-950 dark:text-orange-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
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
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              2. Plantilla Inicial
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
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                        <span>{tpl.name}</span>
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                          {tpl.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {tpl.bestFor}
                      </p>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-orange-600" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Link2 className="h-3.5 w-3.5 text-orange-600" />
              3. Pedidos Online
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'direct_url' as const, label: 'Enlace Directo' },
                { id: 'menutech_widget' as const, label: 'Widget CUID/RUID' },
                { id: 'none' as const, label: 'Sin botón' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOrderMode(m.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    orderMode === m.id
                      ? 'border-orange-500 bg-white dark:bg-slate-950 text-orange-700 dark:text-orange-400 shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            )}

            {orderMode === 'menutech_widget' && (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cuid}
                  onChange={(e) => setCuid(e.target.value)}
                  placeholder="CUID"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={ruid}
                  onChange={(e) => setRuid(e.target.value)}
                  placeholder="RUID (opcional)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-500 disabled:opacity-50"
            >
              {submitting ? 'Creando...' : 'Crear y Abrir Editor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
