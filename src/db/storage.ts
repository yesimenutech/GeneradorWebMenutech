import Dexie, { type Table } from 'dexie'
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import {
  DEFAULT_SECTIONS_ORDER,
  createDefaultSiteConfig,
  getTemplateLayoutDefaults,
  makeSvgIllustration,
} from '../data/presets'
import type {
  AppSettings,
  ClientAccount,
  SocialLink,
  StudioUser,
  TemplateId,
} from '../types/site'
import { parseClientBrief } from '../utils/clientBriefParser'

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

export function normalizeRepoFromDomain(
  domain: string,
  slug: string,
  githubOwner: string,
): string {
  const owner = (githubOwner || 'yesimenutech').trim()
  const cleanDom = (domain || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
  return `${owner}/${cleanDom || slug}`
}

export function normalizeClient(raw: ClientAccount): ClientAccount {
  const defaults = getTemplateLayoutDefaults(raw.site.templateId)
  const existingOrder = raw.site.sectionsOrder || DEFAULT_SECTIONS_ORDER
  const hasReservationForm = existingOrder.some((s) => s.id === 'reservationForm')
  const sectionsOrder = hasReservationForm
    ? existingOrder
    : [
        ...existingOrder.slice(0, Math.max(0, existingOrder.length - 1)),
        { id: 'reservationForm' as const, enabled: true },
        ...existingOrder.slice(-1),
      ]

  const legacyMotif = raw.site.theme.motifStyle as string
  const safeMotif =
    legacyMotif === 'italiana-trattoria'
      ? 'pizza-horno'
      : legacyMotif === 'urbana-moderna'
        ? 'burgers-grill'
        : legacyMotif === 'cafe-botanico'
          ? 'cafe-artisan'
          : (raw.site.theme.motifStyle ?? defaults.motifStyle)

  return {
    ...raw,
    externalClientId: raw.externalClientId ?? '',
    githubRepo:
      raw.githubRepo ?? normalizeRepoFromDomain(raw.domain, raw.slug, 'yesimenutech'),
    publishedUrl: raw.publishedUrl ?? '',
    lastPublishedAt: raw.lastPublishedAt ?? '',
    driveLinks: raw.driveLinks ?? {
      logoFolderUrl: '',
      facadeFolderUrl: '',
      dishesFolderUrl: '',
    },
    site: {
      ...raw.site,
      sectionsOrder,
      theme: {
        ...raw.site.theme,
        siteColorMode: raw.site.theme.siteColorMode ?? defaults.siteColorMode,
        accentWine: raw.site.theme.accentWine ?? '#7b1e2b',
        accentOlive: raw.site.theme.accentOlive ?? '#556b2f',
        heroLayout: raw.site.theme.heroLayout ?? defaults.heroLayout,
        navbarStyle: raw.site.theme.navbarStyle ?? defaults.navbarStyle,
        spacingScale: raw.site.theme.spacingScale ?? defaults.spacingScale,
        cardStyle: raw.site.theme.cardStyle ?? defaults.cardStyle,
        buttonStyle: raw.site.theme.buttonStyle ?? defaults.buttonStyle,
        headingScale: raw.site.theme.headingScale ?? defaults.headingScale,
        headingAnimation: raw.site.theme.headingAnimation ?? defaults.headingAnimation,
        motifStyle: safeMotif,
        imageFrameStyle: raw.site.theme.imageFrameStyle ?? defaults.imageFrameStyle,
      },
      gallery: {
        ...raw.site.gallery,
        facadeImages: raw.site.gallery.facadeImages ?? [],
      },
      reservationForm: raw.site.reservationForm ?? {
        title: 'Reserva tu Mesa o Contáctanos',
        subtitle: 'Atención Personalizada',
        description:
          'Envíanos tu solicitud de mesa o evento y te confirmaremos a la brevedad.',
        sendToWhatsApp: true,
        successMessageEs:
          '¡Solicitud recibida! Puedes confirmar por WhatsApp o te responderemos pronto.',
        successMessageEn:
          'Request received! Confirm via WhatsApp or wait for our reply.',
      },
      info: {
        ...raw.site.info,
        autoMapFromAddress: raw.site.info.autoMapFromAddress ?? true,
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

export function buildAccountFromBrief(
  rawBrief: string,
  ownerUserId: string,
  githubOwner: string,
  templateOverride?: TemplateId,
): ClientAccount {
  const parsed = parseClientBrief(rawBrief)
  const name = parsed.businessName || 'Nuevo Restaurante'
  const slug = slugify(name)
  const site = createDefaultSiteConfig(
    parsed.cuisineHint,
    templateOverride ?? 'classic-editorial',
    name,
  )

  site.siteLanguage = 'bilingual'
  site.theme.motifStyle = parsed.motifHint
  if (parsed.detectedColors.primaryColor) {
    site.theme.primaryColor = parsed.detectedColors.primaryColor
  }
  if (parsed.detectedColors.secondaryColor) {
    site.theme.secondaryColor = parsed.detectedColors.secondaryColor
  }
  if (parsed.detectedColors.backgroundColor) {
    site.theme.backgroundColor = parsed.detectedColors.backgroundColor
  }
  if (parsed.detectedColors.surfaceColor) {
    site.theme.surfaceColor = parsed.detectedColors.surfaceColor
  }
  if (parsed.detectedColors.textColor) {
    site.theme.textColor = parsed.detectedColors.textColor
  }
  if (parsed.detectedColors.accentWine) {
    site.theme.accentWine = parsed.detectedColors.accentWine
  }
  if (parsed.detectedColors.accentOlive) {
    site.theme.accentOlive = parsed.detectedColors.accentOlive
  }
  if (parsed.detectedColors.siteColorMode) {
    site.theme.siteColorMode = parsed.detectedColors.siteColorMode
  }
  site.theme.paletteId = 'custom'

  // Regenerar logo/hero con los colores detectados del cliente
  site.business.logo.url = makeSvgIllustration(
    name,
    site.business.cuisine,
    site.theme.primaryColor,
    site.theme.secondaryColor,
    site.theme.accentWine,
    'logo',
  )
  site.hero.backgroundImage.url = makeSvgIllustration(
    name,
    site.business.tagline,
    site.theme.primaryColor,
    site.theme.secondaryColor,
    site.theme.accentWine,
    'hero',
  )

  if (parsed.phone) {
    site.business.phone = parsed.phone
    const digits = parsed.phone.replace(/\D/g, '')
    if (digits.length >= 10) {
      site.business.whatsapp = digits.length === 10 ? `1${digits}` : digits
    }
  }
  if (parsed.email) site.business.email = parsed.email
  if (parsed.address) {
    site.business.address = parsed.address
    site.business.cityStateZip = ''
    site.business.mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(parsed.address)}`
  }

  if (parsed.mission || parsed.vision) {
    const parts = [parsed.mission, parsed.vision ? `Visión: ${parsed.vision}` : ''].filter(Boolean)
    site.about.paragraphs = parts.join('\n')
  }

  if (parsed.orderingUrl) {
    site.ordering.mode = 'direct_url'
    site.ordering.directUrl = parsed.orderingUrl
    site.ordering.cuid = parsed.cuid
    site.ordering.ruid = parsed.ruid
  } else if (parsed.cuid) {
    site.ordering.mode = 'menutech_widget'
    site.ordering.cuid = parsed.cuid
    site.ordering.ruid = parsed.ruid
  }

  if (!parsed.hasPromo) {
    site.sectionsOrder = site.sectionsOrder.map((s) =>
      s.id === 'promo' ? { ...s, enabled: false } : s,
    )
  }

  const socials: SocialLink[] = []
  if (parsed.facebook) socials.push({ id: createId('soc'), platform: 'facebook', url: parsed.facebook })
  if (parsed.instagram) socials.push({ id: createId('soc'), platform: 'instagram', url: parsed.instagram })
  if (parsed.tiktok) socials.push({ id: createId('soc'), platform: 'tiktok', url: parsed.tiktok })
  if (parsed.googleReviewsUrl) {
    socials.push({ id: createId('soc'), platform: 'google_reviews', url: parsed.googleReviewsUrl })
    site.testimonials.googleReviewsUrl = parsed.googleReviewsUrl
  }
  if (socials.length > 0) site.socials = socials

  const domain = parsed.domain || `${slug}.online`
  site.seo.canonicalUrl = `https://${domain}/`
  site.seo.metaTitle = `${name} | ${site.business.cuisine} — Ordena Online`
  site.seo.metaDescription = `${name}: ${site.about.paragraphs.slice(0, 120)}`

  const now = new Date().toISOString()
  return normalizeClient({
    id: createId('cli'),
    externalClientId: parsed.externalClientId,
    slug,
    domain,
    githubRepo: normalizeRepoFromDomain(domain, slug, githubOwner),
    publishedUrl: '',
    lastPublishedAt: '',
    status: 'draft',
    ownerUserId,
    assignedEmail: parsed.email || `contacto@${slug}.com`,
    notes: parsed.notes || 'Generado desde ficha del cliente',
    driveLinks: {
      logoFolderUrl: parsed.logoFolderUrl,
      facadeFolderUrl: parsed.facadeFolderUrl,
      dishesFolderUrl: parsed.dishesFolderUrl,
    },
    tags: [
      site.business.cuisine,
      parsed.externalClientId ? `ID ${parsed.externalClientId}` : 'Brief',
      parsed.cuid ? 'Ordering + UID' : 'Enlace Directo',
    ],
    createdAt: now,
    updatedAt: now,
    site,
  })
}

const LA_KONGA_SEED_BRIEF = `47631 La Konga Mexican Bar and Grill
DOMINIO: lakongamexicanbarandgrill.online
https://www.lakongamexicanbarandgrill.online/ordering/restaurant/menu?company_uid=d988b16d-7b9a-4e30-9247-cec7d0206518&restaurant_uid=af451b37-f502-45c6-abab-fcc42c5de693&facebook=true
lakongamex@menutech.xyz
COLORES: Color principal Negro profundo
Color secundario Dorado champagne
Fondo principal Marfil cálido
Color de apoyo 1: Vino mexicano
Color de apoyo 2: Verde olivo
Nota: La idea es que LA KONGA proyecte un restaurante con personalidad, elegancia y ambiente mexicano, sin perder ese estilo premium que transmite su logo.
DIRECCIÓN: N6433 5th Ave, Plainfield, WI 54966, United States
TELÉFONO: 715-335-4600
MISIÓN: Brindar una experiencia auténtica de cocina mexicana, ofreciendo platillos frescos, sabor tradicional y un ambiente cálido y familiar donde cada visita se convierta en un momento para disfrutar y compartir.
VISIÓN: Ser el restaurante mexicano favorito de nuestra comunidad, reconocido por nuestra calidad, hospitalidad y por crear experiencias que hagan que nuestros clientes siempre quieran volver.
PROMOCIÓN: NA
FACEBOOK: https://www.facebook.com/p/La-Konga-Bar-Grill-61581948719423/
INSTAGRAM: https://www.instagram.com/lakonga_bargrill/
TIKTOK: NA
LOGO: https://drive.google.com/drive/u/0/folders/1G9jie-4txegcmn-z30eYujGF31fEc_U-
FACHADA: https://drive.google.com/drive/u/0/folders/1yNdU5zlZJTUyQoMrJNv5fPYfwfd884Zk
PLATILLOS: https://drive.google.com/drive/u/0/folders/1UZjnLGif2tu_s_FuKw7ubuxrxed2Mv8R`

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

    // Demo 1: La Konga Mexican Bar and Grill (ficha real completa!)
    const konga = buildAccountFromBrief(
      LA_KONGA_SEED_BRIEF,
      users[0].id,
      settings.githubOwner,
      'classic-editorial',
    )
    konga.id = 'cli_demo_konga'
    konga.status = 'published'

    // Demo 2: Trattoria Bella Notte (Dark Luxe + Widget CUID/RUID)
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

    const demoClients: ClientAccount[] = [
      konga,
      normalizeClient({
        id: 'cli_demo_ita',
        externalClientId: '47632',
        slug: 'trattoria-bella-notte',
        domain: 'bellanotte.menutech.xyz',
        githubRepo: 'yesimenutech/bellanotte.menutech.xyz',
        publishedUrl: '',
        lastPublishedAt: '',
        status: 'review',
        ownerUserId: users[0].id,
        assignedEmail: 'bellanotte@menutech.xyz',
        notes: 'Ejemplo Noir & Champagne usando widget CUID/RUID.',
        driveLinks: { logoFolderUrl: '', facadeFolderUrl: '', dishesFolderUrl: '' },
        tags: ['Italiana', 'ID 47632', 'CUID/RUID'],
        createdAt: now,
        updatedAt: now,
        site: site2,
      }),
    ]

    await db.clients.bulkAdd(demoClients)
    clients = demoClients
  }

  return { clients, users, settings }
}

export function buildShareUrl(client: ClientAccount): string {
  const payload = JSON.stringify({
    v: 1,
    client: {
      ...client,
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
    const domain = `${slug}.online`
    const account: ClientAccount = normalizeClient({
      id: createId('cli'),
      externalClientId: '',
      slug,
      domain,
      githubRepo: normalizeRepoFromDomain(domain, slug, 'yesimenutech'),
      publishedUrl: '',
      lastPublishedAt: '',
      status: 'draft',
      ownerUserId,
      assignedEmail: `contacto@${slug}.com`,
      notes: 'Importado desde CSV',
      driveLinks: { logoFolderUrl: '', facadeFolderUrl: '', dishesFolderUrl: '' },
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
