import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { createId } from '../db/storage'
import type { ClientAccount, StudioUser, UserRole } from '../types/site'

interface UsersViewProps {
  users: StudioUser[]
  clients: ClientAccount[]
  activeOperatorId: string
  onSwitchOperator: (userId: string) => Promise<void>
  onSaveUser: (user: StudioUser) => Promise<void>
  onDeleteUser: (userId: string) => Promise<void>
}

export function UsersView({
  users,
  clients,
  activeOperatorId,
  onSwitchOperator,
  onSaveUser,
  onDeleteUser,
}: UsersViewProps) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<StudioUser | null>(null)
  const [showForm, setShowForm] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('editor')
  const [company, setCompany] = useState('Menutech Maker Web')
  const [accessKey, setAccessKey] = useState('')
  const [notes, setNotes] = useState('')
  const [active, setActive] = useState(true)

  function openNew() {
    setEditing(null)
    setName('')
    setEmail('')
    setRole('editor')
    setCompany('Menutech')
    setAccessKey(`USR-${Math.floor(1000 + Math.random() * 9000)}`)
    setNotes('')
    setActive(true)
    setShowForm(true)
  }

  function openEdit(u: StudioUser) {
    setEditing(u)
    setName(u.name)
    setEmail(u.email)
    setRole(u.role)
    setCompany(u.company)
    setAccessKey(u.accessKey)
    setNotes(u.notes)
    setActive(u.active)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    const now = new Date().toISOString()
    const payload: StudioUser = {
      id: editing?.id ?? createId('usr'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      company: company.trim() || 'Menutech',
      accessKey: accessKey.trim() || 'KEY-01',
      active,
      notes: notes.trim(),
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
    }
    await onSaveUser(payload)
    toast.success(editing ? 'Usuario actualizado' : 'Usuario creado correctamente')
    setShowForm(false)
  }

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.company.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    )
  })

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-orange-600" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Gestión de Usuarios y Operadores
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Crea perfiles para tu equipo o tus clientes para organizar quién crea y publica cada página web.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-500"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Usuario</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-orange-200 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-950/20 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {editing ? `Editando a ${editing.name}` : 'Crear Nuevo Usuario / Operador'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              Cerrar
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. María González"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Correo Electrónico *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@menutech.io"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Rol del Usuario
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="admin">Administrador (Acceso Total)</option>
                <option value="editor">Editor / Diseñador Web</option>
                <option value="cliente">Cuenta Cliente (Dueño)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Empresa / Sucursal
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Clave / PIN de Referencia
              </label>
              <input
                type="text"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-600"
                />
                Usuario activo
              </label>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notas internas
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas de acceso, zona o permisos..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-500"
            >
              {editing ? 'Guardar Cambios' : 'Crear Usuario'}
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-3.5 py-2.5">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar usuarios por nombre, correo, rol o empresa..."
          className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((user) => {
          const isCurrent = user.id === activeOperatorId
          const ownedCount = clients.filter((c) => c.ownerUserId === user.id).length

          return (
            <div
              key={user.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#111622] p-5 transition ${
                isCurrent
                  ? 'border-orange-500 ring-2 ring-orange-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 dark:bg-orange-600 text-sm font-bold text-white">
                      {user.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      user.role === 'admin'
                        ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
                        : user.role === 'editor'
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {user.role}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Empresa:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{user.company}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Webs asignadas:</span>
                    <span className="font-bold text-orange-600 dark:text-orange-400">{ownedCount} cuentas</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Clave ref.:</span>
                    <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-800 dark:text-slate-200">
                      {user.accessKey}
                    </code>
                  </div>
                  {user.notes && (
                    <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {user.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Operador Activo
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void onSwitchOperator(user.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Usar sesión
                  </button>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(user)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                    title="Editar usuario"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  {users.length > 1 && !isCurrent && (
                    <button
                      type="button"
                      onClick={() => void onDeleteUser(user.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600"
                      title="Eliminar usuario"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
        <p>
          <strong>Trabajo gratis desde GitHub Pages:</strong> los usuarios y cuentas se guardan en IndexedDB de tu navegador. Usa <strong>Compartir Link</strong> en cada web para que tu jefe o equipo la abran y editen al instante desde su computadora, o usa <strong>Respaldo JSON</strong> para migrar todo el directorio.
        </p>
      </div>
    </div>
  )
}
