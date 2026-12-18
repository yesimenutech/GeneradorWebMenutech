import {
  GitBranch,
  Globe,
  HelpCircle,
  KeyRound,
  LayoutTemplate,
  Loader2,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Toaster, toast } from 'sonner'
import { AccountsView } from './components/AccountsView'
import type { EditorTab } from './components/EditorView'
import { HelpGuideModal } from './components/HelpGuideModal'
import { QuickCreateModal } from './components/QuickCreateModal'
import {
  TEMPLATE_DEFINITIONS,
  createDefaultSiteConfig,
} from './data/presets'
import {
  createId,
  db,
  ensureSeededData,
  extractSharedClientFromHash,
  normalizeClient,
  normalizeRepoFromDomain,
  normalizeSettings,
  slugify,
} from './db/storage'
import type {
  AccountStatus,
  AppSettings,
  ClientAccount,
  StudioUser,
  TemplateId,
} from './types/site'
import { verifyGitHubToken } from './utils/githubPublisher'

const EditorView = lazy(() =>
  import('./components/EditorView').then((m) => ({ default: m.EditorView })),
)
const UsersView = lazy(() =>
  import('./components/UsersView').then((m) => ({ default: m.UsersView })),
)

type MainView = 'accounts' | 'users' | 'templates' | 'editor'

export function App() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<MainView>('accounts')
  const [editorInitialTab, setEditorInitialTab] = useState<EditorTab>('design')
  const [clients, setClients] = useState<ClientAccount[]>([])
  const [users, setUsers] = useState<StudioUser[]>([])
  const [settings, setSettings] = useState<AppSettings>(() => normalizeSettings())
  const [activeClientId, setActiveClientId] = useState<string | null>(null)
  const [quickCreateOpen, setQuickCreateOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [githubModalOpen, setGithubModalOpen] = useState(false)
  const [ghTokenInput, setGhTokenInput] = useState('')
  const [ghSaving, setGhSaving] = useState(false)

  const reloadAll = useCallback(async () => {
    const [rawClients, nextUsers, rawSettings] = await Promise.all([
      db.clients.orderBy('updatedAt').reverse().toArray(),
      db.users.orderBy('updatedAt').reverse().toArray(),
      db.settings.get('global'),
    ])
    setClients(rawClients.map(normalizeClient))
    setUsers(nextUsers)
    setSettings(normalizeSettings(rawSettings))
  }, [])

  // Sincroniza clase .dark en <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.uiTheme === 'dark')
  }, [settings.uiTheme])

  useEffect(() => {
    let mounted = true
    void (async () => {
      try {
        const seeded = await ensureSeededData()
        if (!mounted) return

        const shared = extractSharedClientFromHash()
        if (shared) {
          await db.clients.put(shared)
          const updatedList = await db.clients.orderBy('updatedAt').reverse().toArray()
          if (!mounted) return
          setClients(updatedList.map(normalizeClient))
          setUsers(seeded.users)
          setSettings(seeded.settings)
          setActiveClientId(shared.id)
          setView('editor')
          window.history.replaceState(null, '', window.location.pathname)
          toast.success(`Sitio compartido cargado: ${shared.site.business.name}`)
        } else {
          setClients(seeded.clients)
          setUsers(seeded.users)
          setSettings(seeded.settings)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const activeOperator =
    users.find((u) => u.id === settings.activeOperatorId) ?? users[0]

  const activeClient = clients.find((c) => c.id === activeClientId) ?? null

  async function handleToggleUiTheme() {
    const next: AppSettings = {
      ...settings,
      uiTheme: settings.uiTheme === 'dark' ? 'light' : 'dark',
    }
    await db.settings.put(next)
    setSettings(next)
  }

  async function handleCreateClient(account: ClientAccount) {
    const normalized = normalizeClient(account)
    await db.clients.put(normalized)
    await reloadAll()
    setActiveClientId(normalized.id)
    setEditorInitialTab('design')
    setView('editor')
    toast.success(`Sitio "${normalized.site.business.name}" listo para editar`)
  }

  async function handleSaveClient(updated: ClientAccount) {
    const normalized = normalizeClient(updated)
    await db.clients.put(normalized)
    setClients((prev) =>
      prev.map((c) => (c.id === normalized.id ? normalized : c)),
    )
  }

  async function handleCloneClient(source: ClientAccount) {
    const now = new Date().toISOString()
    const clonedName = `${source.site.business.name} (Copia)`
    const slug = slugify(clonedName)
    const domain = `${slug}.online`
    const cloned = normalizeClient({
      ...structuredClone(source),
      id: createId('cli'),
      slug,
      domain,
      githubRepo: normalizeRepoFromDomain(domain, slug, settings.githubOwner),
      publishedUrl: '',
      lastPublishedAt: '',
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      site: {
        ...structuredClone(source.site),
        business: {
          ...structuredClone(source.site.business),
          name: clonedName,
        },
      },
    })
    await db.clients.put(cloned)
    await reloadAll()
    toast.success(`Cuenta clonada: ${clonedName}`)
  }

  async function handleDeleteClient(clientId: string) {
    await db.clients.delete(clientId)
    if (activeClientId === clientId) {
      setActiveClientId(null)
      setView('accounts')
    }
    await reloadAll()
    toast.success('Cuenta eliminada')
  }

  async function handleStatusChange(clientId: string, status: AccountStatus) {
    const target = clients.find((c) => c.id === clientId)
    if (!target) return
    const updated = { ...target, status, updatedAt: new Date().toISOString() }
    await db.clients.put(updated)
    setClients((prev) => prev.map((c) => (c.id === clientId ? updated : c)))
    toast.success('Estado actualizado')
  }

  async function handleSaveUser(user: StudioUser) {
    await db.users.put(user)
    await reloadAll()
  }

  async function handleDeleteUser(userId: string) {
    await db.users.delete(userId)
    await reloadAll()
    toast.success('Usuario eliminado')
  }

  async function handleSwitchOperator(userId: string) {
    const next = { ...settings, activeOperatorId: userId }
    await db.settings.put(next)
    setSettings(next)
    const u = users.find((x) => x.id === userId)
    if (u) toast.success(`Operador activo: ${u.name}`)
  }

  async function handleSaveSettings(next: AppSettings) {
    await db.settings.put(next)
    setSettings(next)
  }

  async function handleStartFromTemplate(templateId: TemplateId) {
    const now = new Date().toISOString()
    const num = clients.length + 1
    const name = `Nuevo Restaurante #${num}`
    const slug = slugify(name)
    const domain = `${slug}.online`
    const site = createDefaultSiteConfig('mexicana', templateId, name)
    const created: ClientAccount = normalizeClient({
      id: createId('cli'),
      externalClientId: '',
      slug,
      domain,
      githubRepo: normalizeRepoFromDomain(domain, slug, settings.githubOwner),
      publishedUrl: '',
      lastPublishedAt: '',
      status: 'draft',
      ownerUserId: activeOperator?.id ?? '',
      assignedEmail: `contacto@${slug}.com`,
      notes: `Creado desde plantilla ${templateId}`,
      driveLinks: { logoFolderUrl: '', facadeFolderUrl: '', dishesFolderUrl: '' },
      tags: ['Nuevo'],
      createdAt: now,
      updatedAt: now,
      site,
    })
    await handleCreateClient(created)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#090c12] text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Loader2 className="h-5 w-5 animate-spin text-orange-600" />
          <span>Cargando Menutech Maker Web...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090c12] text-slate-900 dark:text-slate-100 flex flex-col">
      <Toaster
        position="bottom-right"
        richColors
        theme={settings.uiTheme === 'dark' ? 'dark' : 'light'}
      />

      {/* Navegación Global */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setView('accounts')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-sm font-black text-white shadow-xs">
              M
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                Menutech Maker Web
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Creador + Publicador GitHub & GoDaddy
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-1">
            {[
              { id: 'accounts' as const, label: 'Mis Webs', icon: Globe, count: clients.length },
              { id: 'templates' as const, label: 'Plantillas', icon: LayoutTemplate, count: TEMPLATE_DEFINITIONS.length },
              { id: 'users' as const, label: 'Usuarios', icon: Users, count: users.length },
            ].map((item) => {
              const Icon = item.icon
              const active = view === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  <span className="hidden md:inline rounded-full bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 text-[10px] text-slate-600 dark:text-slate-300">
                    {item.count}
                  </span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Ver dónde se suben las imágenes y estructura de archivos"
          >
            <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
            <span className="hidden lg:inline">Guía e Imágenes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setGhTokenInput(settings.githubToken)
              setGithubModalOpen(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Conectar cuenta GitHub para publicar repositorios en 1 clic"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                settings.githubToken ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            <GitBranch className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {settings.githubToken
                ? `@${settings.githubOwner || 'GitHub'}`
                : 'Conectar GitHub'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleUiTheme()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Cambiar entre Modo Día y Modo Noche"
          >
            {settings.uiTheme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Modo Día</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600" />
                <span className="hidden sm:inline">Modo Noche</span>
              </>
            )}
          </button>

          {activeOperator && (
            <button
              type="button"
              onClick={() => setView('users')}
              className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Cambiar operador o gestionar usuarios"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{activeOperator.name}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setQuickCreateOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-orange-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Nueva Web</span>
          </button>
        </div>
      </header>

      {/* Vistas */}
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="flex h-64 items-center justify-center text-xs font-semibold text-slate-500">
              Cargando módulo...
            </div>
          }
        >
          {view === 'accounts' && (
            <AccountsView
              clients={clients}
              users={users}
              settings={settings}
              onOpenEditor={(id, tab = 'design') => {
                setActiveClientId(id)
                setEditorInitialTab(tab)
                setView('editor')
              }}
              onOpenQuickCreate={() => setQuickCreateOpen(true)}
              onCloneClient={handleCloneClient}
              onDeleteClient={handleDeleteClient}
              onStatusChange={handleStatusChange}
              onRefreshAll={reloadAll}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {view === 'users' && (
            <UsersView
              users={users}
              clients={clients}
              activeOperatorId={settings.activeOperatorId}
              onSwitchOperator={handleSwitchOperator}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {view === 'templates' && (
            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-orange-600" />
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    Catálogo de Plantillas Optimizadas
                  </h1>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Elige una plantilla base y personaliza en el editor el modo claro/oscuro, estructura del hero, tarjetas, botones, fuentes y colores.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {TEMPLATE_DEFINITIONS.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 shadow-2xs"
                  >
                    <div>
                      <div
                        className="mb-4 flex h-32 flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4"
                        style={{ background: tpl.previewBg }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                            style={{ background: tpl.previewAccent }}
                          >
                            {tpl.badge}
                          </span>
                          <span className="h-2.5 w-16 rounded-full bg-slate-400/30" />
                        </div>
                        <div className="space-y-1.5">
                          <div
                            className="h-3.5 w-2/3 rounded"
                            style={{ background: tpl.previewAccent, opacity: 0.85 }}
                          />
                          <div className="h-2.5 w-1/2 rounded bg-slate-400/35" />
                        </div>
                      </div>

                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {tpl.name}
                      </h2>
                      <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                        {tpl.tagline}
                      </p>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        {tpl.description}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Ideal para: {tpl.bestFor}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleStartFromTemplate(tpl.id)}
                      className="mt-5 w-full rounded-xl bg-slate-900 dark:bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-orange-500"
                    >
                      Crear Sitio con {tpl.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'editor' && activeClient && (
            <EditorView
              key={`${activeClient.id}-${editorInitialTab}`}
              client={activeClient}
              allClients={clients}
              settings={settings}
              initialTab={editorInitialTab}
              onBack={() => setView('accounts')}
              onSelectClient={(id) => setActiveClientId(id)}
              onSaveClient={handleSaveClient}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </Suspense>
      </div>

      <QuickCreateModal
        open={quickCreateOpen}
        ownerUserId={activeOperator?.id ?? ''}
        githubOwner={settings.githubOwner}
        existingClients={clients}
        onClose={() => setQuickCreateOpen(false)}
        onCreate={handleCreateClient}
      />

      <HelpGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {githubModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!ghTokenInput.trim()) {
                await handleSaveSettings({ ...settings, githubToken: '' })
                setGithubModalOpen(false)
                toast.info('Token de GitHub desconectado')
                return
              }
              setGhSaving(true)
              try {
                const info = await verifyGitHubToken(ghTokenInput)
                await handleSaveSettings({
                  ...settings,
                  githubToken: ghTokenInput.trim(),
                  githubOwner: info.login,
                })
                setGithubModalOpen(false)
                toast.success(`GitHub conectado como @${info.login}`)
              } catch (err) {
                toast.error(err instanceof Error ? err.message : 'Token inválido')
              } finally {
                setGhSaving(false)
              }
            }}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-orange-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Conectar tu Cuenta de GitHub
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Al conectar tu token (permiso <code>repo</code>), cada web que crees podrá generar automáticamente su repositorio con el <strong>nombre del dominio</strong> y activarse en GitHub Pages en 1 clic. El token se guarda únicamente en tu navegador local.
            </p>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Token Personal de GitHub</span>
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo&description=Menutech%20Maker%20Web"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-orange-600 hover:underline"
                >
                  Generar token aquí →
                </a>
              </div>
              <input
                type="password"
                value={ghTokenInput}
                onChange={(e) => setGhTokenInput(e.target.value)}
                placeholder="ghp_... o github_pat_..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGithubModalOpen(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={ghSaving}
                className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-60"
              >
                {ghSaving ? 'Verificando...' : 'Validar y Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App
