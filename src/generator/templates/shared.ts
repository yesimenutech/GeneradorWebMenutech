import { FONT_PAIRS } from '../../data/presets'
import type { MediaAsset, MotifStyle, SiteConfig, SocialPlatform } from '../../types/site'

export function escHtml(str: string | undefined | null): string {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function safeUrl(url: string | undefined | null, fallback = '#'): string {
  const val = (url || '').trim()
  if (!val) return fallback
  if (
    val.startsWith('https://') ||
    val.startsWith('http://') ||
    val.startsWith('mailto:') ||
    val.startsWith('tel:') ||
    val.startsWith('data:image/') ||
    val.startsWith('#') ||
    val.startsWith('/') ||
    val.startsWith('./') ||
    val.startsWith('assets/')
  ) {
    return val
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(val)) {
    return `https://${val}`
  }
  return fallback
}

export function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return false
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance < 0.45
}

export function getFontPair(fontPairId: string) {
  return FONT_PAIRS.find((f) => f.id === fontPairId) ?? FONT_PAIRS[0]
}

export function buildFaviconDataUri(site: SiteConfig): string {
  if (site.business.faviconUrl.trim()) {
    return safeUrl(site.business.faviconUrl)
  }
  const initial = escHtml((site.business.name.trim()[0] || 'M').toUpperCase())
  const bg = site.theme.secondaryColor || '#111318'
  const fg = site.theme.primaryColor || '#c9a24b'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${bg}"/><circle cx="32" cy="32" r="25" fill="none" stroke="${fg}" stroke-width="2"/><text x="32" y="43" text-anchor="middle" fill="${fg}" font-family="serif" font-size="34" font-weight="700">${initial}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function renderMotifDivider(motif: MotifStyle): string {
  switch (motif) {
    case 'tacos-cantina':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="112" height="32" viewBox="0 0 112 32" fill="none"><path d="M12 18c4-5 10-5 14 0" stroke="var(--olive)" stroke-width="1.6" stroke-linecap="round"/><path d="M86 18c4-5 10-5 14 0" stroke="var(--olive)" stroke-width="1.6" stroke-linecap="round"/><path d="M36 22C36 12.5 45 6 56 6C67 6 76 12.5 76 22Z" fill="var(--primary)" fill-opacity="0.22" stroke="var(--primary)" stroke-width="1.8" stroke-linejoin="round"/><path d="M40 20c5-3 10 2 16-1c5-3 11 2 16-1" stroke="var(--olive)" stroke-width="1.8" stroke-linecap="round"/><circle cx="48" cy="14" r="2" fill="var(--wine)"/><circle cx="57" cy="12" r="2" fill="var(--wine)"/><circle cx="64" cy="15" r="1.8" fill="var(--wine)"/><path d="M81 10c2.5 0 4.5 2.5 3.5 5.5c-.8 2.2-3 3.8-4.5 4.5c.8-2.2 0-4.2-.5-5.5c-.5-1.6 0-4.5 1.5-4.5z" fill="var(--wine)"/></svg><span class="motif-line"></span></div>`
    case 'mexicana-artesanal':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="84" height="20" viewBox="0 0 84 20" fill="none"><polygon points="42,2 50,10 42,18 34,10" stroke="var(--primary)" stroke-width="1.6" fill="var(--wine)" fill-opacity="0.25"/><polygon points="20,6 24,10 20,14 16,10" fill="var(--olive)"/><polygon points="64,6 68,10 64,14 60,10" fill="var(--olive)"/><circle cx="42" cy="10" r="2.2" fill="var(--primary)"/></svg><span class="motif-line"></span></div>`
    case 'pizza-horno':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="88" height="28" viewBox="0 0 88 28" fill="none"><path d="M44 4L58 23C50 26 38 26 30 23L44 4Z" fill="var(--primary)" fill-opacity="0.22" stroke="var(--primary)" stroke-width="1.7" stroke-linejoin="round"/><circle cx="44" cy="15" r="2.1" fill="var(--wine)"/><circle cx="40" cy="20" r="1.8" fill="var(--wine)"/><circle cx="49" cy="19" r="1.8" fill="var(--olive)"/><path d="M16 15c6-5 10-5 14 0M58 15c4-5 8-5 14 0" stroke="var(--olive)" stroke-width="1.5" stroke-linecap="round"/></svg><span class="motif-line"></span></div>`
    case 'cafe-artisan':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="78" height="28" viewBox="0 0 78 28" fill="none" stroke="var(--primary)" stroke-width="1.6" stroke-linecap="round"><path d="M29 12h18v7a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7v-7z" fill="var(--primary)" fill-opacity="0.16"/><path d="M47 14h3a3 3 0 0 1 0 6h-3"/><path d="M35 8c0-2 2-3 2-5M41 8c0-2 2-3 2-5"/></svg><span class="motif-line"></span></div>`
    case 'mariscos-costa':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="88" height="24" viewBox="0 0 88 24" fill="none" stroke="var(--primary)" stroke-width="1.7" stroke-linecap="round"><path d="M14 14c5-5 10-5 15 0s10 5 15 0s10-5 15 0s10 5 15 0"/><circle cx="44" cy="7" r="2.5" fill="var(--wine)" stroke="none"/></svg><span class="motif-line"></span></div>`
    case 'sushi-zen':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="76" height="26" viewBox="0 0 76 26" fill="none" stroke="var(--primary)" stroke-width="1.7" stroke-linecap="round"><path d="M20 7h36M24 12h28M29 12v11M47 12v11"/><circle cx="38" cy="17" r="3" fill="var(--wine)" stroke="none"/></svg><span class="motif-line"></span></div>`
    case 'burgers-grill':
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="76" height="26" viewBox="0 0 76 26" fill="none"><path d="M38 4c3 4 7 7 7 12a7 7 0 1 1-14 0c0-3.5 2-6.5 4-8.5c0 2.5 1.5 3.5 3 3.5c0-3 0-5 0-7z" fill="var(--primary)" fill-opacity="0.25" stroke="var(--primary)" stroke-width="1.6"/></svg><span class="motif-line"></span></div>`
    default:
      return `<div class="motif-divider" aria-hidden="true"><span class="motif-line"></span><svg width="52" height="16" viewBox="0 0 52 16" fill="none"><path d="M26 2L32 8L26 14L20 8Z" stroke="var(--primary)" stroke-width="1.4"/><circle cx="10" cy="8" r="2" fill="var(--primary)"/><circle cx="42" cy="8" r="2" fill="var(--primary)"/></svg><span class="motif-line"></span></div>`
  }
}

export function renderUiIcon(
  kind: 'pin' | 'clock' | 'phone' | 'menu' | 'star' | 'close' | 'calendar' | 'utensils',
): string {
  switch (kind) {
    case 'pin':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
    case 'clock':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
    case 'phone':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
    case 'menu':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
    case 'star':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    case 'close':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
    case 'calendar':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    case 'utensils':
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>'
  }
}

export function renderSocialIcon(platform: SocialPlatform): string {
  switch (platform) {
    case 'instagram':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>'
    case 'facebook':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'
    case 'tiktok':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.93a8.18 8.18 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.36z"/></svg>'
    case 'whatsapp':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
    case 'youtube':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>'
    case 'google_reviews':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    case 'x':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>'
    default:
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  }
}

export function renderImg(
  asset: MediaAsset | undefined,
  className: string,
  eager = false,
): string {
  if (!asset?.url) return ''
  const w = asset.width ? ` width="${asset.width}"` : ''
  const h = asset.height ? ` height="${asset.height}"` : ''
  const loading = eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'
  return `<img src="${escHtml(safeUrl(asset.url))}" alt="${escHtml(asset.alt || 'Imagen del restaurante')}" class="${escHtml(className)}"${w}${h} ${loading} />`
}

export function getBilingualAttr(esText: string, enText: string, site: SiteConfig): string {
  if (site.siteLanguage !== 'bilingual') return ''
  return ` data-es="${escHtml(esText)}" data-en="${escHtml(enText)}"`
}

export function pickText(esText: string, enText: string, site: SiteConfig): string {
  return site.siteLanguage === 'en' ? enText : esText
}

export function renderOrderCta(site: SiteConfig, className = 'btn btn-primary'): string {
  const { ordering } = site
  if (ordering.mode === 'none') return ''

  const esLabel = ordering.buttonLabelEs || 'Ordenar Online'
  const enLabel = ordering.buttonLabelEn || 'Order Online'
  const label = pickText(esLabel, enLabel, site)
  const bi = getBilingualAttr(esLabel, enLabel, site)

  if (ordering.mode === 'menutech_widget') {
    if (!ordering.cuid.trim()) return ''
    const ruidAttr = ordering.ruid.trim()
      ? ` data-glf-ruid="${escHtml(ordering.ruid.trim())}"`
      : ''
    return `<span class="glf-button ${escHtml(className)}" data-glf-cuid="${escHtml(ordering.cuid.trim())}"${ruidAttr}${bi} role="button" tabindex="0">${escHtml(label)}</span>`
  }

  const href = safeUrl(ordering.directUrl, '')
  if (!href) return ''
  const target = ordering.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''
  return `<a class="${escHtml(className)}" href="${escHtml(href)}"${target}${bi}>${escHtml(label)}</a>`
}

export function renderReservationCta(site: SiteConfig, className = 'btn btn-secondary'): string {
  const { reservations, ordering } = site
  if (reservations.mode === 'none') return ''

  const esLabel = reservations.buttonLabelEs || 'Reservar Mesa'
  const enLabel = reservations.buttonLabelEn || 'Book a Table'
  const label = pickText(esLabel, enLabel, site)
  const bi = getBilingualAttr(esLabel, enLabel, site)

  if (reservations.mode === 'menutech_widget') {
    const ruid = reservations.ruid.trim() || ordering.ruid.trim()
    const cuid = ordering.cuid.trim()
    if (!ruid && !cuid) return ''
    const cuidAttr = cuid ? ` data-glf-cuid="${escHtml(cuid)}"` : ''
    const ruidAttr = ruid ? ` data-glf-ruid="${escHtml(ruid)}"` : ''
    return `<span class="glf-button reservation ${escHtml(className)}"${cuidAttr}${ruidAttr} data-glf-reservation="true"${bi} role="button" tabindex="0">${escHtml(label)}</span>`
  }

  const href = safeUrl(reservations.directUrl, '')
  if (!href) return ''
  const target =
    reservations.openInNewTab && !href.startsWith('#')
      ? ' target="_blank" rel="noopener noreferrer"'
      : ''
  return `<a class="${escHtml(className)}" href="${escHtml(href)}"${target}${bi}>${escHtml(label)}</a>`
}

export function needsMenutechWidgetScript(site: SiteConfig): boolean {
  return (
    (site.ordering.mode === 'menutech_widget' && Boolean(site.ordering.cuid.trim())) ||
    (site.reservations.mode === 'menutech_widget' &&
      Boolean(site.reservations.ruid.trim() || site.ordering.ruid.trim()))
  )
}

export function buildJsonLd(site: SiteConfig): string {
  if (!site.seo.enableSchemaJsonLd) return ''
  const orderUrl =
    site.ordering.mode === 'direct_url' && site.ordering.directUrl.trim()
      ? safeUrl(site.ordering.directUrl)
      : undefined

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: site.business.name,
    description: site.seo.metaDescription || site.hero.subheadline,
    servesCuisine: site.business.cuisine,
    priceRange: site.business.priceRange,
    telephone: site.business.phone || undefined,
    email: site.business.email || undefined,
    url: site.seo.canonicalUrl || undefined,
    address: site.business.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: site.business.address,
          addressLocality: site.business.cityStateZip,
        }
      : undefined,
    openingHours: site.business.openingHours
      ? site.business.openingHours.split(/\r?\n/).filter(Boolean)
      : undefined,
    sameAs: site.socials
      .map((s) => safeUrl(s.url, ''))
      .filter((u) => u && u !== '#'),
    potentialAction: orderUrl
      ? {
          '@type': 'OrderAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: orderUrl,
            actionPlatform: [
              'http://schema.org/DesktopWebPlatform',
              'http://schema.org/MobileWebPlatform',
            ],
          },
        }
      : undefined,
  }

  return `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
}

export function buildSharedCss(site: SiteConfig): string {
  const font = getFontPair(site.theme.fontPairId)
  const isDarkSite =
    site.theme.siteColorMode === 'dark' ||
    (site.templateId === 'dark-luxe' && site.theme.siteColorMode !== 'light')

  const bg = isDarkSite
    ? isDarkColor(site.theme.backgroundColor)
      ? site.theme.backgroundColor
      : '#0e1015'
    : isDarkColor(site.theme.backgroundColor)
      ? '#fbf7ef'
      : site.theme.backgroundColor

  const surface = isDarkSite
    ? isDarkColor(site.theme.surfaceColor)
      ? site.theme.surfaceColor
      : '#161922'
    : isDarkColor(site.theme.surfaceColor)
      ? '#ffffff'
      : site.theme.surfaceColor

  const text = isDarkSite
    ? isDarkColor(site.theme.textColor)
      ? '#f3efe6'
      : site.theme.textColor
    : isDarkColor(site.theme.textColor)
      ? site.theme.textColor
      : '#18181b'

  const wine = site.theme.accentWine || '#7b1e2b'
  const olive = site.theme.accentOlive || '#556b2f'
  const muted = isDarkSite ? 'rgba(243,239,230,0.74)' : 'rgba(24,24,27,0.72)'
  const border = isDarkSite ? 'rgba(255,255,255,0.12)' : 'rgba(24,24,27,0.10)'

  const radius =
    site.theme.borderRadius === 'sharp'
      ? '4px'
      : site.theme.borderRadius === 'pill'
        ? '24px'
        : '14px'
  const btnRadius =
    site.theme.borderRadius === 'sharp'
      ? '4px'
      : site.theme.borderRadius === 'pill'
        ? '9999px'
        : '10px'

  const sectionPad =
    site.theme.spacingScale === 'compact'
      ? 'clamp(2.4rem, 4.5vw, 3.6rem) 0'
      : site.theme.spacingScale === 'airy'
        ? 'clamp(4.4rem, 7.5vw, 6.8rem) 0'
        : 'clamp(3.4rem, 6vw, 5.4rem) 0'

  const h1Size =
    site.theme.headingScale === 'impact'
      ? 'clamp(2.7rem, 6.2vw, 4.8rem)'
      : site.theme.headingScale === 'large'
        ? 'clamp(2.35rem, 5.2vw, 4.2rem)'
        : 'clamp(2.05rem, 4.2vw, 3.3rem)'

  const cardShadow =
    site.theme.cardStyle === 'elevated'
      ? '0 24px 48px -22px rgba(0,0,0,0.26)'
      : site.theme.cardStyle === 'shadow'
        ? '0 10px 28px -18px rgba(0,0,0,0.20)'
        : 'none'

  const primaryBtnBg =
    site.theme.buttonStyle === 'gradient'
      ? 'linear-gradient(135deg, var(--primary), var(--wine))'
      : site.theme.buttonStyle === 'outline'
        ? 'transparent'
        : 'var(--primary)'
  const primaryBtnColor =
    site.theme.buttonStyle === 'outline'
      ? 'var(--primary)'
      : isDarkColor(site.theme.primaryColor)
        ? '#ffffff'
        : '#111318'
  const primaryBtnBorder =
    site.theme.buttonStyle === 'outline' ? 'var(--primary)' : 'transparent'

  const navBg =
    site.theme.navbarStyle === 'solid'
      ? 'var(--surface)'
      : site.theme.navbarStyle === 'transparent'
        ? 'rgba(12,14,19,0.52)'
        : isDarkSite
          ? 'rgba(14,16,21,0.88)'
          : 'rgba(251,247,239,0.90)'
  const navText =
    site.theme.navbarStyle === 'transparent' ? '#ffffff' : 'var(--text)'

  const heroMinH =
    site.theme.heroLayout === 'compact'
      ? '62vh'
      : site.templateId === 'vibrant-street'
        ? '78vh'
        : '86vh'

  const frameCss =
    site.theme.imageFrameStyle === 'arched'
      ? 'border-radius: 260px 260px 14px 14px;'
      : site.theme.imageFrameStyle === 'organic'
        ? 'border-radius: 32px 8px 32px 8px;'
        : site.theme.imageFrameStyle === 'editorial-border'
          ? 'border-radius: var(--radius); box-shadow: 12px 12px 0 -2px var(--bg), 12px 12px 0 0 var(--primary);'
          : 'border-radius: var(--radius);'

  const altTexture = isDarkSite
    ? 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)'
    : 'radial-gradient(rgba(0,0,0,0.035) 1px, transparent 0)'

  const anim = site.theme.headingAnimation || 'fade-up'
  const heroAnimCss =
    anim === 'shimmer-gold'
      ? `.hero h1 { background: linear-gradient(105deg, #ffffff 18%, var(--primary) 48%, #ffffff 78%); background-size: 220% auto; -webkit-background-clip: text; background-clip: text; color: transparent; animation: mtShimmer 4.5s linear infinite; }`
      : anim === 'neon-glow'
        ? `.hero h1 { text-shadow: 0 0 20px color-mix(in srgb, var(--primary) 68%, transparent), 0 4px 14px rgba(0,0,0,0.5); animation: mtGlow 3s ease-in-out infinite alternate; }`
        : anim === 'stamp-reveal'
          ? `.hero h1 { animation: mtStamp 0.85s cubic-bezier(0.22, 1, 0.36, 1) both; }`
          : anim === 'letter-breathe'
            ? `.hero h1 { animation: mtBreathe 5.5s ease-in-out infinite; }`
            : anim === 'fade-up'
              ? `.hero h1 { animation: mtFadeUp 0.9s ease-out both; }`
              : ''

  return `
:root {
  --primary: ${site.theme.primaryColor};
  --secondary: ${site.theme.secondaryColor};
  --bg: ${bg};
  --surface: ${surface};
  --text: ${text};
  --wine: ${wine};
  --olive: ${olive};
  --muted: ${muted};
  --border: ${border};
  --radius: ${radius};
  --btn-radius: ${btnRadius};
  --font-heading: ${font.headingFont};
  --font-body: ${font.bodyFont};
  --overlay: ${site.theme.heroOverlayOpacity ?? 0.56};
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-body);
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; height: auto; display: block; }
a { color: inherit; text-decoration: none; }
h1, h2, h3, h4 { font-family: var(--font-heading); line-height: 1.08; letter-spacing: -0.02em; margin: 0 0 0.65rem; }
p { margin: 0 0 1rem; color: var(--muted); }
.container { width: min(1180px, 92%); margin: 0 auto; }
.section { padding: ${sectionPad}; position: relative; }
.section-alt {
  background-color: ${isDarkSite ? 'rgba(255,255,255,0.028)' : 'rgba(17,19,24,0.028)'};
  background-image: ${altTexture};
  background-size: 24px 24px;
}
.eyebrow {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--wine);
  margin-bottom: 0.55rem;
}
${isDarkSite ? '.eyebrow { color: var(--primary); }' : ''}
.section-head { text-align: center; max-width: 700px; margin: 0 auto 2.6rem; }
.section-head h2 { font-size: clamp(1.95rem, 3.8vw, 3rem); color: var(--text); }
.motif-divider {
  display: flex; align-items: center; justify-content: center; gap: 0.9rem;
  margin: 0.9rem auto 1.1rem; max-width: 280px;
}
.motif-line { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--primary), transparent); }
.top-ribbon {
  background: var(--secondary);
  color: #f8f5ef;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.48rem 1rem;
  text-align: center;
  border-bottom: 2px solid var(--primary);
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.92rem 1.8rem;
  border-radius: var(--btn-radius);
  font-weight: 700;
  font-size: 0.94rem;
  letter-spacing: 0.02em;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  text-align: center;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 14px 26px -12px rgba(0,0,0,0.35); }
.btn-primary { background: ${primaryBtnBg}; color: ${primaryBtnColor}; border-color: ${primaryBtnBorder}; }
.btn-primary:hover { background: var(--primary); color: #111318; }
.btn-secondary {
  background: ${isDarkSite ? 'rgba(255,255,255,0.12)' : 'var(--wine)'};
  color: #ffffff;
  border-color: ${isDarkSite ? 'rgba(255,255,255,0.25)' : 'transparent'};
}
.btn-outline { background: transparent; color: var(--text); border-color: var(--border); }
.btn-outline:hover { border-color: var(--primary); color: var(--primary); }
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: ${navBg};
  color: ${navText};
  border-bottom: 1px solid ${site.theme.navbarStyle === 'transparent' ? 'rgba(255,255,255,0.14)' : 'var(--border)'};
}
.nav-inner {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.8rem 0;
}
.brand-wrap { display: inline-flex; align-items: center; gap: 0.72rem; font-family: var(--font-heading); font-weight: 700; font-size: 1.15rem; }
.brand-wrap img { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary); }
.nav-links { display: flex; align-items: center; gap: 1.4rem; font-size: 0.9rem; font-weight: 600; }
.nav-links a:hover { color: var(--primary); }
.nav-actions { display: flex; align-items: center; gap: 0.6rem; }
.lang-btn {
  border: 1px solid var(--primary);
  background: transparent;
  color: inherit;
  border-radius: 9999px;
  padding: 0.4rem 0.82rem;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
}
.lang-btn:hover { background: var(--primary); color: #111318; }
.menu-toggle {
  display: none; background: none; border: 1px solid var(--border); color: inherit;
  border-radius: 8px; padding: 0.45rem 0.65rem; cursor: pointer;
}
.mobile-drawer {
  display: none; padding: 0.75rem 0 1.2rem; border-top: 1px solid var(--border);
  flex-direction: column; gap: 0.75rem;
}
.mobile-drawer.open { display: flex; }

/* Hero */
.hero {
  position: relative; min-height: ${heroMinH}; display: flex; align-items: center;
  overflow: hidden; color: #ffffff; background: #0e1015; padding: 4.5rem 0;
}
.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
.hero-scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(10,12,17, calc(var(--overlay) * 0.82)) 0%, rgba(10,12,17, calc(var(--overlay) * 1.12)) 100%);
  z-index: 1;
}
.hero-frame-border {
  position: absolute; inset: 18px; border: 1px solid rgba(255,255,255,0.16);
  pointer-events: none; z-index: 1; border-radius: var(--radius);
}
.hero-content { position: relative; z-index: 2; width: 100%; }
.hero-center { text-align: center; max-width: 820px; margin: 0 auto; }
.hero-logo {
  width: 110px; height: 110px; border-radius: 50%; object-fit: cover;
  margin: 0 auto 1.25rem; border: 3px solid var(--primary);
  box-shadow: 0 18px 38px rgba(0,0,0,0.45);
}
.hero h1 { font-size: ${h1Size}; color: #ffffff; margin-bottom: 1rem; }
.hero p.lead { font-size: clamp(1.02rem, 2vw, 1.22rem); color: rgba(255,255,255,0.9); max-width: 640px; margin: 0 auto 1.9rem; }
.hero-ctas { display: flex; flex-wrap: wrap; gap: 0.9rem; justify-content: center; margin-bottom: 1.5rem; }
.hero-meta {
  display: inline-flex; flex-wrap: wrap; gap: 0.75rem 1.4rem; justify-content: center; align-items: center;
  font-size: 0.88rem; color: rgba(255,255,255,0.9); background: rgba(0,0,0,0.42);
  padding: 0.6rem 1.25rem; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.2);
}
.hero-meta > span, .hero-meta > a { display: inline-flex; align-items: center; gap: 0.42rem; }
.hero-split { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 2.5rem; align-items: center; }
.hero-split .hero-center { text-align: left; margin: 0; }
.hero-split p.lead { margin-left: 0; }
.hero-split .hero-ctas { justify-content: flex-start; }
.hero-card {
  background: rgba(14,16,21,0.78); border: 1px solid var(--primary);
  backdrop-filter: blur(12px); border-radius: var(--radius); padding: 2rem; text-align: center;
}
.extra-links { display: flex; flex-wrap: wrap; gap: 0.55rem; justify-content: center; margin-top: 0.85rem; }
.extra-pill {
  font-size: 0.82rem; font-weight: 600; padding: 0.35rem 0.85rem; border-radius: 9999px;
  background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.22);
}
.extra-pill:hover { background: var(--primary); border-color: var(--primary); color: #111318; }

/* Frames & Grids */
.split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 4.5vw, 3.8rem); align-items: center; }
.split-media { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.1rem; }
.split-media.single { grid-template-columns: 1fr; }
.photo-card {
  overflow: hidden; border: 1px solid var(--border); background: var(--surface);
  aspect-ratio: 4 / 3; ${frameCss}
}
.photo-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.photo-card:hover img { transform: scale(1.04); }
.vision-box {
  margin-top: 1.1rem; padding: 1rem 1.2rem; border-left: 3px solid var(--olive);
  background: color-mix(in srgb, var(--olive) 8%, transparent);
  border-radius: 0 var(--radius) var(--radius) 0; font-size: 0.94rem;
}

/* Interactive Tabs & Menu */
.filter-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; margin-bottom: 1.8rem; }
.filter-tab {
  border: 1px solid var(--border); background: var(--surface); color: var(--text);
  padding: 0.48rem 1.05rem; border-radius: 9999px; font-size: 0.84rem; font-weight: 700; cursor: pointer;
  transition: all 0.2s ease;
}
.filter-tab.active, .filter-tab:hover {
  background: var(--primary); border-color: var(--primary); color: ${isDarkColor(site.theme.primaryColor) ? '#fff' : '#111318'};
}
.menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.25rem; }
.menu-item {
  background: var(--surface); border: 1px solid var(--border); border-top: 3px solid var(--primary);
  border-radius: var(--radius); padding: 1.45rem; display: flex; flex-direction: column; gap: 0.45rem;
  box-shadow: ${cardShadow};
}
.menu-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 0.75rem; }
.menu-item-top h3 { font-size: 1.18rem; margin: 0; color: var(--text); }
.menu-price { font-weight: 800; color: var(--wine); font-size: 1.08rem; white-space: nowrap; }
${isDarkSite ? '.menu-price { color: var(--primary); }' : ''}
.badge {
  display: inline-block; align-self: flex-start; font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.08em; padding: 0.22rem 0.65rem; border-radius: 9999px;
  background: color-mix(in srgb, var(--wine) 12%, transparent); color: var(--wine);
  border: 1px solid color-mix(in srgb, var(--wine) 26%, transparent);
}
${isDarkSite ? '.badge { background: rgba(212,175,55,0.16); color: var(--primary); border-color: rgba(212,175,55,0.3); }' : ''}

.cards-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.surface-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.6rem; box-shadow: ${cardShadow};
}
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.1rem; }
.gallery-btn { border: 0; padding: 0; background: none; cursor: pointer; width: 100%; display: block; }
.badges-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1rem 0 1.3rem; }

/* Reservation Form */
.res-form-wrap {
  max-width: 780px; margin: 0 auto; background: var(--surface);
  border: 1px solid var(--border); border-top: 4px solid var(--primary);
  border-radius: var(--radius); padding: clamp(1.5rem, 4vw, 2.5rem); box-shadow: ${cardShadow};
}
.form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.form-field { display: flex; flex-direction: column; gap: 0.35rem; }
.form-field.full { grid-column: 1 / -1; }
.form-field label { font-size: 0.82rem; font-weight: 700; color: var(--text); }
.form-field input, .form-field select, .form-field textarea {
  width: 100%; padding: 0.72rem 0.9rem; border-radius: 10px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text);
  font-family: var(--font-body); font-size: 0.92rem;
}
.form-field input:focus, .form-field select:focus, .form-field textarea:focus {
  outline: 2px solid var(--primary); border-color: transparent;
}
.form-success {
  display: none; margin-top: 1.2rem; padding: 1rem 1.2rem; border-radius: 12px;
  background: color-mix(in srgb, var(--olive) 14%, transparent);
  border: 1px solid var(--olive); color: var(--text); font-size: 0.92rem; font-weight: 600;
}
.form-success.show { display: block; }

/* Footer */
.site-footer {
  background: var(--secondary); color: #f8f5ef;
  padding: 3.8rem 0 2rem; margin-top: 2rem; border-top: 3px solid var(--primary);
}
.footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; margin-bottom: 2.2rem; }
.site-footer p, .site-footer a { color: rgba(248,245,239,0.8); font-size: 0.93rem; }
.site-footer h3 { color: var(--primary); font-size: 1.12rem; margin-bottom: 0.85rem; }
.social-row { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.85rem; }
.social-btn {
  width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid rgba(255,255,255,0.16);
  transition: all 0.2s ease;
}
.social-btn:hover { background: var(--primary); color: #111318; transform: translateY(-2px); }
.social-btn.tiktok-highlight { border-color: var(--primary); background: rgba(255,255,255,0.18); }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.14); padding-top: 1.35rem;
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem;
  font-size: 0.84rem; color: rgba(248,245,239,0.72);
}
.menutech-credit a { color: var(--primary); font-weight: 700; text-decoration: underline; }

/* Floating WhatsApp & Sticky Mobile Bar */
.wa-float {
  position: fixed; right: 18px; bottom: 18px; z-index: 45; width: 54px; height: 54px; border-radius: 50%;
  background: #16a34a; color: #fff; display: inline-flex; align-items: center; justify-content: center;
  box-shadow: 0 12px 28px rgba(22,163,74,0.42);
}
.mobile-sticky-bar { display: none; }

/* Lightbox */
.lightbox {
  position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,0.9);
  display: none; align-items: center; justify-content: center; padding: 1.5rem;
}
.lightbox.open { display: flex; }
.lightbox img { max-height: 84vh; max-width: 90vw; border-radius: 12px; }
.lightbox-close {
  position: absolute; top: 18px; right: 22px; background: rgba(255,255,255,0.16); color: #fff;
  border: 0; width: 42px; height: 42px; border-radius: 50%; cursor: pointer;
}

@media (max-width: 820px) {
  .nav-links, .nav-actions .desktop-cta { display: none; }
  .menu-toggle { display: inline-flex; align-items: center; }
  .split-grid, .hero-split, .form-grid { grid-template-columns: 1fr; }
  .hero-split .hero-center { text-align: center; }
  .hero-split .hero-ctas { justify-content: center; }
}
${
  site.templateId === 'vibrant-street'
    ? `@media (max-width: 768px) {
  body { padding-bottom: 68px; }
  .wa-float { bottom: 82px; }
  .mobile-sticky-bar {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 48;
    display: flex; gap: 0.6rem; padding: 0.65rem 0.9rem;
    background: var(--surface); border-top: 1px solid var(--border);
    box-shadow: 0 -8px 24px rgba(0,0,0,0.14);
  }
  .mobile-sticky-bar .btn { flex: 1; padding: 0.72rem 0.9rem; font-size: 0.88rem; }
}`
    : ''
}
@keyframes mtFadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes mtShimmer { 0% { background-position: 0% center; } 100% { background-position: 220% center; } }
@keyframes mtGlow { from { text-shadow: 0 0 12px color-mix(in srgb, var(--primary) 45%, transparent); } to { text-shadow: 0 0 28px color-mix(in srgb, var(--primary) 88%, transparent); } }
@keyframes mtStamp { 0% { opacity: 0; transform: scale(1.1); letter-spacing: 0.06em; } 100% { opacity: 1; transform: scale(1); } }
@keyframes mtBreathe { 0%, 100% { letter-spacing: -0.02em; } 50% { letter-spacing: 0.02em; } }
${heroAnimCss}
${
  site.theme.motifStyle === 'tacos-cantina'
    ? `.top-ribbon { border-bottom-width: 0; position: relative; }
.top-ribbon::after { content: ''; display: block; height: 6px; background: repeating-linear-gradient(-45deg, var(--primary) 0 10px, var(--wine) 10px 20px, var(--olive) 20px 30px); margin-top: 6px; }`
    : ''
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .hero h1 { animation: none !important; }
  .btn:hover, .photo-card:hover img { transform: none; }
}
`
}
