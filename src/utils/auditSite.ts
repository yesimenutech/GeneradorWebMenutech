import type { AuditIssue, AuditResult, SiteConfig } from '../types/site'

const SUSPICIOUS_GENERIC_ALTS = [
  'grilled salmon',
  'caprese salad',
  'pizza delivery',
  'image',
  'foto',
  'img',
]

export function runSiteAudit(site: SiteConfig): AuditResult {
  const issues: AuditIssue[] = []
  let score = 100

  // 1. SEO Title
  const titleLen = site.seo.metaTitle.trim().length
  if (titleLen === 0) {
    score -= 12
    issues.push({
      id: 'seo-title-empty',
      severity: 'error',
      category: 'SEO',
      message: 'Falta el Título SEO (<title>) para posicionamiento en Google.',
      targetTab: 'seo',
    })
  } else if (titleLen < 25 || titleLen > 68) {
    score -= 4
    issues.push({
      id: 'seo-title-len',
      severity: 'warning',
      category: 'SEO',
      message: `El Título SEO tiene ${titleLen} caracteres (ideal: 30–60).`,
      targetTab: 'seo',
    })
  } else {
    issues.push({
      id: 'seo-title-ok',
      severity: 'pass',
      category: 'SEO',
      message: 'Título SEO con longitud óptima.',
      targetTab: 'seo',
    })
  }

  // 2. Meta Description
  const descLen = site.seo.metaDescription.trim().length
  if (descLen === 0) {
    score -= 12
    issues.push({
      id: 'seo-desc-empty',
      severity: 'error',
      category: 'SEO',
      message: 'Falta la Meta Descripción para mostrar en resultados de búsqueda.',
      targetTab: 'seo',
    })
  } else if (descLen < 70 || descLen > 170) {
    score -= 4
    issues.push({
      id: 'seo-desc-len',
      severity: 'warning',
      category: 'SEO',
      message: `Meta Descripción de ${descLen} caracteres (ideal: 100–160).`,
      targetTab: 'seo',
    })
  } else {
    issues.push({
      id: 'seo-desc-ok',
      severity: 'pass',
      category: 'SEO',
      message: 'Meta Descripción optimizada.',
      targetTab: 'seo',
    })
  }

  // 3. Single source of truth business data (JSON-LD)
  if (!site.business.phone.trim() || !site.business.address.trim()) {
    score -= 10
    issues.push({
      id: 'biz-contact-missing',
      severity: 'warning',
      category: 'SEO',
      message: 'Completa teléfono y dirección para generar Schema.org de Google Maps completo.',
      targetTab: 'business',
    })
  } else {
    issues.push({
      id: 'biz-contact-ok',
      severity: 'pass',
      category: 'SEO',
      message: 'Datos únicos de contacto completos para JSON-LD.',
      targetTab: 'business',
    })
  }

  // 4. Order Online configuration check
  if (site.ordering.mode === 'menutech_widget' && !site.ordering.cuid.trim()) {
    score -= 15
    issues.push({
      id: 'order-cuid-missing',
      severity: 'error',
      category: 'Conversión',
      message: 'Elegiste Widget Menutech pero falta el CUID (o cambia a Enlace Directo).',
      targetTab: 'business',
    })
  } else if (site.ordering.mode === 'direct_url' && !site.ordering.directUrl.trim()) {
    score -= 15
    issues.push({
      id: 'order-url-missing',
      severity: 'error',
      category: 'Conversión',
      message: 'Elegiste Enlace Directo para pedidos pero falta la URL destino.',
      targetTab: 'business',
    })
  } else {
    issues.push({
      id: 'order-ok',
      severity: 'pass',
      category: 'Conversión',
      message:
        site.ordering.mode === 'none'
          ? 'Botón de pedido oculto intencionalmente.'
          : 'Botón de Pedido Online configurado correctamente.',
      targetTab: 'business',
    })
  }

  // 5. Image Alt text & Payload size
  const allMedia = [
    site.business.logo,
    site.hero.backgroundImage,
    ...site.about.images,
    ...site.gallery.images,
    site.catering.image,
    site.delivery.image,
  ].filter((m) => Boolean(m?.url))

  const missingAltCount = allMedia.filter(
    (m) =>
      !m.alt.trim() ||
      SUSPICIOUS_GENERIC_ALTS.includes(m.alt.trim().toLowerCase()),
  ).length

  if (missingAltCount > 0) {
    score -= Math.min(14, missingAltCount * 4)
    issues.push({
      id: 'img-alt-missing',
      severity: 'warning',
      category: 'Accesibilidad',
      message: `${missingAltCount} imagen(es) sin texto alternativo (alt) descriptivo.`,
      targetTab: 'content',
    })
  } else {
    issues.push({
      id: 'img-alt-ok',
      severity: 'pass',
      category: 'Accesibilidad',
      message: 'Todas las imágenes tienen texto alternativo descriptivo.',
      targetTab: 'content',
    })
  }

  // 6. Heavy inline base64 images check
  const heavyImages = allMedia.filter((m) => (m.sizeKb ?? 0) > 280).length
  if (heavyImages > 0) {
    score -= Math.min(12, heavyImages * 4)
    issues.push({
      id: 'img-heavy',
      severity: 'warning',
      category: 'Rendimiento',
      message: `${heavyImages} imagen(es) pesan >280 KB; recomendamos recomprimir o usar Cloudinary.`,
      targetTab: 'content',
    })
  } else {
    issues.push({
      id: 'img-light',
      severity: 'pass',
      category: 'Rendimiento',
      message: 'Peso de imágenes optimizado para carga rápida (LCP).',
      targetTab: 'content',
    })
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    issues,
  }
}
