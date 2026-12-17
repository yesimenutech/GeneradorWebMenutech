export type TemplateId =
  | 'classic-editorial'
  | 'dark-luxe'
  | 'vibrant-street'
  | 'minimal-nordic'

export type SiteLanguage = 'es' | 'en' | 'bilingual'

export type AccountStatus = 'draft' | 'review' | 'published' | 'archived'

export type UserRole = 'admin' | 'editor' | 'cliente'

export type IntegrationMode = 'menutech_widget' | 'direct_url' | 'none'

export type SectionKey =
  | 'hero'
  | 'about'
  | 'menuHighlights'
  | 'promo'
  | 'gallery'
  | 'catering'
  | 'delivery'
  | 'testimonials'
  | 'info'

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'whatsapp'
  | 'youtube'
  | 'x'
  | 'web'

export interface MediaAsset {
  id: string
  url: string
  alt: string
  width?: number
  height?: number
  sizeKb?: number
}

export interface SectionConfigItem {
  id: SectionKey
  enabled: boolean
}

export interface MenuHighlightItem {
  id: string
  name: string
  price: string
  description: string
  badge?: string
  image?: MediaAsset
}

export interface PromoCard {
  id: string
  badge: string
  title: string
  subtitle: string
}

export interface TestimonialItem {
  id: string
  author: string
  rating: number
  quote: string
  source: string
}

export interface SocialLink {
  id: string
  platform: SocialPlatform
  url: string
}

export interface ExtraOrderLink {
  id: string
  label: string
  url: string
}

export interface SiteTheme {
  paletteId: string
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
  heroOverlayOpacity: number
  fontPairId: string
  borderRadius: 'sharp' | 'rounded' | 'pill'
}

export interface BusinessInfo {
  name: string
  tagline: string
  cuisine: string
  priceRange: '$' | '$$' | '$$$' | '$$$$'
  phone: string
  email: string
  whatsapp: string
  address: string
  cityStateZip: string
  mapsUrl: string
  openingHours: string
  logo: MediaAsset
  faviconUrl: string
}

export interface OrderConfig {
  mode: IntegrationMode
  cuid: string
  ruid: string
  directUrl: string
  openInNewTab: boolean
  buttonLabelEs: string
  buttonLabelEn: string
  extraLinks: ExtraOrderLink[]
}

export interface ReservationConfig {
  mode: IntegrationMode
  ruid: string
  directUrl: string
  openInNewTab: boolean
  buttonLabelEs: string
  buttonLabelEn: string
}

export interface SiteConfig {
  templateId: TemplateId
  siteLanguage: SiteLanguage
  theme: SiteTheme
  business: BusinessInfo
  ordering: OrderConfig
  reservations: ReservationConfig
  whatsappFloating: {
    enabled: boolean
    prefilledMessage: string
  }
  sectionsOrder: SectionConfigItem[]
  hero: {
    backgroundImage: MediaAsset
    eyebrow: string
    headline: string
    subheadline: string
    showAddress: boolean
    showHoursBadge: boolean
  }
  about: {
    title: string
    subtitle: string
    paragraphs: string
    images: MediaAsset[]
  }
  menuHighlights: {
    title: string
    subtitle: string
    items: MenuHighlightItem[]
  }
  promo: {
    title: string
    subtitle: string
    description: string
    cards: PromoCard[]
    images: MediaAsset[]
  }
  gallery: {
    title: string
    subtitle: string
    images: MediaAsset[]
  }
  catering: {
    title: string
    subtitle: string
    paragraphs: string
    ctaLabel: string
    ctaUrl: string
    image: MediaAsset
  }
  delivery: {
    title: string
    subtitle: string
    paragraphs: string
    badges: string[]
    image: MediaAsset
  }
  testimonials: {
    title: string
    subtitle: string
    items: TestimonialItem[]
  }
  info: {
    title: string
    subtitle: string
    showMapEmbed: boolean
    mapEmbedUrl: string
    extraNote: string
  }
  socials: SocialLink[]
  seo: {
    metaTitle: string
    metaDescription: string
    canonicalUrl: string
    ogImageUrl: string
    keywords: string
    enableSchemaJsonLd: boolean
    customHeadCode: string
  }
}

export interface ClientAccount {
  id: string
  slug: string
  domain: string
  status: AccountStatus
  ownerUserId: string
  assignedEmail: string
  notes: string
  tags: string[]
  createdAt: string
  updatedAt: string
  site: SiteConfig
}

export interface StudioUser {
  id: string
  name: string
  email: string
  role: UserRole
  company: string
  accessKey: string
  active: boolean
  notes: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  id: 'global'
  activeOperatorId: string
  cloudinaryCloudName: string
  cloudinaryUploadPreset: string
  defaultTemplateId: TemplateId
}

export interface AuditIssue {
  id: string
  severity: 'error' | 'warning' | 'pass'
  category: 'SEO' | 'Rendimiento' | 'Accesibilidad' | 'Conversión'
  message: string
  targetTab: 'design' | 'sections' | 'business' | 'content' | 'seo'
}

export interface AuditResult {
  score: number
  issues: AuditIssue[]
}
