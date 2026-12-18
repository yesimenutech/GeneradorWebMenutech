import { FONT_PAIRS } from '../../data/presets'
import type { MediaAsset, SiteConfig, SocialPlatform } from '../../types/site'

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
  const bg = site.theme.primaryColor || '#f2741f'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${bg}"/><text x="32" y="44" text-anchor="middle" fill="#fff" font-family="serif" font-size="36" font-weight="700">${initial}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function renderUiIcon(
  kind: 'pin' | 'clock' | 'phone' | 'menu' | 'star' | 'close',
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
  }
}

export function renderSocialIcon(platform: SocialPlatform): string {
  switch (platform) {
    case 'instagram':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>'
    case 'facebook':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'
    case 'tiktok':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>'
    case 'whatsapp':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
    case 'youtube':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>'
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

  const esLabel = ordering.buttonLabelEs || 'Ver Menú y Ordenar'
  const enLabel = ordering.buttonLabelEn || 'See Menu & Order'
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
  const enLabel = reservations.buttonLabelEn || 'Table Reservation'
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
  const target = reservations.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''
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
      : '#0b0e14'
    : isDarkColor(site.theme.backgroundColor)
      ? '#fffdf9'
      : site.theme.backgroundColor

  const surface = isDarkSite
    ? isDarkColor(site.theme.surfaceColor)
      ? site.theme.surfaceColor
      : '#141923'
    : isDarkColor(site.theme.surfaceColor)
      ? '#ffffff'
      : site.theme.surfaceColor

  const text = isDarkSite
    ? isDarkColor(site.theme.textColor)
      ? '#f1f5f9'
      : site.theme.textColor
    : isDarkColor(site.theme.textColor)
      ? site.theme.textColor
      : '#1e293b'

  const muted = isDarkSite ? 'rgba(226,232,240,0.74)' : 'rgba(30,41,59,0.72)'
  const border = isDarkSite ? 'rgba(255,255,255,0.11)' : 'rgba(15,23,42,0.09)'
  const radius =
    site.theme.borderRadius === 'sharp'
      ? '6px'
      : site.theme.borderRadius === 'pill'
        ? '24px'
        : '14px'
  const btnRadius =
    site.theme.borderRadius === 'sharp'
      ? '6px'
      : site.theme.borderRadius === 'pill'
        ? '9999px'
        : '12px'

  const sectionPad =
    site.theme.spacingScale === 'compact'
      ? 'clamp(2.2rem, 4vw, 3.4rem) 0'
      : site.theme.spacingScale === 'airy'
        ? 'clamp(4.2rem, 7.5vw, 6.8rem) 0'
        : 'clamp(3.2rem, 6vw, 5.2rem) 0'

  const h1Size =
    site.theme.headingScale === 'impact'
      ? 'clamp(2.65rem, 6.2vw, 4.7rem)'
      : site.theme.headingScale === 'large'
        ? 'clamp(2.3rem, 5.2vw, 4.1rem)'
        : 'clamp(2rem, 4.2vw, 3.25rem)'

  const cardShadow =
    site.theme.cardStyle === 'elevated'
      ? '0 22px 45px -20px rgba(0,0,0,0.28)'
      : site.theme.cardStyle === 'shadow'
        ? '0 10px 26px -18px rgba(0,0,0,0.22)'
        : 'none'

  const primaryBtnBg =
    site.theme.buttonStyle === 'gradient'
      ? 'linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 72%, #000))'
      : site.theme.buttonStyle === 'outline'
        ? 'transparent'
        : 'var(--primary)'
  const primaryBtnColor =
    site.theme.buttonStyle === 'outline' ? 'var(--primary)' : '#ffffff'
  const primaryBtnBorder =
    site.theme.buttonStyle === 'outline' ? 'var(--primary)' : 'transparent'

  const navBg =
    site.theme.navbarStyle === 'solid'
      ? 'var(--surface)'
      : site.theme.navbarStyle === 'transparent'
        ? 'rgba(10,12,18,0.45)'
        : isDarkSite
          ? 'rgba(11,14,20,0.84)'
          : 'rgba(255,255,255,0.88)'
  const navText =
    site.theme.navbarStyle === 'transparent' ? '#ffffff' : 'var(--text)'

  const heroMinH =
    site.theme.heroLayout === 'compact'
      ? '62vh'
      : site.templateId === 'vibrant-street'
        ? '78vh'
        : '84vh'

  return `
:root {
  --primary: ${site.theme.primaryColor};
  --secondary: ${site.theme.secondaryColor};
  --bg: ${bg};
  --surface: ${surface};
  --text: ${text};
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
h1, h2, h3, h4 { font-family: var(--font-heading); line-height: 1.08; letter-spacing: -0.025em; margin: 0 0 0.65rem; }
p { margin: 0 0 1rem; color: var(--muted); }
.container { width: min(1180px, 92%); margin: 0 auto; }
.section { padding: ${sectionPad}; }
.section-alt { background: ${isDarkSite ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.028)'}; }
.eyebrow {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--primary);
  margin-bottom: 0.65rem;
}
.section-head { text-align: center; max-width: 680px; margin: 0 auto 2.6rem; }
.section-head h2 { font-size: clamp(1.9rem, 3.8vw, 2.9rem); color: var(--text); }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.9rem 1.75rem;
  border-radius: var(--btn-radius);
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease, background 0.2s ease;
  text-align: center;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 12px 24px -10px rgba(0,0,0,0.32); }
.btn-primary { background: ${primaryBtnBg}; color: ${primaryBtnColor}; border-color: ${primaryBtnBorder}; }
.btn-primary:hover { background: var(--primary); color: #ffffff; }
.btn-secondary {
  background: ${isDarkSite ? 'rgba(255,255,255,0.12)' : 'var(--secondary)'};
  color: #ffffff;
  border-color: ${isDarkSite ? 'rgba(255,255,255,0.24)' : 'transparent'};
}
.btn-outline {
  background: transparent;
  color: var(--text);
  border-color: var(--border);
}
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.78rem 0;
}
.brand-wrap { display: inline-flex; align-items: center; gap: 0.7rem; font-weight: 800; font-size: 1.08rem; }
.brand-wrap img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary); }
.nav-links { display: flex; align-items: center; gap: 1.45rem; font-size: 0.92rem; font-weight: 600; }
.nav-links a:hover { color: var(--primary); }
.nav-actions { display: flex; align-items: center; gap: 0.65rem; }
.lang-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 9999px;
  padding: 0.4rem 0.75rem;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}
.menu-toggle {
  display: none;
  background: none;
  border: 1px solid var(--border);
  color: inherit;
  border-radius: 8px;
  padding: 0.45rem 0.65rem;
  cursor: pointer;
}
.mobile-drawer {
  display: none;
  padding: 0.75rem 0 1.2rem;
  border-top: 1px solid var(--border);
  flex-direction: column;
  gap: 0.75rem;
}
.mobile-drawer.open { display: flex; }

/* Hero */
.hero {
  position: relative;
  min-height: ${heroMinH};
  display: flex;
  align-items: center;
  overflow: hidden;
  color: #ffffff;
  background: #0f172a;
  padding: 4.2rem 0;
}
.hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}
.hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10,12,18, calc(var(--overlay) * 0.85)) 0%, rgba(10,12,18, calc(var(--overlay) * 1.08)) 100%);
  z-index: 1;
}
.hero-content { position: relative; z-index: 2; width: 100%; }
.hero-center { text-align: center; max-width: 800px; margin: 0 auto; }
.hero-logo {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 auto 1.25rem;
  border: 3px solid rgba(255,255,255,0.85);
  box-shadow: 0 16px 35px rgba(0,0,0,0.4);
}
.hero h1 { font-size: ${h1Size}; color: #ffffff; margin-bottom: 1rem; }
.hero p.lead { font-size: clamp(1.02rem, 2vw, 1.22rem); color: rgba(255,255,255,0.9); max-width: 620px; margin: 0 auto 1.8rem; }
.hero-ctas { display: flex; flex-wrap: wrap; gap: 0.85rem; justify-content: center; margin-bottom: 1.5rem; }
.hero-meta {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.4rem;
  justify-content: center;
  align-items: center;
  font-size: 0.88rem;
  color: rgba(255,255,255,0.88);
  background: rgba(0,0,0,0.34);
  padding: 0.55rem 1.15rem;
  border-radius: 9999px;
  border: 1px solid rgba(255,255,255,0.16);
}
.hero-meta > span, .hero-meta > a { display: inline-flex; align-items: center; gap: 0.42rem; }
.hero-split {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 2.5rem;
  align-items: center;
}
.hero-split .hero-center { text-align: left; margin: 0; }
.hero-split p.lead { margin-left: 0; }
.hero-split .hero-ctas { justify-content: flex-start; }
.hero-card {
  background: rgba(15,23,42,0.72);
  border: 1px solid rgba(255,255,255,0.18);
  backdrop-filter: blur(12px);
  border-radius: var(--radius);
  padding: 1.85rem;
  text-align: center;
}
.extra-links { display: flex; flex-wrap: wrap; gap: 0.55rem; justify-content: center; margin-top: 0.85rem; }
.extra-pill {
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  background: rgba(255,255,255,0.14);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.22);
}
.extra-pill:hover { background: var(--primary); border-color: var(--primary); }

/* Grids & Cards */
.split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(1.8rem, 4vw, 3.5rem); align-items: center; }
.split-media { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.split-media.single { grid-template-columns: 1fr; }
.photo-card {
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface);
  aspect-ratio: 4 / 3;
  box-shadow: ${cardShadow};
}
.photo-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
.photo-card:hover img { transform: scale(1.04); }

.menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.2rem; }
.menu-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  box-shadow: ${cardShadow};
}
.menu-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 0.75rem; }
.menu-item-top h3 { font-size: 1.15rem; margin: 0; color: var(--text); }
.menu-price { font-weight: 800; color: var(--primary); font-size: 1.05rem; white-space: nowrap; }
.badge {
  display: inline-block;
  align-self: flex-start;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.22rem 0.65rem;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--primary) 15%, transparent);
  color: var(--primary);
}

.cards-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.surface-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.55rem;
  box-shadow: ${cardShadow};
}
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 1rem; }
.gallery-btn { border: 0; padding: 0; background: none; cursor: pointer; width: 100%; display: block; }
.badges-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1rem 0 1.3rem; }

/* Footer */
.site-footer {
  background: ${isDarkSite ? '#06080d' : '#0f172a'};
  color: #f8fafc;
  padding: 3.5rem 0 2rem;
  margin-top: 2rem;
}
.footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; margin-bottom: 2.2rem; }
.site-footer p, .site-footer a { color: rgba(241,245,249,0.78); font-size: 0.93rem; }
.site-footer h3 { color: #ffffff; font-size: 1.08rem; margin-bottom: 0.85rem; }
.social-row { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.8rem; }
.social-btn {
  width: 38px; height: 38px;
  border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.1);
  color: #ffffff;
  transition: background 0.2s ease;
}
.social-btn:hover { background: var(--primary); }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.12);
  padding-top: 1.35rem;
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.75rem;
  font-size: 0.84rem; color: rgba(241,245,249,0.62);
}

/* Floating WhatsApp & Sticky Mobile Bar */
.wa-float {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 45;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #16a34a;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 28px rgba(22,163,74,0.4);
}
.mobile-sticky-bar { display: none; }

/* Lightbox */
.lightbox {
  position: fixed; inset: 0; z-index: 90;
  background: rgba(0,0,0,0.88);
  display: none; align-items: center; justify-content: center; padding: 1.5rem;
}
.lightbox.open { display: flex; }
.lightbox img { max-height: 85vh; max-width: 92vw; border-radius: 12px; }
.lightbox-close {
  position: absolute; top: 18px; right: 22px;
  background: rgba(255,255,255,0.15); color: #fff; border: 0;
  width: 42px; height: 42px; border-radius: 50%; cursor: pointer;
}

${
  site.templateId === 'dark-luxe'
    ? `.menu-item { border-color: rgba(229,169,60,0.22); } .surface-card { border-color: rgba(229,169,60,0.18); }`
    : ''
}
${
  site.templateId === 'fine-split'
    ? `.gallery-grid { grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); } .hero-card { border-radius: 0; }`
    : ''
}

@media (max-width: 820px) {
  .nav-links, .nav-actions .desktop-cta { display: none; }
  .menu-toggle { display: inline-flex; align-items: center; }
  .split-grid, .hero-split { grid-template-columns: 1fr; }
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
    box-shadow: 0 -8px 24px rgba(0,0,0,0.12);
  }
  .mobile-sticky-bar .btn { flex: 1; padding: 0.72rem 0.9rem; font-size: 0.88rem; }
}`
    : ''
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .btn:hover, .photo-card:hover img { transform: none; }
}
`
}
