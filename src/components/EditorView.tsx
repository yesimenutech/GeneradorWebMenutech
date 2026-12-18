import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  FileArchive,
  Languages,
  Layers,
  Link2,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Plus,
  Redo2,
  Rocket,
  Save,
  Smartphone,
  Sparkles,
  Store,
  Sun,
  Tablet,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  COLOR_PALETTES,
  FONT_PAIRS,
  HEADING_ANIMATION_OPTIONS,
  IMAGE_FRAME_OPTIONS,
  MOTIF_OPTIONS,
  TEMPLATE_DEFINITIONS,
  getTemplateLayoutDefaults,
} from '../data/presets'
import { createId, normalizeRepoFromDomain } from '../db/storage'
import {
  buildGeneratedSite,
  downloadOptimizedZip,
  downloadStandaloneHtml,
} from '../generator/buildSite'
import type {
  AppSettings,
  ButtonStyle,
  CardStyle,
  ClientAccount,
  HeadingAnimation,
  HeadingScale,
  HeroLayout,
  ImageFrameStyle,
  IntegrationMode,
  MotifStyle,
  NavbarStyle,
  SiteConfig,
  SocialPlatform,
  SpacingScale,
  TemplateId,
} from '../types/site'
import { runSiteAudit } from '../utils/auditSite'
import { prepareBilingualSite } from '../utils/autoTranslator'
import { parseRawBusinessText } from '../utils/smartPaste'
import { MediaField } from './MediaField'
import { PublishAndCodePanel } from './PublishAndCodePanel'
import { SectionContentAccordion } from './SectionContentAccordion'

export type EditorTab = 'design' | 'business' | 'sections' | 'publish'
type ViewportMode = 'desktop' | 'tablet' | 'mobile'

interface EditorViewProps {
  client: ClientAccount
  allClients: ClientAccount[]
  settings: AppSettings
  initialTab?: EditorTab
  onBack: () => void
  onSelectClient: (clientId: string) => void
  onSaveClient: (updated: ClientAccount) => Promise<void>
  onSaveSettings: (next: AppSettings) => Promise<void>
}

export function EditorView({
  client,
  allClients,
  settings,
  initialTab = 'design',
  onBack,
  onSelectClient,
  onSaveClient,
  onSaveSettings,
}: EditorViewProps) {
  const [draft, setDraft] = useState<ClientAccount>(() => structuredClone(client))
  const [history, setHistory] = useState<SiteConfig[]>([])
  const [future, setFuture] = useState<SiteConfig[]>([])
  const [activeTab, setActiveTab] = useState<EditorTab>(initialTab)
  const [viewport, setViewport] = useState<ViewportMode>('desktop')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [smartText, setSmartText] = useState('')
  const [showSmartPaste, setShowSmartPaste] = useState(false)
  const [translating, setTranslating] = useState(false)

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

  useEffect(() => {
    if (!dirty) return
    const timer = window.setTimeout(() => {
      void persistSave(draft, true)
    }, 1100)
    return () => window.clearTimeout(timer)
  }, [draft, dirty, persistSave])

  function updateDraft(updater: (prev: ClientAccount) => ClientAccount) {
    setDraft((prev) => updater(prev))
    setDirty(true)
  }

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
      if (extracted.whatsapp) biz.whatsapp = extracted.whatsapp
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
      toast.success(`Se extrajeron ${count} dato(s) automáticamente`)
      setSmartText('')
      setShowSmartPaste(false)
    } else {
      toast.info('No detectamos teléfonos, enlaces o horarios en ese texto')
    }
  }

  function handleOpenPreviewTab() {
    const blob = new Blob([generated.html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (!win) {
      const a = document.createElement('a')
      a.href = url
      a.target = '_blank'
      a.click()
    }
  }

  async function handleAutoTranslate() {
    setTranslating(true)
    const toastId = toast.loading('Detectando idioma y traduciendo ES ↔ EN...')
    try {
      const translatedSite = await prepareBilingualSite(draft.site)
      translatedSite.siteLanguage = 'bilingual'
      updateDraft((prev) => ({ ...prev, site: translatedSite }))
      toast.success('Traducción ES ↔ EN lista. Prueba el botón ES | EN en la vista previa.', {
        id: toastId,
      })
    } catch {
      toast.error('No se pudo completar la traducción automática', { id: toastId })
    } finally {
      setTranslating(false)
    }
  }

  const s = draft.site

  return (
    <div className="flex min-h-[calc(100vh-56px)] lg:h-[calc(100vh-56px)] flex-col bg-slate-100 dark:bg-[#090c12]">
      {/* Barra Superior */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cuentas</span>
          </button>

          <select
            value={draft.id}
            onChange={(e) => onSelectClient(e.target.value)}
            aria-label="Cambiar cuenta cliente"
            className="max-w-[190px] truncate rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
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
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Deshacer"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Rehacer"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewport */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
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
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{v.label}</span>
              </button>
            )
          })}
        </div>

        {/* Acciones */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('publish')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
              audit.score >= 90
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
            }`}
            title="Ver auditoría SEO"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>SEO {audit.score}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenPreviewTab}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            title="Abrir vista previa en pestaña nueva"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Abrir</span>
          </button>

          <button
            type="button"
            onClick={() => void persistSave(draft, false)}
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5 text-slate-500" />
            <span>{saving ? 'Guardando...' : dirty ? 'Guardar*' : 'Guardado'}</span>
          </button>

          <button
            type="button"
            disabled={translating}
            onClick={() => void handleAutoTranslate()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
            title="Traducir automáticamente todos los textos entre Inglés y Español"
          >
            {translating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-600" />
            ) : (
              <Languages className="h-3.5 w-3.5 text-orange-600" />
            )}
            <span className="hidden xl:inline">Traducir ES↔EN</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const toastId = toast.loading('Traduciendo y generando HTML...')
              try {
                const prepared = await downloadStandaloneHtml(s, draft.slug)
                updateDraft((prev) => ({ ...prev, site: prepared }))
                toast.success(`Descargado ${draft.slug}.html (${sizeKb} KB)`, { id: toastId })
              } catch {
                toast.error('Error al descargar HTML', { id: toastId })
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-slate-700"
            title="Descargar HTML único"
          >
            <Download className="h-3.5 w-3.5" />
            <span>HTML</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const toastId = toast.loading('Traduciendo y empaquetando ZIP...')
              try {
                const res = await downloadOptimizedZip(s, draft.slug, draft.domain)
                updateDraft((prev) => ({ ...prev, site: res.preparedSite }))
                toast.success(`ZIP listo para GitHub Pages (${res.assetsCount} assets WebP)`, {
                  id: toastId,
                })
              } catch {
                toast.error('Error al generar ZIP', { id: toastId })
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
            title="Descargar ZIP separado para GitHub Pages"
          >
            <FileArchive className="h-3.5 w-3.5 text-orange-600" />
            <span>ZIP</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('publish')}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Publicar</span>
          </button>
        </div>
      </header>

      {/* Workspace Split */}
      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Sidebar Simplificado de 4 Tabs */}
        <aside className="flex w-full shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] max-h-[55vh] lg:max-h-none lg:h-full lg:w-[430px] xl:w-[465px]">
          <nav className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-1.5 gap-1">
            {[
              { id: 'design' as const, icon: Palette, label: 'Diseño' },
              { id: 'business' as const, icon: Store, label: 'Negocio' },
              { id: 'sections' as const, icon: Layers, label: 'Contenido' },
              { id: 'publish' as const, icon: Rocket, label: 'Publicar' },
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
                      ? 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeTab === 'design' && (
              <>
                {/* Plantillas */}
                <section className="space-y-2">
                  <h2 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    1. Plantilla Base (5 Estilos)
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {TEMPLATE_DEFINITIONS.map((tpl) => {
                      const active = s.templateId === tpl.id
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            const layoutDefaults = getTemplateLayoutDefaults(tpl.id)
                            updateSite((prev) => ({
                              ...prev,
                              templateId: tpl.id as TemplateId,
                              theme: {
                                ...prev.theme,
                                ...layoutDefaults,
                              },
                            }))
                          }}
                          className={`relative rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-orange-500 bg-white dark:bg-slate-900 ring-2 ring-orange-500/20'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div
                            className="mb-1.5 h-8 w-full rounded-lg border border-black/10 p-1.5 flex items-center justify-between"
                            style={{ background: tpl.previewBg }}
                          >
                            <span
                              className="h-2 w-8 rounded-full"
                              style={{ background: tpl.previewAccent }}
                            />
                            {active && <Check className="h-3.5 w-3.5 text-orange-600" />}
                          </div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {tpl.name}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {tpl.tagline}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </section>

                {/* Modo del Sitio + Idioma */}
                <section className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
                    <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Modo de la Web
                    </span>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, siteColorMode: 'light' },
                          }))
                        }
                        className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold ${
                          s.theme.siteColorMode === 'light'
                            ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" /> Claro
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, siteColorMode: 'dark' },
                          }))
                        }
                        className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold ${
                          s.theme.siteColorMode === 'dark'
                            ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" /> Noche
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
                    <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Idioma del Sitio
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'es' as const, label: 'ES' },
                        { id: 'en' as const, label: 'EN' },
                        { id: 'bilingual' as const, label: 'ES|EN' },
                      ].map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({ ...prev, siteLanguage: lang.id }))
                          }
                          className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                            s.siteLanguage === lang.id
                              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Personalización Avanzada de Layout */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                    Personalización de Estructura y Estilo
                  </h2>

                  {(
                    [
                      {
                        label: 'Estilo de Portada (Hero)',
                        key: 'heroLayout',
                        options: [
                          { id: 'centered', label: 'Centrado' },
                          { id: 'split', label: 'Dividido' },
                          { id: 'compact', label: 'Compacto' },
                        ],
                      },
                      {
                        label: 'Barra de Navegación',
                        key: 'navbarStyle',
                        options: [
                          { id: 'glass', label: 'Cristal' },
                          { id: 'solid', label: 'Sólida' },
                          { id: 'transparent', label: 'Translúcida' },
                        ],
                      },
                      {
                        label: 'Espaciado entre Secciones',
                        key: 'spacingScale',
                        options: [
                          { id: 'compact', label: 'Compacto' },
                          { id: 'normal', label: 'Normal' },
                          { id: 'airy', label: 'Amplio' },
                        ],
                      },
                      {
                        label: 'Estilo de Tarjetas',
                        key: 'cardStyle',
                        options: [
                          { id: 'bordered', label: 'Borde' },
                          { id: 'shadow', label: 'Sombra' },
                          { id: 'elevated', label: 'Elevado' },
                        ],
                      },
                      {
                        label: 'Botones CTA',
                        key: 'buttonStyle',
                        options: [
                          { id: 'solid', label: 'Sólido' },
                          { id: 'outline', label: 'Contorno' },
                          { id: 'gradient', label: 'Degradado' },
                        ],
                      },
                      {
                        label: 'Tamaño de Títulos',
                        key: 'headingScale',
                        options: [
                          { id: 'normal', label: 'Normal' },
                          { id: 'large', label: 'Grande' },
                          { id: 'impact', label: 'Impacto' },
                        ],
                      },
                    ] as const
                  ).map((group) => (
                    <div key={group.key}>
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {group.label}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {group.options.map((opt) => {
                          const active = s.theme[group.key] === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                updateSite((prev) => ({
                                  ...prev,
                                  theme: {
                                    ...prev.theme,
                                    [group.key]: opt.id as
                                      | HeroLayout
                                      | NavbarStyle
                                      | SpacingScale
                                      | CardStyle
                                      | ButtonStyle
                                      | HeadingScale,
                                  },
                                }))
                              }
                              className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                                active
                                  ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </section>

                {/* Motivo Cultural & Marcos de Fotos */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Decoración Cultural y Separadores SVG
                    </label>
                    <select
                      value={s.theme.motifStyle}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            motifStyle: e.target.value as MotifStyle,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
                    >
                      {MOTIF_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} — {m.desc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Encuadre y Marco de Fotografías
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {IMAGE_FRAME_OPTIONS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            updateSite((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                imageFrameStyle: f.id as ImageFrameStyle,
                              },
                            }))
                          }
                          className={`rounded-lg border py-1.5 px-2 text-[11px] font-semibold ${
                            s.theme.imageFrameStyle === f.id
                              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Colores */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                    Sistema de Colores de Marca (5 Tonos)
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
                                accentWine: pal.accentWine,
                                accentOlive: pal.accentOlive,
                                siteColorMode:
                                  pal.id === 'noir-dorado' ? 'dark' : 'light',
                              },
                            }))
                          }
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs ${
                            active
                              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 font-semibold text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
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
                              className="h-4 w-4 rounded-full border border-white"
                              style={{ background: pal.accentWine }}
                            />
                          </div>
                          <span className="truncate">{pal.name}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {[
                      { key: 'primaryColor' as const, label: 'Primario' },
                      { key: 'secondaryColor' as const, label: 'Secundario' },
                      { key: 'backgroundColor' as const, label: 'Fondo' },
                      { key: 'accentWine' as const, label: 'Apoyo 1 (Vino)' },
                      { key: 'accentOlive' as const, label: 'Apoyo 2 (Olivo)' },
                      { key: 'textColor' as const, label: 'Texto' },
                    ].map((c) => (
                      <label
                        key={c.key}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300"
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
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Tipografía Editorial ({FONT_PAIRS.length} Combinaciones Google Fonts)
                    </label>
                    <select
                      value={s.theme.fontPairId}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, fontPairId: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
                    >
                      {FONT_PAIRS.map((fp) => (
                        <option key={fp.id} value={fp.id}>
                          {fp.name} ({fp.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Animación de Tipografía en Portada
                    </label>
                    <select
                      value={s.theme.headingAnimation}
                      onChange={(e) =>
                        updateSite((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            headingAnimation: e.target.value as HeadingAnimation,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
                    >
                      {HEADING_ANIMATION_OPTIONS.map((ha) => (
                        <option key={ha.id} value={ha.id}>
                          {ha.label} — {ha.desc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Redondez de Esquinas
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'sharp' as const, label: 'Recto (6px)' },
                        { id: 'rounded' as const, label: 'Suave (14px)' },
                        { id: 'pill' as const, label: 'Píldora (24px)' },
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
                          className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                            s.theme.borderRadius === r.id
                              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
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

            {activeTab === 'business' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-orange-200 dark:border-orange-900/50 bg-orange-50/70 dark:bg-orange-950/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-900 dark:text-orange-300">
                      <Wand2 className="h-4 w-4 text-orange-600" />
                      Pegado Inteligente (Ahorra Tiempo)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSmartPaste((v) => !v)}
                      className="text-xs font-bold text-orange-700 dark:text-orange-400 underline"
                    >
                      {showSmartPaste ? 'Ocultar' : 'Abrir'}
                    </button>
                  </div>
                  {showSmartPaste && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-orange-800 dark:text-orange-300/90">
                        Pega texto de Google Maps, WhatsApp o Instagram y rellenaremos teléfono, dirección, horarios y redes automáticamente.
                      </p>
                      <textarea
                        rows={4}
                        value={smartText}
                        onChange={(e) => setSmartText(e.target.value)}
                        placeholder="Ej. 841 Main St, El Centro, CA&#10;(760) 555-0142&#10;Lun - Dom: 10:00 AM - 10:00 PM&#10;https://instagram.com/mirestaurante"
                        className="w-full rounded-lg border border-orange-200 dark:border-orange-800 bg-white dark:bg-slate-950 p-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplySmartPaste}
                        className="w-full rounded-lg bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-500"
                      >
                        Extraer y Rellenar Datos
                      </button>
                    </div>
                  )}
                </div>

                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                    Datos Únicos del Negocio
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        ID Cliente
                      </label>
                      <input
                        type="text"
                        value={draft.externalClientId}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            externalClientId: e.target.value,
                          }))
                        }
                        placeholder="Ej. 47631"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Dominio (Auto-nombra Repo GitHub)
                      </label>
                      <input
                        type="text"
                        value={draft.domain}
                        onChange={(e) => {
                          const dom = e.target.value
                          updateDraft((prev) => ({
                            ...prev,
                            domain: dom,
                            githubRepo: normalizeRepoFromDomain(
                              dom,
                              prev.slug,
                              settings.githubOwner,
                            ),
                          }))
                        }}
                        placeholder="ej. mirestaurante.online"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Eslogan Corto
                      </label>
                      <input
                        type="text"
                        value={s.business.tagline}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: {
                              ...prev.business,
                              tagline: e.target.value,
                              taglineEn: undefined,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Dirección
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Horarios (una línea por grupo de días)
                      </label>
                      <textarea
                        rows={2}
                        value={s.business.openingHours}
                        onChange={(e) =>
                          updateSite((prev) => ({
                            ...prev,
                            business: { ...prev.business, openingHours: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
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
                  {draft.driveLinks?.logoFolderUrl && (
                    <a
                      href={draft.driveLinks.logoFolderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-600 hover:underline"
                    >
                      Abrir Carpeta Logo en Google Drive <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </section>

                {/* Pedidos Online Flexible */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Link2 className="h-4 w-4 text-orange-600" />
                    <h2 className="text-xs font-bold text-slate-900 dark:text-white">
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
                            ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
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
                        placeholder="https://order.toasttab.com/... o link directo"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                      <label className="inline-flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Botones Extra (UberEats, DoorDash, WhatsApp)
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
                          className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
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
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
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
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white">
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
                            ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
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
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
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
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                  )}
                </section>

                {/* WhatsApp y Redes */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                  <label className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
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
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                  )}

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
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
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
                        >
                          <option value="instagram">Instagram</option>
                          <option value="facebook">Facebook</option>
                          <option value="tiktok">TikTok</option>
                          <option value="google_reviews">Google Reviews</option>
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
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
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

            {activeTab === 'sections' && (
              <SectionContentAccordion
                site={s}
                driveLinks={draft.driveLinks}
                settings={settings}
                onUpdateSite={updateSite}
              />
            )}

            {activeTab === 'publish' && (
              <PublishAndCodePanel
                draft={draft}
                settings={settings}
                audit={audit}
                singleHtmlBytes={generated.minifiedBytes}
                onUpdateDraft={updateDraft}
                onUpdateSite={updateSite}
                onSaveSettings={onSaveSettings}
                onJumpTab={(t) => setActiveTab(t)}
              />
            )}
          </div>
        </aside>

        {/* Vista Previa en Vivo */}
        <main className="flex flex-1 min-h-[620px] lg:min-h-0 flex-col items-center justify-center overflow-hidden bg-slate-200/80 dark:bg-[#07090e] p-3 sm:p-5">
          <div
            className="flex h-full min-h-[580px] lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-800 bg-white shadow-2xl transition-all duration-300"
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
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-3.5 py-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="min-w-0 flex-1 truncate text-center font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {draft.domain} ({viewport})
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold text-slate-600 dark:text-slate-300">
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
