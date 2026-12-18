import {
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileArchive,
  FileSpreadsheet,
  GitBranch,
  Globe,
  Link2,
  Plus,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { TEMPLATE_DEFINITIONS } from '../data/presets'
import {
  buildShareUrl,
  exportWorkspaceBackup,
  importClientsFromCsv,
  importWorkspaceBackup,
  type WorkspaceBackup,
} from '../db/storage'
import {
  downloadOptimizedZip,
  downloadStandaloneHtml,
} from '../generator/buildSite'
import type {
  AccountStatus,
  AppSettings,
  ClientAccount,
  StudioUser,
  TemplateId,
} from '../types/site'
import { runSiteAudit } from '../utils/auditSite'

interface AccountsViewProps {
  clients: ClientAccount[]
  users: StudioUser[]
  settings: AppSettings
  onOpenEditor: (clientId: string, initialTab?: 'design' | 'business' | 'sections' | 'publish') => void
  onOpenQuickCreate: () => void
  onCloneClient: (client: ClientAccount) => Promise<void>
  onDeleteClient: (clientId: string) => Promise<void>
  onStatusChange: (clientId: string, status: AccountStatus) => Promise<void>
  onRefreshAll: () => Promise<void>
  onSaveSettings: (next: AppSettings) => Promise<void>
}

const STATUS_BADGE: Record<AccountStatus, { label: string; cls: string }> = {
  published: {
    label: 'Publicada',
    cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  review: {
    label: 'En Revisión',
    cls: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  draft: {
    label: 'Borrador',
    cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
  archived: {
    label: 'Archivada',
    cls: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border-zinc-200 dark:border-zinc-800',
  },
}

export function AccountsView({
  clients,
  users,
  settings,
  onOpenEditor,
  onOpenQuickCreate,
  onCloneClient,
  onDeleteClient,
  onStatusChange,
  onRefreshAll,
  onSaveSettings,
}: AccountsViewProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [templateFilter, setTemplateFilter] = useState<string>('all')
  const [showCsvModal, setShowCsvModal] = useState(false)
  const [csvText, setCsvText] = useState(
    'nombre,telefono,direccion,orden_url,cuid,ruid,giro\nTacos El Rey,(555) 987-6543,Av. Hidalgo 45,https://wa.me/15559876543,,,mexicana\nPizza Roma,(555) 222-3344,Calle 8 #120,,9af9df64-demo,2b52357d-demo,italiana',
  )
  const [showCloudModal, setShowCloudModal] = useState(false)
  const [cloudName, setCloudName] = useState(settings.cloudinaryCloudName)
  const [uploadPreset, setUploadPreset] = useState(settings.cloudinaryUploadPreset)
  const backupInputRef = useRef<HTMLInputElement>(null)

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase()
    const matchQ =
      !q ||
      c.site.business.name.toLowerCase().includes(q) ||
      (c.externalClientId || '').toLowerCase().includes(q) ||
      c.domain.toLowerCase().includes(q) ||
      c.githubRepo.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q))
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    const matchTpl = templateFilter === 'all' || c.site.templateId === templateFilter
    return matchQ && matchStatus && matchTpl
  })

  async function handleExportBackup() {
    const data = await exportWorkspaceBackup()
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `menutech-maker-respaldo-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Respaldo exportado (${data.clients.length} cuentas, ${data.users.length} usuarios)`)
  }

  async function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as WorkspaceBackup
      const res = await importWorkspaceBackup(parsed)
      await onRefreshAll()
      toast.success(
        `Importadas ${res.importedClients} cuentas y ${res.importedUsers} usuarios`,
      )
    } catch {
      toast.error('Archivo JSON inválido')
    }
  }

  async function handleBulkCsvImport() {
    const created = await importClientsFromCsv(csvText, settings.activeOperatorId)
    await onRefreshAll()
    setShowCsvModal(false)
    toast.success(`${created.length} cuentas generadas automáticamente desde CSV`)
  }

  async function handleSaveCloud(e: React.FormEvent) {
    e.preventDefault()
    await onSaveSettings({
      ...settings,
      cloudinaryCloudName: cloudName.trim(),
      cloudinaryUploadPreset: uploadPreset.trim(),
    })
    setShowCloudModal(false)
    toast.success('Configuración de Cloudinary guardada')
  }

  async function handleCopyShareLink(client: ClientAccount) {
    const shareUrl = buildShareUrl(client)
    await navigator.clipboard.writeText(shareUrl)
    toast.success(
      `Link copiado para "${client.site.business.name}". Tu jefe puede abrirlo y editarlo desde su computadora.`,
    )
  }

  const publishedCount = clients.filter((c) => c.status === 'published').length

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Encabezado y métricas */}
      <div className="grid gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 lg:col-span-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-950/60 px-2.5 py-1 text-[11px] font-bold text-orange-700 dark:text-orange-300">
              <Sparkles className="h-3.5 w-3.5" /> Flujo GitHub Pages + GoDaddy
            </div>
            <h1 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              Cuentas Web de Restaurantes
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Diseña en minutos, descarga el código separado o publica directo al repositorio GitHub de cada cliente.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQuickCreate}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-orange-500"
          >
            <Plus className="h-4 w-4" />
            <span>Nueva Web Rápida</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cuentas Activas</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{clients.length}</p>
            <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
              {publishedCount} publicadas
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <Globe className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 flex flex-col justify-center gap-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Productividad y Respaldos</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setShowCsvModal(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" /> Importar CSV
            </button>
            <button
              type="button"
              onClick={() => void handleExportBackup()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5 text-blue-600" /> Respaldo JSON
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5 text-orange-600" /> Restaurar
            </button>
            <button
              type="button"
              onClick={() => setShowCloudModal(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Cloud className="h-3.5 w-3.5 text-sky-600" /> Cloudinary
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleImportBackup(e)}
            />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cuenta por nombre, dominio, repositorio GitHub o etiqueta..."
            className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="all">Todos los estados</option>
          <option value="published">Publicada</option>
          <option value="review">En Revisión</option>
          <option value="draft">Borrador</option>
          <option value="archived">Archivada</option>
        </select>

        <select
          value={templateFilter}
          onChange={(e) => setTemplateFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="all">Todas las plantillas</option>
          {TEMPLATE_DEFINITIONS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid de Cuentas */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] p-12 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No se encontraron cuentas con ese filtro
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Crea una cuenta nueva o limpia el buscador para ver tus sitios.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client) => {
            const tplMeta = TEMPLATE_DEFINITIONS.find(
              (t) => t.id === client.site.templateId,
            )
            const audit = runSiteAudit(client.site)
            const owner = users.find((u) => u.id === client.ownerUserId)
            const st = STATUS_BADGE[client.status]
            const orderBadge =
              client.site.ordering.mode === 'menutech_widget'
                ? 'Widget CUID/RUID'
                : client.site.ordering.mode === 'direct_url'
                  ? 'Enlace Directo'
                  : 'Sin Pedido Online'

            return (
              <article
                key={client.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 transition hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={client.site.business.logo.url}
                        alt={client.site.business.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {client.externalClientId && (
                            <span className="rounded bg-slate-900 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                              #{client.externalClientId}
                            </span>
                          )}
                          <h2 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {client.site.business.name}
                          </h2>
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {client.domain}
                        </p>
                      </div>
                    </div>

                    <select
                      value={client.status}
                      onChange={(e) =>
                        void onStatusChange(client.id, e.target.value as AccountStatus)
                      }
                      aria-label="Estado de la cuenta"
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}
                    >
                      <option value="published">Publicada</option>
                      <option value="review">En Revisión</option>
                      <option value="draft">Borrador</option>
                      <option value="archived">Archivada</option>
                    </select>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${client.site.theme.primaryColor}20`,
                        color: client.site.theme.primaryColor,
                      }}
                    >
                      {tplMeta?.name ?? (client.site.templateId as TemplateId)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      <Link2 className="h-3 w-3" /> {orderBadge}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        audit.score >= 90
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" /> SEO {audit.score}/100
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                    <GitBranch className="h-3 w-3 shrink-0" />
                    <span className="truncate">{client.githubRepo}</span>
                    {client.publishedUrl && (
                      <a
                        href={client.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-0.5 font-sans font-semibold text-orange-600 hover:underline shrink-0"
                      >
                        Ver <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Por: {owner?.name ?? 'Equipo'}</span>
                    <span>
                      {new Date(client.updatedAt).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(client.id, 'design')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-orange-600 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-orange-500"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEditor(client.id, 'publish')}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Publicar en GitHub Pages / GoDaddy / Ver Código"
                  >
                    Publicar
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink(client)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Copiar link compartible para enviar a tu jefe"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const toastId = toast.loading('Preparando y traduciendo HTML...')
                      try {
                        await downloadStandaloneHtml(client.site, client.slug)
                        toast.success(`HTML descargado (${client.slug}.html)`, { id: toastId })
                      } catch {
                        toast.error('Error exportando HTML', { id: toastId })
                      }
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Descargar index.html único (auto-traducido ES/EN)"
                  >
                    <Download className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const toastId = toast.loading('Traduciendo y empaquetando ZIP...')
                      try {
                        const res = await downloadOptimizedZip(
                          client.site,
                          client.slug,
                          client.domain,
                        )
                        toast.success(`ZIP para GitHub Pages listo (${res.assetsCount} imágenes WebP)`, { id: toastId })
                      } catch {
                        toast.error('Error empaquetando ZIP', { id: toastId })
                      }
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Descargar ZIP separado (HTML + CSS + JS + CNAME)"
                  >
                    <FileArchive className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void onCloneClient(client)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    title="Clonar cuenta"
                  >
                    <Copy className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void onDeleteClient(client.id)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-400 hover:border-red-200 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600"
                    title="Eliminar cuenta"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Modal CSV Masivo */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Importador Masivo CSV
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pega filas separadas por coma:{' '}
              <code>nombre,telefono,direccion,orden_url,cuid,ruid,giro</code>.
            </p>
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleBulkCsvImport()}
                className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
              >
                Generar Cuentas Ahora
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cloudinary */}
      {showCloudModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
          <form
            onSubmit={handleSaveCloud}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 shadow-2xl space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Cloudinary Gratis (Opcional)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Con un <strong>Upload Preset (Unsigned)</strong> en Cloudinary, tus fotos optimizadas a WebP se suben a CDN. Si lo dejas vacío, se incluyen optimizadas en el ZIP dentro de <code>assets/</code>.
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Cloud Name
              </label>
              <input
                type="text"
                value={cloudName}
                onChange={(e) => setCloudName(e.target.value)}
                placeholder="ej. mi-restaurante-cloud"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unsigned Upload Preset
              </label>
              <input
                type="text"
                value={uploadPreset}
                onChange={(e) => setUploadPreset(e.target.value)}
                placeholder="ej. menutech_unsigned"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCloudModal(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 dark:bg-orange-600 px-4 py-2 text-xs font-bold text-white"
              >
                Guardar Config
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
