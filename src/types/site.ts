export type TemplateId =
  | 'classic-editorial'
  | 'dark-luxe'
  | 'vibrant-street'
  | 'minimal-nordic'
  | 'fine-split'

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
  | 'reservationForm'
  | 'info'

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'whatsapp'
  | 'youtube'
  | 'x'
  | 'google_reviews'
  | 'web'

export type MotifStyle =
  | 'tacos-cantina'
  | 'mexicana-artesanal'
  | 'elegante-bistro'
  | 'pizza-horno'
  | 'cafe-artisan'
  | 'mariscos-costa'
  | 'sushi-zen'
  | 'burgers-grill'

export type HeadingAnimation =
  | 'none'
  | 'fade-up'
  | 'shimmer-gold'
  | 'neon-glow'
  | 'stamp-reveal'
  | 'letter-breathe'

export type ImageFrameStyle = 'clean' | 'arched' | 'editorial-border' | 'organic'

export interface MediaAsset {
  id: string
  url: string
  alt: string
  width?: number
  height?: number
  sizeKb?: number
  category?: 'platillo' | 'fachada' | 'general'
}

export interface SectionConfigItem {
  id: SectionKey
  enabled: boolean
}

export interface MenuHighlightItem {
  id: string
  category?: string
  name: string
  nameEn?: string
  price: string
  description: string
  descriptionEn?: string
  badge?: string
  image?: MediaAsset
}

export interface PromoCard {
  id: string
  badge: string
  badgeEn?: string
  title: string
  titleEn?: string
  subtitle: string
  subtitleEn?: string
}

export interface TestimonialItem {
  id: string
  author: string
  rating: number
  quote: string
  quoteEn?: string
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

export type HeroLayout = 'centered' | 'split' | 'compact'
export type NavbarStyle = 'glass' | 'solid' | 'transparent'
export type SpacingScale = 'compact' | 'normal' | 'airy'
export type CardStyle = 'bordered' | 'shadow' | 'elevated'
export type ButtonStyle = 'solid' | 'outline' | 'gradient'
export type HeadingScale = 'normal' | 'large' | 'impact'

export interface SiteTheme {
  paletteId: string
  siteColorMode: 'light' | 'dark'
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
  accentWine: string
  accentOlive: string
  heroOverlayOpacity: number
  fontPairId: string
  borderRadius: 'sharp' | 'rounded' | 'pill'
  heroLayout: HeroLayout
  navbarStyle: NavbarStyle
  spacingScale: SpacingScale
  cardStyle: CardStyle
  buttonStyle: ButtonStyle
  headingScale: HeadingScale
  headingAnimation: HeadingAnimation
  motifStyle: MotifStyle
  imageFrameStyle: ImageFrameStyle
}

export interface BusinessInfo {
  name: string
  tagline: string
  taglineEn?: string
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

export interface DriveLinks {
  logoFolderUrl: string
  facadeFolderUrl: string
  dishesFolderUrl: string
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
    eyebrowEn?: string
    headline: string
    headlineEn?: string
    subheadline: string
    subheadlineEn?: string
    showAddress: boolean
    showHoursBadge: boolean
  }
  about: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    paragraphs: string
    paragraphsEn?: string
    vision?: string
    visionEn?: string
    images: MediaAsset[]
  }
  menuHighlights: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    items: MenuHighlightItem[]
  }
  promo: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    description: string
    descriptionEn?: string
    cards: PromoCard[]
    images: MediaAsset[]
  }
  gallery: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    facadeImages: MediaAsset[]
    images: MediaAsset[]
  }
  catering: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    paragraphs: string
    paragraphsEn?: string
    ctaLabel: string
    ctaLabelEn?: string
    ctaUrl: string
    image: MediaAsset
  }
  delivery: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    paragraphs: string
    paragraphsEn?: string
    badges: string[]
    image: MediaAsset
  }
  testimonials: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    googleReviewsUrl?: string
    items: TestimonialItem[]
  }
  reservationForm: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    description: string
    descriptionEn?: string
    sendToWhatsApp: boolean
    successMessageEs: string
    successMessageEn: string
  }
  info: {
    title: string
    titleEn?: string
    subtitle: string
    subtitleEn?: string
    showMapEmbed: boolean
    autoMapFromAddress: boolean
    mapEmbedUrl: string
    extraNote: string
    extraNoteEn?: string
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
  externalClientId: string
  slug: string
  domain: string
  githubRepo: string
  publishedUrl: string
  lastPublishedAt: string
  status: AccountStatus
  ownerUserId: string
  assignedEmail: string
  notes: string
  driveLinks: DriveLinks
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
  uiTheme: 'light' | 'dark'
  cloudinaryCloudName: string
  cloudinaryUploadPreset: string
  githubToken: string
  githubOwner: string
  defaultTemplateId: TemplateId
}

export interface AuditIssue {
  id: string
  severity: 'error' | 'warning' | 'pass'
  category: 'SEO' | 'Rendimiento' | 'Accesibilidad' | 'Conversión'
  message: string
  targetTab: 'design' | 'business' | 'sections' | 'publish'
}

export interface AuditResult {
  score: number
  issues: AuditIssue[]
}
