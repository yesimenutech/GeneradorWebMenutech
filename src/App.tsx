import {
  Globe,
  LayoutTemplate,
  Loader2,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Toaster, toast } from 'sonner'
import { AccountsView } from './components/AccountsView'
import { QuickCreateModal } from './components/QuickCreateModal'

const EditorView = lazy(() =>
  import('./components/EditorView').then((m) => ({ default: m.EditorView })),
)
const UsersView = lazy(() =>
  import('./components/UsersView').then((m) => ({ default: m.UsersView })),
)
import {
  TEMPLATE_DEFINITIONS,
  createDefaultSiteConfig,
} from './data/presets'
import {
  createId,
  db,
  ensureSeededData,
  slugify,
} from './db/storage'
import type {
  AccountStatus,
  AppSettings,
  ClientAccount,
  StudioUser,
  TemplateId,
} from './types/site'

type MainView = 'accounts' | 'users' | 'templates' | 'editor'

export function App() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<MainView>('accounts')
  const [clients, setClients] = useState<ClientAccount[]>([])
  const [users, setUsers] = useState<StudioUser[]>([])
  const [settings, setSettings] = useState<AppSettings>({
    id: 'global',
    activeOperatorId: '',
    cloudinaryCloudName: '',
    cloudinaryUploadPreset: '',
    defaultTemplateId: 'classic-editorial',
  })
  const [activeClientId, setActiveClientId] = useState<string | null>(null)
  const [quickCreateOpen, setQuickCreateOpen] = useState(false)

  const reloadAll = useCallback(async () => {
    const [nextClients, nextUsers, nextSettings] = await Promise.all([
      db.clients.orderBy('updatedAt').reverse().toArray(),
      db.users.orderBy('updatedAt').reverse().toArray(),
      db.settings.get('global'),
    ])
    setClients(nextClients)
    setUsers(nextUsers)
    if (nextSettings) setSettings(nextSettings)
  }, [])

  useEffect(() => {
    let mounted = true
    void (async () => {
      try {
        const seeded = await ensureSeededData()
        if (!mounted) return
        setClients(seeded.clients)
        setUsers(seeded.users)
        setSettings(seeded.settings)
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

  async function handleCreateClient(account: ClientAccount) {
    await db.clients.put(account)
    await reloadAll()
    setActiveClientId(account.id)
    setView('editor')
    toast.success(`Sitio "${account.site.business.name}" listo para editar`)
  }

  async function handleSaveClient(updated: ClientAccount) {
    await db.clients.put(updated)
    setClients((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c)),
    )
  }

  async function handleCloneClient(source: ClientAccount) {
    const now = new Date().toISOString()
    const clonedName = `${source.site.business.name} (Copia)`
    const slug = slugify(clonedName)
    const cloned: ClientAccount = {
      ...structuredClone(source),
      id: createId('cli'),
      slug,
      domain: `${slug}.menutech.io`,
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
    }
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
    const site = createDefaultSiteConfig('mexicana', templateId, name)
    const created: ClientAccount = {
      id: createId('cli'),
      slug,
      domain: `${slug}.menutech.io`,
      status: 'draft',
      ownerUserId: activeOperator?.id ?? '',
      assignedEmail: `contacto@${slug}.com`,
      notes: `Creado desde plantilla ${templateId}`,
      tags: ['Nuevo'],
      createdAt: now,
      updatedAt: now,
      site,
    }
    await handleCreateClient(created)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Loader2 className="h-5 w-5 animate-spin text-orange-600" />
          <span>Cargando Menutech Studio...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Toaster position="bottom-right" richColors />

      {/* Navegación Global */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setView('accounts')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-600 text-sm font-black text-white shadow-xs">
              M
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight text-slate-900">
                Menutech Studio
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500">
                Generador Web Optimizado
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-1">
            {[
              { id: 'accounts' as const, label: 'Cuentas Web', icon: Globe, count: clients.length },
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
                      ? 'bg-orange-50 text-orange-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  <span className="hidden md:inline rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-600">
                    {item.count}
                  </span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {activeOperator && (
            <button
              type="button"
              onClick={() => setView('users')}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              title="Cambiar operador o gestionar usuarios"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{activeOperator.name}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuickCreateOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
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
            onOpenEditor={(id) => {
              setActiveClientId(id)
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-orange-600" />
                <h1 className="text-xl font-bold text-slate-900">
                  Catálogo de Plantillas Optimizadas
                </h1>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Todas las plantillas comparten tus datos únicos del negocio y permiten cambiar entre enlace directo o widget CUID/RUID en cualquier momento.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {TEMPLATE_DEFINITIONS.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div>
                    <div
                      className="mb-4 flex h-36 flex-col justify-between rounded-xl border border-slate-200 p-4"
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

                    <h2 className="text-base font-bold text-slate-900">{tpl.name}</h2>
                    <p className="text-xs font-semibold text-orange-600">{tpl.tagline}</p>
                    <p className="mt-2 text-xs text-slate-600">{tpl.description}</p>
                    <p className="mt-2 text-[11px] font-medium text-slate-500">
                      Ideal para: {tpl.bestFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleStartFromTemplate(tpl.id)}
                    className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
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
            key={activeClient.id}
            client={activeClient}
            allClients={clients}
            settings={settings}
            onBack={() => setView('accounts')}
            onSelectClient={(id) => setActiveClientId(id)}
            onSaveClient={handleSaveClient}
          />
        )}
        </Suspense>
      </div>

      <QuickCreateModal
        open={quickCreateOpen}
        ownerUserId={activeOperator?.id ?? ''}
        existingClients={clients}
        onClose={() => setQuickCreateOpen(false)}
        onCreate={handleCreateClient}
      />
    </div>
  )
}

export default App
