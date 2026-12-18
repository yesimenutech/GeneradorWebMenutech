import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  GitBranch,
  Globe,
  KeyRound,
  Loader2,
  Rocket,
  Share2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { buildShareUrl, normalizeRepoFromDomain } from '../db/storage'
import {
  buildProjectBundle,
  downloadOptimizedZip,
  downloadStandaloneHtml,
} from '../generator/buildSite'
import type { AppSettings, AuditResult, ClientAccount, SiteConfig } from '../types/site'
import { prepareBilingualSite } from '../utils/autoTranslator'
import {
  GITHUB_PAGES_IPS,
  checkDomainDns,
  publishSiteToGitHubPages,
  verifyGitHubToken,
} from '../utils/githubPublisher'

type CodeTab = 'html' | 'css' | 'js' | 'cname' | 'sitemap'

interface PublishAndCodePanelProps {
  draft: ClientAccount
  settings: AppSettings
  audit: AuditResult
  singleHtmlBytes: number
  onUpdateDraft: (updater: (prev: ClientAccount) => ClientAccount) => void
  onUpdateSite: (updater: (prev: SiteConfig) => SiteConfig) => void
  onSaveSettings: (next: AppSettings) => Promise<void>
  onJumpTab: (tab: 'design' | 'business' | 'sections' | 'publish') => void
}

export function PublishAndCodePanel({
  draft,
  settings,
  audit,
  singleHtmlBytes,
  onUpdateDraft,
  onUpdateSite,
  onSaveSettings,
  onJumpTab,
}: PublishAndCodePanelProps) {
  const [codeTab, setCodeTab] = useState<CodeTab>('html')
  const [showCodeViewer, setShowCodeViewer] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [verifyingToken, setVerifyingToken] = useState(false)
  const [ghUserLogin, setGhUserLogin] = useState(settings.githubOwner || '')
  const [checkingDns, setCheckingDns] = useState(false)
  const [dnsStatus, setDnsStatus] = useState<{
    checked: boolean
    ok: boolean
    ips: string[]
  }>({ checked: false, ok: false, ips: [] })
  const [generatedShareUrl, setGeneratedShareUrl] = useState('')

  const bundle = useMemo(
    () => buildProjectBundle(draft.site, draft.domain),
    [draft.site, draft.domain],
  )
  const singleKb = Math.max(1, Math.round(singleHtmlBytes / 1024))

  const activeCodeText = useMemo(() => {
    switch (codeTab) {
      case 'html':
        return bundle.indexHtml
      case 'css':
        return bundle.stylesCss
      case 'js':
        return bundle.mainJs
      case 'cname':
        return bundle.cname || '# Configura un dominio GoDaddy arriba para generar el archivo CNAME'
      case 'sitemap':
        return bundle.sitemapXml
    }
  }, [bundle, codeTab])

  async function handleVerifyToken() {
    if (!settings.githubToken.trim()) {
      toast.error('Pega primero tu Token de GitHub')
      return
    }
    setVerifyingToken(true)
    try {
      const info = await verifyGitHubToken(settings.githubToken)
      setGhUserLogin(info.login)
      await onSaveSettings({ ...settings, githubOwner: info.login })
      toast.success(`Conectado con GitHub como @${info.login}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Token inválido')
    } finally {
      setVerifyingToken(false)
    }
  }

  async function handlePublishGitHub() {
    if (!settings.githubToken.trim()) {
      toast.error('Agrega tu Token de GitHub para crear y publicar el repositorio automáticamente')
      return
    }
    setPublishing(true)
    try {
      const preparedSite =
        draft.site.siteLanguage === 'bilingual'
          ? await prepareBilingualSite(draft.site)
          : draft.site
      const preparedBundle = buildProjectBundle(preparedSite, draft.domain)

      const result = await publishSiteToGitHubPages({
        token: settings.githubToken,
        repoInput:
          draft.githubRepo ||
          normalizeRepoFromDomain(draft.domain, draft.slug, settings.githubOwner),
        customDomain: draft.domain,
        bundle: preparedBundle,
        siteName: preparedSite.business.name,
      })

      onUpdateDraft((prev) => ({
        ...prev,
        status: 'published',
        publishedUrl: result.pagesUrl,
        lastPublishedAt: new Date().toISOString(),
        site: preparedSite,
      }))

      toast.success(
        `Publicado en GitHub Pages (${result.filesUploaded} archivos). Activo en ~30s.`,
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al publicar en GitHub Pages')
    } finally {
      setPublishing(false)
    }
  }

  async function handleCheckDns() {
    if (!draft.domain.trim()) return
    setCheckingDns(true)
    try {
      const res = await checkDomainDns(draft.domain)
      setDnsStatus({ checked: true, ok: res.pointsToGitHub, ips: res.ips })
      if (res.pointsToGitHub) {
        toast.success(`DNS verificado: ${draft.domain} ya apunta a GitHub Pages`)
      } else {
        toast.info('Aún no detectamos las IPs de GitHub Pages en GoDaddy')
      }
    } finally {
      setCheckingDns(false)
    }
  }

  async function handleCopyShareLink() {
    const url = buildShareUrl(draft)
    setGeneratedShareUrl(url)
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Clipboard puede estar restringido en algunos contextos; mostramos el input directo abajo
    }
    toast.success('Enlace compartible listo. Tu jefe podrá abrir esta web desde su computadora.')
  }

  const repoOwner = (draft.githubRepo.split('/')[0] || ghUserLogin || 'yesimenutech').toLowerCase()

  return (
    <div className="space-y-4">
      {/* 1. Compartir Link Directo con Jefe / Equipo */}
      <section className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/25 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
            <Share2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Compartir con tu Jefe / Equipo</span>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
          >
            <Copy className="h-3 w-3" /> Copiar Link
          </button>
        </div>
        <p className="text-[11px] text-indigo-900/80 dark:text-indigo-300/80">
          Genera un enlace directo con esta web empaquetada. Quien abra ese link en GitHub Pages verá y podrá editar este diseño en su computadora al instante.
        </p>
        {generatedShareUrl && (
          <input
            type="text"
            readOnly
            value={generatedShareUrl}
            onClick={(e) => (e.target as HTMLInputElement).select()}
            className="w-full rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono text-[10px] text-indigo-950 dark:text-indigo-200"
          />
        )}
      </section>

      {/* 2. Publicar directo a su propio Repositorio de GitHub Pages + GoDaddy */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Rocket className="h-4 w-4 text-orange-600" />
            <h2 className="text-xs font-bold text-slate-900 dark:text-white">
              Publicar en GitHub Pages (Repo Propio)
            </h2>
          </div>
          {draft.publishedUrl && (
            <a
              href={draft.publishedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Sitio Vivo <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3 w-3" /> Repositorio GitHub del Cliente
            </span>
            <span className="text-[10px] text-slate-400">Se crea si no existe</span>
          </label>
          <input
            type="text"
            value={draft.githubRepo}
            onChange={(e) =>
              onUpdateDraft((prev) => ({ ...prev, githubRepo: e.target.value }))
            }
            placeholder="yesimenutech/nombre-del-restaurante"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3 w-3" /> Dominio GoDaddy (genera archivo CNAME)
            </span>
          </label>
          <input
            type="text"
            value={draft.domain}
            onChange={(e) => {
              const dom = e.target.value
              onUpdateDraft((prev) => ({
                ...prev,
                domain: dom,
                githubRepo: normalizeRepoFromDomain(dom, prev.slug, settings.githubOwner),
              }))
            }}
            placeholder="ej. mirestaurante.com"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <KeyRound className="h-3 w-3 text-slate-500" /> Token Personal GitHub
            </span>
            <a
              href="https://github.com/settings/tokens/new?scopes=repo&description=Menutech%20Maker%20Web"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-orange-600 hover:underline"
            >
              Crear token con permiso repo →
            </a>
          </div>
          <div className="flex gap-1.5">
            <input
              type="password"
              value={settings.githubToken}
              onChange={(e) =>
                void onSaveSettings({ ...settings, githubToken: e.target.value })
              }
              placeholder="ghp_... (se guarda solo en tu navegador)"
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={verifyingToken}
              onClick={() => void handleVerifyToken()}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
            >
              {verifyingToken ? '...' : 'Validar'}
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={publishing}
          onClick={() => void handlePublishGitHub()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-500 disabled:opacity-60"
        >
          {publishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Rocket className="h-4 w-4" />
          )}
          <span>
            {publishing
              ? 'Subiendo archivos y activando Pages...'
              : 'Publicar en GitHub Pages Ahora'}
          </span>
        </button>

        {/* Guía rápida DNS GoDaddy */}
        <details className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-[11px]">
          <summary className="cursor-pointer font-bold text-slate-700 dark:text-slate-200">
            Configurar Dominio en GoDaddy (Registros DNS exactos)
          </summary>
          <div className="mt-2.5 space-y-2 text-slate-600 dark:text-slate-400">
            <p>En el panel DNS de GoDaddy, agrega estos 4 registros Tipo A apuntando a <code>@</code>:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {GITHUB_PAGES_IPS.map((ip) => (
                <button
                  key={ip}
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(ip)
                    toast.success(`IP ${ip} copiada`)
                  }}
                  className="flex items-center justify-between rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-[11px]"
                >
                  <span>{ip}</span>
                  <Copy className="h-3 w-3 text-slate-400" />
                </button>
              ))}
            </div>
            <p>Y un registro <code>CNAME</code> con nombre <code>www</code> apuntando a:</p>
            <button
              type="button"
              onClick={async () => {
                const target = `${repoOwner}.github.io`
                await navigator.clipboard.writeText(target)
                toast.success(`Copiado: ${target}`)
              }}
              className="flex w-full items-center justify-between rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-[11px]"
            >
              <span>{repoOwner}.github.io</span>
              <Copy className="h-3 w-3 text-slate-400" />
            </button>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={checkingDns || !draft.domain.trim()}
                onClick={() => void handleCheckDns()}
                className="rounded-lg bg-slate-900 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                {checkingDns ? 'Verificando...' : 'Verificar DNS'}
              </button>
              {dnsStatus.checked && (
                <span
                  className={`font-semibold ${
                    dnsStatus.ok ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  {dnsStatus.ok
                    ? 'Apunta a GitHub Pages'
                    : `IPs: ${dnsStatus.ips.join(', ') || 'Sin registro A'}`}
                </span>
              )}
            </div>
          </div>
        </details>
      </section>

      {/* 3. Descargar e Inspeccionar Código */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Code2 className="h-4 w-4 text-sky-600" />
            <h2 className="text-xs font-bold text-slate-900 dark:text-white">
              Código Fuente y Descargas
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowCodeViewer((v) => !v)}
            className="text-[11px] font-bold text-orange-600 hover:underline"
          >
            {showCodeViewer ? 'Ocultar código' : 'Ver código'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={async () => {
              const toastId = toast.loading('Traduciendo y generando ZIP para GitHub...')
              try {
                const res = await downloadOptimizedZip(
                  draft.site,
                  draft.slug,
                  draft.domain,
                )
                onUpdateDraft((prev) => ({ ...prev, site: res.preparedSite }))
                toast.success(
                  `ZIP descargado con HTML + CSS + JS + CNAME + ${res.assetsCount} assets WebP`,
                  { id: toastId },
                )
              } catch {
                toast.error('Error al generar ZIP', { id: toastId })
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 py-2.5 px-3 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-slate-700"
          >
            <FileArchive className="h-4 w-4 text-orange-400" />
            <span>ZIP GitHub (Separado)</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const toastId = toast.loading('Auto-traduciendo y generando HTML...')
              try {
                const prepared = await downloadStandaloneHtml(draft.site, draft.slug)
                onUpdateDraft((prev) => ({ ...prev, site: prepared }))
                toast.success(`Descargado ${draft.slug}.html (${singleKb} KB)`, { id: toastId })
              } catch {
                toast.error('Error al generar HTML', { id: toastId })
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 px-3 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>HTML Único ({singleKb} KB)</span>
          </button>
        </div>

        {showCodeViewer && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <div className="flex gap-1">
                {[
                  { id: 'html' as const, label: 'index.html' },
                  { id: 'css' as const, label: 'css/styles.css' },
                  { id: 'js' as const, label: 'js/main.js' },
                  { id: 'cname' as const, label: 'CNAME' },
                  { id: 'sitemap' as const, label: 'sitemap.xml' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCodeTab(t.id)}
                    className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold ${
                      codeTab === t.id
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(activeCodeText)
                  toast.success(`Copiado ${codeTab}`)
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[10px] font-bold text-slate-700 dark:text-slate-200"
              >
                <Copy className="h-3 w-3" /> Copiar
              </button>
            </div>

            <pre className="max-h-64 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
              {activeCodeText}
            </pre>
          </div>
        )}
      </section>

      {/* 4. SEO & Auditoría */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white">
            SEO y Auditoría Rápida
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
              audit.score >= 90
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
            }`}
          >
            {audit.score} / 100
          </span>
        </div>

        <div className="space-y-1.5">
          {audit.issues.map((issue) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => onJumpTab(issue.targetTab)}
              className="flex w-full items-start gap-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-left text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {issue.severity === 'pass' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 mt-0.5" />
              )}
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  [{issue.category}]
                </span>{' '}
                <span className="text-slate-600 dark:text-slate-400">{issue.message}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-2.5">
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <span>Título SEO</span>
              <span>{draft.site.seo.metaTitle.length}/60</span>
            </div>
            <input
              type="text"
              value={draft.site.seo.metaTitle}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  seo: { ...prev.seo, metaTitle: e.target.value },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <span>Meta Descripción</span>
              <span>{draft.site.seo.metaDescription.length}/160</span>
            </div>
            <textarea
              rows={2}
              value={draft.site.seo.metaDescription}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  seo: { ...prev.seo, metaDescription: e.target.value },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={draft.site.seo.enableSchemaJsonLd}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  seo: { ...prev.seo, enableSchemaJsonLd: e.target.checked },
                }))
              }
              className="accent-orange-600"
            />
            Schema.org Restaurant (JSON-LD para Google)
          </label>
        </div>
      </section>
    </div>
  )
}
