import Dexie, { type Table } from 'dexie'
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import {
  createDefaultSiteConfig,
  getTemplateLayoutDefaults,
} from '../data/presets'
import type {
  AppSettings,
  ClientAccount,
  StudioUser,
} from '../types/site'

class MenutechMakerDB extends Dexie {
  clients!: Table<ClientAccount, string>
  users!: Table<StudioUser, string>
  settings!: Table<AppSettings, string>

  constructor() {
    super('menutech_web_studio_v1')
    this.version(1).stores({
      clients: 'id, slug, status, ownerUserId, updatedAt',
      users: 'id, email, role, active, updatedAt',
      settings: 'id',
    })
  }
}

export const db = new MenutechMakerDB()

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'restaurante'
  )
}

export function normalizeClient(raw: ClientAccount): ClientAccount {
  const defaults = getTemplateLayoutDefaults(raw.site.templateId)
  return {
    ...raw,
    githubRepo: raw.githubRepo ?? `yesimenutech/${raw.slug}`,
    publishedUrl: raw.publishedUrl ?? '',
    lastPublishedAt: raw.lastPublishedAt ?? '',
    site: {
      ...raw.site,
      theme: {
        ...raw.site.theme,
        siteColorMode: raw.site.theme.siteColorMode ?? defaults.siteColorMode,
        heroLayout: raw.site.theme.heroLayout ?? defaults.heroLayout,
        navbarStyle: raw.site.theme.navbarStyle ?? defaults.navbarStyle,
        spacingScale: raw.site.theme.spacingScale ?? defaults.spacingScale,
        cardStyle: raw.site.theme.cardStyle ?? defaults.cardStyle,
        buttonStyle: raw.site.theme.buttonStyle ?? defaults.buttonStyle,
        headingScale: raw.site.theme.headingScale ?? defaults.headingScale,
      },
    },
  }
}

export function normalizeSettings(raw?: Partial<AppSettings>): AppSettings {
  return {
    id: 'global',
    activeOperatorId: raw?.activeOperatorId ?? '',
    uiTheme: raw?.uiTheme ?? 'light',
    cloudinaryCloudName: raw?.cloudinaryCloudName ?? '',
    cloudinaryUploadPreset: raw?.cloudinaryUploadPreset ?? '',
    githubToken: raw?.githubToken ?? '',
    githubOwner: raw?.githubOwner ?? 'yesimenutech',
    defaultTemplateId: raw?.defaultTemplateId ?? 'classic-editorial',
  }
}

export async function ensureSeededData(): Promise<{
  clients: ClientAccount[]
  users: StudioUser[]
  settings: AppSettings
}> {
  let users = await db.users.orderBy('updatedAt').reverse().toArray()
  if (users.length === 0) {
    const now = new Date().toISOString()
    const defaultAdmin: StudioUser = {
      id: 'usr_admin_yesi',
      name: 'Yesi Menutech',
      email: 'yesenia.menutech@gmail.com',
      role: 'admin',
      company: 'Menutech Maker Web',
      accessKey: 'ADMIN-01',
      active: true,
      notes: 'Administradora principal de cuentas, repositorios y plantillas.',
      createdAt: now,
      updatedAt: now,
    }
    const defaultEditor: StudioUser = {
      id: 'usr_editor_demo',
      name: 'Equipo Diseño Web',
      email: 'diseno@menutech.io',
      role: 'editor',
      company: 'Menutech Maker Web',
      accessKey: 'EDIT-02',
      active: true,
      notes: 'Operador para creación rápida y publicación en GitHub Pages.',
      createdAt: now,
      updatedAt: now,
    }
    await db.users.bulkAdd([defaultAdmin, defaultEditor])
    users = [defaultAdmin, defaultEditor]
  }

  const rawSettings = await db.settings.get('global')
  const settings = normalizeSettings(rawSettings)
  if (!settings.activeOperatorId && users[0]) {
    settings.activeOperatorId = users[0].id
  }
  await db.settings.put(settings)

  const rawClients = await db.clients.orderBy('updatedAt').reverse().toArray()
  let clients = rawClients.map(normalizeClient)

  if (clients.length === 0) {
    const now = new Date().toISOString()

    // Demo 1: Clásica Editorial con enlace directo (sin CUID/RUID)
    const site1 = createDefaultSiteConfig('mexicana', 'classic-editorial', 'Antojitos Como en Casa')
    site1.business.phone = '(760) 555-0142'
    site1.business.address = '841 Main St'
    site1.business.cityStateZip = 'El Centro, CA 92243'
    site1.ordering = {
      mode: 'direct_url',
      cuid: '',
      ruid: '',
      directUrl: 'https://menutech.io',
      openInNewTab: true,
      buttonLabelEs: 'Ver Menú y Ordenar',
      buttonLabelEn: 'See Menu & Order Now',
      extraLinks: [
        { id: 'ext-1', label: 'Ordenar por WhatsApp', url: 'https://wa.me/17605550142' },
      ],
    }

    // Demo 2: Bistró Nocturno con CUID y RUID de Menutech Widget
    const site2 = createDefaultSiteConfig('italiana', 'dark-luxe', 'Trattoria Bella Notte')
    site2.ordering = {
      mode: 'menutech_widget',
      cuid: '9af9df64-956d-4890-a215-71ab1c12e008',
      ruid: '2b52357d-163f-46b4-90e7-c2c6c1b09cb9',
      directUrl: '',
      openInNewTab: true,
      buttonLabelEs: 'Ordenar Online (Menutech)',
      buttonLabelEn: 'Order Online',
      extraLinks: [],
    }
    site2.reservations = {
      mode: 'menutech_widget',
      ruid: '2b52357d-163f-46b4-90e7-c2c6c1b09cb9',
      directUrl: '',
      openInNewTab: true,
      buttonLabelEs: 'Reservar Mesa',
      buttonLabelEn: 'Book a Table',
    }

    // Demo 3: Minimalista Café
    const site3 = createDefaultSiteConfig('cafe', 'minimal-nordic', 'Café Nómada Roasters')

    const demoClients: ClientAccount[] = [
      {
        id: 'cli_demo_mex',
        slug: 'antojitos-como-en-casa',
        domain: 'antojitoscomoencasa.com',
        githubRepo: 'yesimenutech/antojitos-como-en-casa',
        publishedUrl: '',
        lastPublishedAt: '',
        status: 'published',
        ownerUserId: users[0].id,
        assignedEmail: 'antojitos@menutech.io',
        notes: 'Ejemplo con botón de enlace directo, WhatsApp y dominio GoDaddy.',
        tags: ['Mexicana', 'Enlace Directo'],
        createdAt: now,
        updatedAt: now,
        site: site1,
      },
      {
        id: 'cli_demo_ita',
        slug: 'trattoria-bella-notte',
        domain: 'bellanotte.menutech.io',
        githubRepo: 'yesimenutech/trattoria-bella-notte',
        publishedUrl: '',
        lastPublishedAt: '',
        status: 'review',
        ownerUserId: users[0].id,
        assignedEmail: 'bellanotte@menutech.io',
        notes: 'Ejemplo usando modo nocturno y CUID/RUID de Menutech.',
        tags: ['Italiana', 'CUID/RUID'],
        createdAt: now,
        updatedAt: now,
        site: site2,
      },
      {
        id: 'cli_demo_cafe',
        slug: 'cafe-nomada-roasters',
        domain: 'cafenomada.com',
        githubRepo: 'yesimenutech/cafe-nomada-roasters',
        publishedUrl: '',
        lastPublishedAt: '',
        status: 'draft',
        ownerUserId: users[0].id,
        assignedEmail: 'hola@cafenomada.com',
        notes: 'Ejemplo minimalista para cafeterías y brunch.',
        tags: ['Cafetería', 'Enlace Directo'],
        createdAt: now,
        updatedAt: now,
        site: site3,
      },
    ]

    await db.clients.bulkAdd(demoClients)
    clients = demoClients
  }

  return { clients, users, settings }
}

/** Genera un enlace compartible con el sitio comprimido en el hash para abrirlo en cualquier PC */
export function buildShareUrl(client: ClientAccount): string {
  const payload = JSON.stringify({
    v: 1,
    client: {
      ...client,
      // Omite imágenes base64 pesadas solo si superan límites extremos, manteniendo URLs e SVG
      site: client.site,
    },
  })
  const encoded = compressToEncodedURIComponent(payload)
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}#share=${encoded}`
}

export function extractSharedClientFromHash(): ClientAccount | null {
  try {
    const hash = window.location.hash
    if (!hash.startsWith('#share=')) return null
    const raw = hash.slice('#share='.length)
    const json = decompressFromEncodedURIComponent(raw)
    if (!json) return null
    const parsed = JSON.parse(json) as { v?: number; client?: ClientAccount }
    if (!parsed.client?.site?.business?.name) return null
    return normalizeClient({
      ...parsed.client,
      id: parsed.client.id || createId('cli'),
      updatedAt: new Date().toISOString(),
    })
  } catch {
    return null
  }
}

export interface WorkspaceBackup {
  version: number
  exportedAt: string
  users: StudioUser[]
  clients: ClientAccount[]
}

export async function exportWorkspaceBackup(): Promise<WorkspaceBackup> {
  const [users, clients] = await Promise.all([
    db.users.toArray(),
    db.clients.toArray(),
  ])
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    users,
    clients: clients.map(normalizeClient),
  }
}

export async function importWorkspaceBackup(
  data: WorkspaceBackup,
): Promise<{ importedClients: number; importedUsers: number }> {
  let importedUsers = 0
  let importedClients = 0

  if (Array.isArray(data.users) && data.users.length > 0) {
    await db.users.bulkPut(data.users)
    importedUsers = data.users.length
  }

  if (Array.isArray(data.clients) && data.clients.length > 0) {
    await db.clients.bulkPut(data.clients.map(normalizeClient))
    importedClients = data.clients.length
  }

  return { importedClients, importedUsers }
}

export async function importClientsFromCsv(
  csvText: string,
  ownerUserId: string,
): Promise<ClientAccount[]> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length === 0) return []

  const startIdx = lines[0].toLowerCase().includes('nombre') ? 1 : 0
  const created: ClientAccount[] = []
  const now = new Date().toISOString()

  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''))
    const name = cols[0]
    if (!name) continue

    const phone = cols[1] || ''
    const address = cols[2] || ''
    const directUrl = cols[3] || ''
    const cuid = cols[4] || ''
    const ruid = cols[5] || ''
    const presetKey = cols[6]?.toLowerCase() || 'mexicana'

    const site = createDefaultSiteConfig(presetKey, undefined, name)
    if (phone) site.business.phone = phone
    if (address) site.business.address = address

    if (cuid) {
      site.ordering.mode = 'menutech_widget'
      site.ordering.cuid = cuid
      site.ordering.ruid = ruid
    } else if (directUrl) {
      site.ordering.mode = 'direct_url'
      site.ordering.directUrl = directUrl
    }

    if (ruid && !directUrl) {
      site.reservations.mode = 'menutech_widget'
      site.reservations.ruid = ruid
    }

    const slug = slugify(name)
    const account: ClientAccount = normalizeClient({
      id: createId('cli'),
      slug,
      domain: `${slug}.com`,
      githubRepo: `yesimenutech/${slug}`,
      publishedUrl: '',
      lastPublishedAt: '',
      status: 'draft',
      ownerUserId,
      assignedEmail: `contacto@${slug}.com`,
      notes: 'Importado desde CSV',
      tags: [site.business.cuisine, cuid ? 'CUID/RUID' : 'Enlace Directo'],
      createdAt: now,
      updatedAt: now,
      site,
    })
    created.push(account)
  }

  if (created.length > 0) {
    await db.clients.bulkPut(created)
  }
  return created
}
