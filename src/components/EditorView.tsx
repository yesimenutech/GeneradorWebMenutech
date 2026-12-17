import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  Globe,
  ImagePlus,
  Layers,
  Link2,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Sparkles,
  Store,
  Tablet,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  COLOR_PALETTES,
  FONT_PAIRS,
  TEMPLATE_DEFINITIONS,
} from '../data/presets'
import { createId } from '../db/storage'
import {
  buildGeneratedSite,
  downloadOptimizedZip,
  downloadStandaloneHtml,
} from '../generator/buildSite'
import type {
  AppSettings,
  ClientAccount,
  IntegrationMode,
  SiteConfig,
  SocialPlatform,
  TemplateId,
} from '../types/site'
import { runSiteAudit } from '../utils/auditSite'
import { optimizeAndPrepareImage } from '../utils/imageOptimizer'
import { parseRawBusinessText } from '../utils/smartPaste'
import { MediaField } from './MediaField'
import { SectionSorter } from './SectionSorter'

type EditorTab = 'design' | 'sections' | 'business' | 'content' | 'seo'
type ViewportMode = 'desktop' | 'tablet' | 'mobile'
type ContentSectionTab =
  | 'hero'
  | 'about'
  | 'menu'
  | 'promo'
  | 'gallery'
  | 'catering'
  | 'delivery'
  | 'testimonials'
  | 'info'

interface EditorViewProps {
  client: ClientAccount
  allClients: ClientAccount[]
  settings: AppSettings
  onBack: () => void
  onSelectClient: (clientId: string) => void
  onSaveClient: (updated: ClientAccount) => Promise<void>
}

export function EditorView({
  client,
  allClients,
  settings,
  onBack,
  onSelectClient,
  onSaveClient,
}: EditorViewProps) {
  const [draft, setDraft] = useState<ClientAccount>(() => structuredClone(client))
  const [history, setHistory] = useState<SiteConfig[]>([])
  const [future, setFuture] = useState<SiteConfig[]>([])
  const [activeTab, setActiveTab] = useState<EditorTab>('design')
  const [contentTab, setContentTab] = useState<ContentSectionTab>('hero')
  const [viewport, setViewport] = useState<ViewportMode>('desktop')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [smartText, setSmartText] = useState('')
  const [showSmartPaste, setShowSmartPaste] = useState(false)
  const galleryBatchRef = useRef<HTMLInputElement>(null)

  const persistSave = useCallback(
    async (target: ClientAccount, silent = false) => {
      setSaving(true)
      try {
        const next: ClientAccount = {
          ...target,
          updatedAt: new Date().toISOString(),
        }
        await onSaveClient(next)
        setDirty(false)
        if (!silent) toast.success('Cambios guardados')
      } finally {
        setSaving(false)
      }
    },
    [onSaveClient],
  )

  // Autoguardado suave cada 1.2s tras editar
  useEffect(() => {
    if (!dirty) return
    const timer = window.setTimeout(() => {
      void persistSave(draft, true)
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [draft, dirty, persistSave])

  function updateSite(updater: (prev: SiteConfig) => SiteConfig) {
    setDraft((prev) => {
      setHistory((h) => [...h.slice(-24), prev.site])
      setFuture([])
      return {
        ...prev,
        site: updater(prev.site),
      }
    })
    setDirty(true)
  }

  function handleUndo() {
    if (history.length === 0) return
    const last = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setFuture((f) => [draft.site, ...f])
    setDraft((prev) => ({ ...prev, site: last }))
    setDirty(true)
  }

  function handleRedo() {
    if (future.length === 0) return
    const [nextSite, ...rest] = future
    setFuture(rest)
    setHistory((h) => [...h, draft.site])
    setDraft((prev) => ({ ...prev, site: nextSite }))
    setDirty(true)
  }

  const generated = useMemo(() => buildGeneratedSite(draft.site), [draft.site])
  const audit = useMemo(() => runSiteAudit(draft.site), [draft.site])
  const sizeKb = Math.max(1, Math.round(generated.minifiedBytes / 1024))

  function handleApplySmartPaste() {
    if (!smartText.trim()) return
    const extracted = parseRawBusinessText(smartText)
    let count = 0
    updateSite((prev) => {
      const biz = { ...prev.business }
      const ord = { ...prev.ordering }
      const socials = [...prev.socials]

      if (extracted.phone) {
        biz.phone = extracted.phone
        count++
      }
      if (extracted.whatsapp) {
        biz.whatsapp = extracted.whatsapp
      }
      if (extracted.email) {
        biz.email = extracted.email
        count++
      }
      if (extracted.address) {
        biz.address = extracted.address
        count++
      }
      if (extracted.openingHours) {
        biz.openingHours = extracted.openingHours
        count++
      }
      if (extracted.mapsUrl) {
        biz.mapsUrl = extracted.mapsUrl
        count++
      }
      if (extracted.directOrderUrl) {
        ord.mode = 'direct_url'
        ord.directUrl = extracted.directOrderUrl
        count++
      }

      const addSocial = (platform: SocialPlatform, url?: string) => {
        if (!url) return
        count++
        const idx = socials.findIndex((s) => s.platform === platform)
        if (idx >= 0) socials[idx] = { ...socials[idx], url }
        else socials.push({ id: createId('soc'), platform, url })
      }
      addSocial('instagram', extracted.instagram)
      addSocial('facebook', extracted.facebook)
      addSocial('tiktok', extracted.tiktok)

      return { ...prev, business: biz, ordering: ord, socials }
    })

    if (count > 0) {
      toast.success(`Se extrajeron y rellenaron ${count} dato(s) automáticamente`)
      setSmartText('')
      setShowSmartPaste(false)
    } else {
      toast.info('No detectamos teléfonos, enlaces o horarios reconocibles en ese texto')
    }
  }

  async function handleBatchGalleryUpload(files: FileList) {
    const list = Array.from(files)
    if (list.length === 0) return
    const toastId = toast.loading(`Optimizando ${list.length} imagen(es) a WebP...`)
    try {
      const results = await Promise.all(
        list.map((f) =>
          optimizeAndPrepareImage(
            f,
            `${draft.site.business.name} - platillo`,
            {
              maxWidthOrHeight: 1200,
              cloudinaryCloudName: settings.cloudinaryCloudName,
              cloudinaryUploadPreset: settings.cloudinaryUploadPreset,
            },
          ),
        ),
      )
      updateSite((prev) => ({
        ...prev,
        gallery: {
          ...prev.gallery,
          images: [...prev.gallery.images, ...results.map((r) => r.asset)],
        },
      }))
      toast.success(`${results.length} imagen(es) optimizada(s) y agregada(s)`, {
        id: toastId,
      })
    } catch {
      toast.error('Error al procesar algunas imágenes', { id: toastId })
    }
  }

  function handleOpenPreviewTab() {
    const blob = new Blob([generated.html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  async function handleCopyHtml() {
    await navigator.clipboard.writeText(generated.html)
    toast.success(`HTML minificado copiado (${sizeKb} KB)`)
  }

  const s = draft.site

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col bg-slate-100">
      {/* Barra Superior Fija (Sin elementos flotantes encima de la vista previa) */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 shadow-2xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cuentas</span>
          </button>

          <select
            value={draft.id}
            onChange={(e) => onSelectClient(e.target.value)}
            aria-label="Cambiar cuenta cliente"
            className="max-w-[200px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-900"
          >
            {allClients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.site.business.name}
              </option>
            ))}
          </select>

          <div className="hidden md:flex items-center gap-1">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
              title="Deshacer"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
              title="Rehacer"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selector Viewport */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {[
            { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
            { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
            { id: 'mobile' as const, icon: Smartphone, label: 'Móvil' },
          ].map((v) => {
            const Icon = v.icon
            const active = viewport === v.id
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewport(v.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{v.label}</span>
              </button>
            )
          })}
        </div>

        {/* Acciones Guardar & Exportar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('seo')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
              audit.score >= 90
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
            title="Ver auditoría de optimización y SEO"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>SEO {audit.score}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenPreviewTab}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Abrir sitio en pestaña nueva"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Abrir</span>
          </button>

          <button
            type="button"
            onClick={() => void persistSave(draft, false)}
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5 text-slate-500" />
            <span>{saving ? 'Guardando...' : dirty ? 'Guardar*' : 'Guardado'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyHtml()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Copiar código HTML minificado"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={async () => {
              await downloadStandaloneHtml(s, draft.slug)
              toast.success(`Descargado ${draft.slug}.html (${sizeKb} KB)`)
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>HTML</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const imgs = await downloadOptimizedZip(s, draft.slug)
              toast.success(`ZIP exportado (HTML + sitemap + robots + ${imgs} assets WebP)`)
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
          >
            <FileArchive className="h-3.5 w-3.5" />
            <span>ZIP</span>
          </button>
        </div>
      </header>

      {/* Split Workspace */}
      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row">
        {/* Sidebar Izquierdo */}
        <aside className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-slate-50 lg:w-[430px] xl:w-[460px]">
          {/* Tabs del Sidebar */}
          <nav className="grid grid-cols-5 border-b border-slate-200 bg-white p-1.5 gap-1">
            {[
              { id: 'design' as const, icon: Palette, label: 'Diseño' },
              { id: 'sections' as const, icon: Layers, label: 'Secciones' },
              { id: 'business' as const, icon: Store, label: 'Negocio' },
              { id: 'content' as const, icon: Code2, label: 'Contenido' },
              { id: 'seo' as const, icon: Globe, label: 'SEO' },
            ].map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-bold transition ${
                    active
                      ? 'bg-orange-50 text-orange-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Contenido del Tab Activo */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeTab === 'design' && (
              <>
                {/* Selector de Plantilla */}
                <section className="space-y-2.5">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Plantilla Web (Cambio Instantáneo)
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    {TEMPLATE_DEFINITIONS.map((tpl) => {
                      const active = s.templateId === tpl.id
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              templateId: tpl.id as TemplateId,
                            }))
                          }
                          className={`relative rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-orange-500 bg-white ring-2 ring-orange-100'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div
                            className="mb-2 h-10 w-full rounded-lg border border-black/10 p-1.5 flex items-center justify-between"
                            style={{ background: tpl.previewBg }}
                          >
                            <span
                              className="h-2.5 w-10 rounded-full"
                              style={{ background: tpl.previewAccent }}
                            />
                            {active && (
                              <Check className="h-3.5 w-3.5 text-orange-600" />
                            )}
                          </div>
                          <div className="text-xs font-bold text-slate-900">
                            {tpl.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                            {tpl.tagline}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </section>

                {/* Idioma */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    Idioma del Sitio Generado
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'es' as const, label: 'Solo Español' },
                      { id: 'en' as const, label: 'Solo Inglés' },
                      { id: 'bilingual' as const, label: 'Bilingüe ES|EN' },
                    ].map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({ ...prev, siteLanguage: lang.id }))
                        }
                        className={`rounded-lg border py-2 text-xs font-semibold ${
                          s.siteLanguage === lang.id
                            ? 'border-orange-500 bg-orange-50 text-orange-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Paletas de Color */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <h2 className="text-xs font-bold text-slate-800">
                    Paleta de Colores (1 Clic o Personalizada)
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {COLOR_PALETTES.map((pal) => {
                      const active = s.theme.paletteId === pal.id
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                paletteId: pal.id,
                                primaryColor: pal.primaryColor,
                                secondaryColor: pal.secondaryColor,
                                backgroundColor: pal.backgroundColor,
                                surfaceColor: pal.surfaceColor,
                                textColor: pal.textColor,
                              },
                            }))
                          }
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs ${
                            active
                              ? 'border-orange-500 bg-orange-50 font-semibold'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex -space-x-1 shrink-0">
                            <span
                              className="h-4 w-4 rounded-full border border-white"
                              style={{ background: pal.primaryColor }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-white"
                              style={{ background: pal.secondaryColor }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-slate-300"
                              style={{ background: pal.backgroundColor }}
                            />
                          </div>
                          <span className="truncate">{pal.name}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    {[
                      { key: 'primaryColor' as const, label: 'Primario' },
                      { key: 'secondaryColor' as const, label: 'Secundario' },
                      { key: 'backgroundColor' as const, label: 'Fondo' },
                      { key: 'surfaceColor' as const, label: 'Tarjetas' },
                      { key: 'textColor' as const, label: 'Texto' },
                    ].map((c) => (
                      <label
                        key={c.key}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 p-1.5 text-[11px] font-medium text-slate-700"
                      >
                        <input
                          type="color"
                          value={s.theme[c.key]}
                          onChange={(e) =>
                            updateSite((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                paletteId: 'custom',
                                [c.key]: e.target.value,
                              },
                            }))
                          }
                          className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span>{c.label}</span>
                      </label>
                    ))}
                  </div>
                </section>

                {/* Tipografía y Bordes */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                      Tipografía (Google Fonts Optimizadas)
                    </label>
                    <select
                      value={s.theme.fontPairId}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, fontPairId: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
                    >
                      {FONT_PAIRS.map((fp) => (
                        <option key={fp.id} value={fp.id}>
                          {fp.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                      Estilo de Botones y Tarjetas
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'sharp' as const, label: 'Recto' },
                        { id: 'rounded' as const, label: 'Suave' },
                        { id: 'pill' as const, label: 'Redondo' },
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, borderRadius: r.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-xs font-semibold ${
                            s.theme.borderRadius === r.id
                              ? 'border-orange-500 bg-orange-50 text-orange-800'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {activeTab === 'sections' && (
              <SectionSorter
                sections={s.sectionsOrder}
                onChange={(next) =>
                  updateSite((prev) => ({ ...prev, sectionsOrder: next }))
                }
              />
            )}

            {activeTab === 'business' && (
              <div className="space-y-4">
                {/* Pegado Inteligente */}
                <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-900">
                      <Wand2 className="h-4 w-4 text-orange-600" />
                      Pegado Inteligente (Ahorra Tiempo)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSmartPaste((v) => !v)}
                      className="text-xs font-bold text-orange-700 underline"
                    >
                      {showSmartPaste ? 'Ocultar' : 'Abrir'}
                    </button>
                  </div>
                  {showSmartPaste && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-orange-800">
                        Pega aquí texto de Google Maps, WhatsApp o Instagram (teléfono, dirección, horarios y links) y lo acomodaremos en sus campos automáticamente.
                      </p>
                      <textarea
                        rows={4}
                        value={smartText}
                        onChange={(e) => setSmartText(e.target.value)}
                        placeholder="Ej. 841 Main St, El Centro, CA&#10;(760) 555-0142&#10;Lun - Dom: 10:00 AM - 10:00 PM&#10;https://instagram.com/mirestaurante"
                        className="w-full rounded-lg border border-orange-200 bg-white p-2 text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplySmartPaste}
                        className="w-full rounded-lg bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-700"
                      >
                        Extraer y Rellenar Datos
                      </button>
                    </div>
                  )}
                </div>

                {/* Fuente Única de Verdad */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <h2 className="text-xs font-bold text-slate-900">
                    Datos Únicos del Negocio (Sincronizados en toda la Web)
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Nombre del Restaurante
                      </label>
                      <input
                        type="text"
                        value={s.business.name}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, name: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Eslogan Corto
                      </label>
                      <input
                        type="text"
                        value={s.business.tagline}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, tagline: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Tipo de Cocina
                      </label>
                      <input
                        type="text"
                        value={s.business.cuisine}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, cuisine: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Teléfono
                      </label>
                      <input
                        type="text"
                        value={s.business.phone}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, phone: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        WhatsApp (código país + número)
                      </label>
                      <input
                        type="text"
                        value={s.business.whatsapp}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, whatsapp: e.target.value },
                          }))
                        }
                        placeholder="17605550142"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Email
                      </label>
                      <input
                        type="email"
                        value={s.business.email}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, email: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Dirección (Calle y Número)
                      </label>
                      <input
                        type="text"
                        value={s.business.address}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, address: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Ciudad / Estado / CP
                      </label>
                      <input
                        type="text"
                        value={s.business.cityStateZip}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, cityStateZip: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        URL Google Maps
                      </label>
                      <input
                        type="url"
                        value={s.business.mapsUrl}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, mapsUrl: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Horarios (una línea por grupo de días)
                      </label>
                      <textarea
                        rows={3}
                        value={s.business.openingHours}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, openingHours: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <MediaField
                    label="Logo del Restaurante"
                    asset={s.business.logo}
                    settings={settings}
                    maxWidthOrHeight={512}
                    onChange={(logo) =>
                      updateSite((prev) => ({
                        ...prev,
                        business: { ...prev.business, logo },
                      }))
                    }
                  />
                </section>

                {/* Pedidos Online Flexible (Directo o CUID/RUID) */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Link2 className="h-4 w-4 text-orange-600" />
                    <h2 className="text-xs font-bold text-slate-900">
                      Pedidos Online (Enlace Directo o CUID/RUID)
                    </h2>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'direct_url' as const, label: 'Enlace Directo' },
                      { id: 'menutech_widget' as const, label: 'Widget CUID/RUID' },
                      { id: 'none' as const, label: 'Ocultar' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: {
                              ...prev.ordering,
                              mode: mode.id as IntegrationMode,
                            },
                          }))
                        }
                        className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                          s.ordering.mode === mode.id
                            ? 'border-orange-500 bg-orange-50 text-orange-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  {s.ordering.mode === 'direct_url' && (
                    <div className="space-y-2">
                      <input
                        type="url"
                        value={s.ordering.directUrl}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: { ...prev.ordering, directUrl: e.target.value },
                          }))
                        }
                        placeholder="https://order.toasttab.com/... o link directo de Menutech"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <label className="inline-flex items-center gap-2 text-[11px] text-slate-600">
                        <input
                          type="checkbox"
                          checked={s.ordering.openInNewTab}
                          onChange={(e) =>
                            updateSite((prev) => ({
                              ...prev,
                              ordering: {
                                ...prev.ordering,
                                openInNewTab: e.target.checked,
                              },
                            }))
                          }
                          className="accent-orange-600"
                        />
                        Abrir enlace en nueva pestaña
                      </label>
                    </div>
                  )}

                  {s.ordering.mode === 'menutech_widget' && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={s.ordering.cuid}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: { ...prev.ordering, cuid: e.target.value },
                          }))
                        }
                        placeholder="CUID (obligatorio)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={s.ordering.ruid}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: { ...prev.ordering, ruid: e.target.value },
                          }))
                        }
                        placeholder="RUID (opcional)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}

                  {s.ordering.mode !== 'none' && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={s.ordering.buttonLabelEs}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: {
                              ...prev.ordering,
                              buttonLabelEs: e.target.value,
                            },
                          }))
                        }
                        placeholder="Texto botón (ES)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={s.ordering.buttonLabelEn}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: {
                              ...prev.ordering,
                              buttonLabelEn: e.target.value,
                            },
                          }))
                        }
                        placeholder="Button text (EN)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}

                  {/* Links Extra (UberEats, DoorDash, WhatsApp) */}
                  <div className="border-t border-slate-100 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Botones Extra (UberEats, DoorDash, WhatsApp...)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            ordering: {
                              ...prev.ordering,
                              extraLinks: [
                                ...prev.ordering.extraLinks,
                                { id: createId('ext'), label: 'DoorDash', url: '' },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600"
                      >
                        <Plus className="h-3 w-3" /> Añadir
                      </button>
                    </div>
                    {s.ordering.extraLinks.map((lnk, idx) => (
                      <div key={lnk.id} className="flex gap-1.5">
                        <input
                          type="text"
                          value={lnk.label}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const next = [...prev.ordering.extraLinks]
                              next[idx] = { ...next[idx], label: e.target.value }
                              return {
                                ...prev,
                                ordering: { ...prev.ordering, extraLinks: next },
                              }
                            })
                          }
                          placeholder="Etiqueta"
                          className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <input
                          type="url"
                          value={lnk.url}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const next = [...prev.ordering.extraLinks]
                              next[idx] = { ...next[idx], url: e.target.value }
                              return {
                                ...prev,
                                ordering: { ...prev.ordering, extraLinks: next },
                              }
                            })
                          }
                          placeholder="https://..."
                          className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              ordering: {
                                ...prev.ordering,
                                extraLinks: prev.ordering.extraLinks.filter(
                                  (x) => x.id !== lnk.id,
                                ),
                              },
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Reservas */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
                  <h2 className="text-xs font-bold text-slate-900">
                    Reservaciones de Mesa
                  </h2>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'direct_url' as const, label: 'Enlace Directo' },
                      { id: 'menutech_widget' as const, label: 'Widget RUID' },
                      { id: 'none' as const, label: 'Ocultar' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            reservations: {
                              ...prev.reservations,
                              mode: mode.id as IntegrationMode,
                            },
                          }))
                        }
                        className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                          s.reservations.mode === mode.id
                            ? 'border-orange-500 bg-orange-50 text-orange-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  {s.reservations.mode === 'direct_url' && (
                    <input
                      type="url"
                      value={s.reservations.directUrl}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          reservations: {
                            ...prev.reservations,
                            directUrl: e.target.value,
                          },
                        }))
                      }
                      placeholder="https://opentable.com/... o WhatsApp"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  )}
                  {s.reservations.mode === 'menutech_widget' && (
                    <input
                      type="text"
                      value={s.reservations.ruid}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          reservations: { ...prev.reservations, ruid: e.target.value },
                        }))
                      }
                      placeholder="RUID de reservaciones"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  )}
                </section>

                {/* WhatsApp Flotante & Redes */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <label className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Botón Flotante de WhatsApp</span>
                    <input
                      type="checkbox"
                      checked={s.whatsappFloating.enabled}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          whatsappFloating: {
                            ...prev.whatsappFloating,
                            enabled: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-orange-600"
                    />
                  </label>
                  {s.whatsappFloating.enabled && (
                    <input
                      type="text"
                      value={s.whatsappFloating.prefilledMessage}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          whatsappFloating: {
                            ...prev.whatsappFloating,
                            prefilledMessage: e.target.value,
                          },
                        }))
                      }
                      placeholder="Mensaje predeterminado al abrir WhatsApp"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  )}

                  <div className="border-t border-slate-100 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        Redes Sociales
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            socials: [
                              ...prev.socials,
                              { id: createId('soc'), platform: 'instagram', url: '' },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600"
                      >
                        <Plus className="h-3 w-3" /> Añadir red
                      </button>
                    </div>
                    {s.socials.map((soc, idx) => (
                      <div key={soc.id} className="flex gap-1.5">
                        <select
                          value={soc.platform}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const next = [...prev.socials]
                              next[idx] = {
                                ...next[idx],
                                platform: e.target.value as SocialPlatform,
                              }
                              return { ...prev, socials: next }
                            })
                          }
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        >
                          <option value="instagram">Instagram</option>
                          <option value="facebook">Facebook</option>
                          <option value="tiktok">TikTok</option>
                          <option value="whatsapp">WhatsApp</option>
                          <option value="youtube">YouTube</option>
                          <option value="x">X</option>
                          <option value="web">Web</option>
                        </select>
                        <input
                          type="url"
                          value={soc.url}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const next = [...prev.socials]
                              next[idx] = { ...next[idx], url: e.target.value }
                              return { ...prev, socials: next }
                            })
                          }
                          placeholder="https://..."
                          className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              socials: prev.socials.filter((x) => x.id !== soc.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'content' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'hero' as const, label: 'Portada' },
                    { id: 'about' as const, label: 'Historia' },
                    { id: 'menu' as const, label: 'Platos' },
                    { id: 'promo' as const, label: 'Promos' },
                    { id: 'gallery' as const, label: 'Galería' },
                    { id: 'catering' as const, label: 'Catering' },
                    { id: 'delivery' as const, label: 'Delivery' },
                    { id: 'testimonials' as const, label: 'Reseñas' },
                    { id: 'info' as const, label: 'Mapa/Info' },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setContentTab(pill.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        contentTab === pill.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                {contentTab === 'hero' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">Portada (Hero)</h3>
                    <input
                      type="text"
                      value={s.hero.eyebrow}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, eyebrow: e.target.value },
                        }))
                      }
                      placeholder="Etiqueta superior (ej. Cocina Mexicana Auténtica)"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={s.hero.headline}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headline: e.target.value },
                        }))
                      }
                      placeholder="Título principal (H1)"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={3}
                      value={s.hero.subheadline}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, subheadline: e.target.value },
                        }))
                      }
                      placeholder="Descripción corta..."
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <MediaField
                      label="Imagen de Fondo del Hero"
                      asset={s.hero.backgroundImage}
                      settings={settings}
                      maxWidthOrHeight={1600}
                      onChange={(backgroundImage) =>
                        updateSite((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, backgroundImage },
                        }))
                      }
                    />
                    <div>
                      <label className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                        <span>Oscurecimiento del fondo (contraste del texto)</span>
                        <span>{Math.round(s.theme.heroOverlayOpacity * 100)}%</span>
                      </label>
                      <input
                        type="range"
                        min={0.2}
                        max={0.85}
                        step={0.05}
                        value={s.theme.heroOverlayOpacity}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              heroOverlayOpacity: Number(e.target.value),
                            },
                          }))
                        }
                        className="w-full accent-orange-600"
                      />
                    </div>
                  </div>
                )}

                {contentTab === 'about' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">Nuestra Historia</h3>
                    <input
                      type="text"
                      value={s.about.subtitle}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          about: { ...prev.about, subtitle: e.target.value },
                        }))
                      }
                      placeholder="Subtítulo"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={s.about.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          about: { ...prev.about, title: e.target.value },
                        }))
                      }
                      placeholder="Título"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={4}
                      value={s.about.paragraphs}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          about: { ...prev.about, paragraphs: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    {s.about.images.map((img, idx) => (
                      <MediaField
                        key={img.id}
                        label={`Fotografía Historia #${idx + 1}`}
                        asset={img}
                        settings={settings}
                        allowRemove={s.about.images.length > 1}
                        onRemove={() =>
                          updateSite((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              images: prev.about.images.filter((x) => x.id !== img.id),
                            },
                          }))
                        }
                        onChange={(nextImg) =>
                          updateSite((prev) => {
                            const imgs = [...prev.about.images]
                            imgs[idx] = nextImg
                            return { ...prev, about: { ...prev.about, images: imgs } }
                          })
                        }
                      />
                    ))}
                  </div>
                )}

                {contentTab === 'menu' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">Platillos Estrella</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            menuHighlights: {
                              ...prev.menuHighlights,
                              items: [
                                ...prev.menuHighlights.items,
                                {
                                  id: createId('dish'),
                                  name: 'Nuevo Platillo',
                                  price: '$14.00',
                                  description: 'Descripción corta del platillo.',
                                  badge: 'Recomendado',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700"
                      >
                        <Plus className="h-3.5 w-3.5" /> Agregar Platillo
                      </button>
                    </div>
                    <input
                      type="text"
                      value={s.menuHighlights.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          menuHighlights: { ...prev.menuHighlights, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    {s.menuHighlights.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2"
                      >
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const items = [...prev.menuHighlights.items]
                                items[idx] = { ...items[idx], name: e.target.value }
                                return {
                                  ...prev,
                                  menuHighlights: { ...prev.menuHighlights, items },
                                }
                              })
                            }
                            placeholder="Nombre"
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={item.price}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const items = [...prev.menuHighlights.items]
                                items[idx] = { ...items[idx], price: e.target.value }
                                return {
                                  ...prev,
                                  menuHighlights: { ...prev.menuHighlights, items },
                                }
                              })
                            }
                            placeholder="$0.00"
                            className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSite((prev) => ({
                                ...prev,
                                menuHighlights: {
                                  ...prev.menuHighlights,
                                  items: prev.menuHighlights.items.filter(
                                    (x) => x.id !== item.id,
                                  ),
                                },
                              }))
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const items = [...prev.menuHighlights.items]
                              items[idx] = { ...items[idx], description: e.target.value }
                              return {
                                ...prev,
                                menuHighlights: { ...prev.menuHighlights, items },
                              }
                            })
                          }
                          placeholder="Descripción"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {contentTab === 'promo' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">Promociones</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            promo: {
                              ...prev.promo,
                              cards: [
                                ...prev.promo.cards,
                                {
                                  id: createId('prm'),
                                  badge: 'Especial',
                                  title: 'Nueva Promoción',
                                  subtitle: 'Válido toda la semana',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700"
                      >
                        <Plus className="h-3.5 w-3.5" /> Nueva Promo
                      </button>
                    </div>
                    <input
                      type="text"
                      value={s.promo.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          promo: { ...prev.promo, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    {s.promo.cards.map((card, idx) => (
                      <div
                        key={card.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                      >
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={card.badge}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const cards = [...prev.promo.cards]
                                cards[idx] = { ...cards[idx], badge: e.target.value }
                                return { ...prev, promo: { ...prev.promo, cards } }
                              })
                            }
                            placeholder="Etiqueta"
                            className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={card.title}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const cards = [...prev.promo.cards]
                                cards[idx] = { ...cards[idx], title: e.target.value }
                                return { ...prev, promo: { ...prev.promo, cards } }
                              })
                            }
                            placeholder="Título promo"
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSite((prev) => ({
                                ...prev,
                                promo: {
                                  ...prev.promo,
                                  cards: prev.promo.cards.filter((x) => x.id !== card.id),
                                },
                              }))
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={card.subtitle}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const cards = [...prev.promo.cards]
                              cards[idx] = { ...cards[idx], subtitle: e.target.value }
                              return { ...prev, promo: { ...prev.promo, cards } }
                            })
                          }
                          placeholder="Detalle"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {contentTab === 'gallery' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">
                        Galería ({s.gallery.images.length} fotos)
                      </h3>
                      <button
                        type="button"
                        onClick={() => galleryBatchRef.current?.click()}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                      >
                        <ImagePlus className="h-3.5 w-3.5" /> Subir Varias (Auto-WebP)
                      </button>
                      <input
                        ref={galleryBatchRef}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) void handleBatchGalleryUpload(e.target.files)
                          e.target.value = ''
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      value={s.gallery.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          gallery: { ...prev.gallery, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    <div className="space-y-2.5">
                      {s.gallery.images.map((img, idx) => (
                        <MediaField
                          key={img.id}
                          label={`Foto Galería #${idx + 1}`}
                          asset={img}
                          settings={settings}
                          allowRemove
                          onRemove={() =>
                            updateSite((prev) => ({
                              ...prev,
                              gallery: {
                                ...prev.gallery,
                                images: prev.gallery.images.filter((x) => x.id !== img.id),
                              },
                            }))
                          }
                          onChange={(nextImg) =>
                            updateSite((prev) => {
                              const imgs = [...prev.gallery.images]
                              imgs[idx] = nextImg
                              return { ...prev, gallery: { ...prev.gallery, images: imgs } }
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                {contentTab === 'catering' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">Catering</h3>
                    <input
                      type="text"
                      value={s.catering.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          catering: { ...prev.catering, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={4}
                      value={s.catering.paragraphs}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          catering: { ...prev.catering, paragraphs: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={s.catering.ctaLabel}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          catering: { ...prev.catering, ctaLabel: e.target.value },
                        }))
                      }
                      placeholder="Texto botón cotización"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <MediaField
                      label="Imagen Catering"
                      asset={s.catering.image}
                      settings={settings}
                      onChange={(image) =>
                        updateSite((prev) => ({
                          ...prev,
                          catering: { ...prev.catering, image },
                        }))
                      }
                    />
                  </div>
                )}

                {contentTab === 'delivery' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">Delivery / Pick-up</h3>
                    <input
                      type="text"
                      value={s.delivery.title}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          delivery: { ...prev.delivery, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={4}
                      value={s.delivery.paragraphs}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          delivery: { ...prev.delivery, paragraphs: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <MediaField
                      label="Imagen Delivery"
                      asset={s.delivery.image}
                      settings={settings}
                      onChange={(image) =>
                        updateSite((prev) => ({
                          ...prev,
                          delivery: { ...prev.delivery, image },
                        }))
                      }
                    />
                  </div>
                )}

                {contentTab === 'testimonials' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">Reseñas</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            testimonials: {
                              ...prev.testimonials,
                              items: [
                                ...prev.testimonials.items,
                                {
                                  id: createId('rev'),
                                  author: 'Cliente Feliz',
                                  rating: 5,
                                  quote: 'Excelente servicio y comida deliciosa.',
                                  source: 'Google Reviews',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700"
                      >
                        <Plus className="h-3.5 w-3.5" /> Añadir Reseña
                      </button>
                    </div>
                    {s.testimonials.items.map((rev, idx) => (
                      <div
                        key={rev.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                      >
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={rev.author}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const items = [...prev.testimonials.items]
                                items[idx] = { ...items[idx], author: e.target.value }
                                return {
                                  ...prev,
                                  testimonials: { ...prev.testimonials, items },
                                }
                              })
                            }
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={rev.source}
                            onChange={(e) =>
                              updateSite((prev) => {
                                const items = [...prev.testimonials.items]
                                items[idx] = { ...items[idx], source: e.target.value }
                                return {
                                  ...prev,
                                  testimonials: { ...prev.testimonials, items },
                                }
                              })
                            }
                            className="w-28 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSite((prev) => ({
                                ...prev,
                                testimonials: {
                                  ...prev.testimonials,
                                  items: prev.testimonials.items.filter(
                                    (x) => x.id !== rev.id,
                                  ),
                                },
                              }))
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={rev.quote}
                          onChange={(e) =>
                            updateSite((prev) => {
                              const items = [...prev.testimonials.items]
                              items[idx] = { ...items[idx], quote: e.target.value }
                              return {
                                ...prev,
                                testimonials: { ...prev.testimonials, items },
                              }
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {contentTab === 'info' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">
                      Sección de Ubicación y Mapa
                    </h3>
                    <input
                      type="text"
                      value={s.info.extraNote}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          info: { ...prev.info, extraNote: e.target.value },
                        }))
                      }
                      placeholder="Nota extra (ej. Estacionamiento gratuito)"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={s.info.showMapEmbed}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            info: { ...prev.info, showMapEmbed: e.target.checked },
                          }))
                        }
                        className="accent-orange-600"
                      />
                      Incrustar Google Maps (iframe lazy-loaded)
                    </label>
                    {s.info.showMapEmbed && (
                      <input
                        type="url"
                        value={s.info.mapEmbedUrl}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            info: { ...prev.info, mapEmbedUrl: e.target.value },
                          }))
                        }
                        placeholder="URL de Embed (https://www.google.com/maps/embed?pb=...)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-4">
                {/* Auditoría en tiempo real */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-slate-900">
                      Auditoría de Optimización y SEO
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        audit.score >= 90
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {audit.score} / 100
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Peso estimado del HTML generado: <strong>{sizeKb} KB</strong> ·{' '}
                    {generated.usesMenutechWidget
                      ? 'Con script de widget Menutech'
                      : 'Cero scripts de terceros (máxima velocidad)'}
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {audit.issues.map((issue) => (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => setActiveTab(issue.targetTab)}
                        className="flex w-full items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2 text-left text-[11px] hover:bg-slate-100"
                      >
                        {issue.severity === 'pass' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 mt-0.5" />
                        )}
                        <div>
                          <span className="font-bold text-slate-700">
                            [{issue.category}]
                          </span>{' '}
                          <span className="text-slate-600">{issue.message}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Campos SEO */}
                <section className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700">
                      <span>Título SEO (&lt;title&gt;)</span>
                      <span>{s.seo.metaTitle.length}/60</span>
                    </div>
                    <input
                      type="text"
                      value={s.seo.metaTitle}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaTitle: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700">
                      <span>Meta Descripción</span>
                      <span>{s.seo.metaDescription.length}/160</span>
                    </div>
                    <textarea
                      rows={3}
                      value={s.seo.metaDescription}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaDescription: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      URL Canónica / Dominio Final
                    </label>
                    <input
                      type="url"
                      value={s.seo.canonicalUrl}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, canonicalUrl: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={s.seo.enableSchemaJsonLd}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, enableSchemaJsonLd: e.target.checked },
                        }))
                      }
                      className="accent-orange-600"
                    />
                    Incluir datos estructurados Schema.org Restaurant (JSON-LD)
                  </label>
                </section>
              </div>
            )}
          </div>
        </aside>

        {/* Panel Derecho: Vista Previa en Vivo (Aislada en iframe srcDoc) */}
        <main className="flex flex-1 flex-col items-center justify-center overflow-hidden bg-slate-200/75 p-3 sm:p-5">
          <div
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl transition-all duration-300"
            style={{
              width:
                viewport === 'mobile'
                  ? '375px'
                  : viewport === 'tablet'
                    ? '768px'
                    : '100%',
              maxWidth: '100%',
            }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-3.5 py-2 text-[11px] text-slate-500">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="min-w-0 flex-1 truncate text-center font-mono text-[11px] text-slate-600">
                {draft.domain} ({viewport})
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-slate-600">
                {sizeKb} KB
              </span>
            </div>

            <iframe
              title="Vista previa en vivo"
              srcDoc={generated.html}
              className="h-full w-full flex-1 border-0 bg-white"
              sandbox="allow-scripts allow-popups allow-same-origin"
            />
          </div>
        </main>
      </div>
    </div>
  )
}
