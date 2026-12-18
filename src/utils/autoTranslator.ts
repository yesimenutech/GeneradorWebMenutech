import type { SiteConfig } from '../types/site'

const translationCache = new Map<string, string>()

const ES_WORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'de', 'del', 'con', 'para', 'por',
  'en', 'y', 'o', 'que', 'su', 'sus', 'nuestro', 'nuestra', 'nuestros',
  'comida', 'restaurante', 'platillos', 'sabor', 'frescos', 'hecho', 'mano',
  'todos', 'dias', 'días', 'mesa', 'reserva', 'ordenar', 'entrega', 'domicilio',
  'catering', 'eventos', 'bebidas', 'postres', 'entradas', 'tacos', 'familia',
  'ambiente', 'calidad', 'servicio', 'visita', 'siempre', 'bienvenidos', 'somos',
])

const EN_WORDS = new Set([
  'the', 'and', 'with', 'our', 'fresh', 'made', 'for', 'from', 'your', 'we',
  'are', 'best', 'authentic', 'served', 'daily', 'menu', 'order', 'online',
  'food', 'restaurant', 'dishes', 'flavor', 'handmade', 'every', 'day', 'table',
  'book', 'reservation', 'delivery', 'pickup', 'events', 'drinks', 'desserts',
  'appetizers', 'family', 'warm', 'quality', 'service', 'welcome', 'experience',
  'craft', 'kitchen', 'grill', 'bar', 'enjoy', 'today', 'open', 'hours',
])

export function detectLikelyLanguage(text: string): 'es' | 'en' {
  const clean = text.trim()
  if (!clean) return 'es'

  // Caracteres exclusivos del español
  if (/[áéíóúüñ¿¡]/i.test(clean)) return 'es'

  const tokens = clean.toLowerCase().match(/[a-z]+/g) || []
  let esScore = 0
  let enScore = 0

  for (const tok of tokens) {
    if (ES_WORDS.has(tok)) esScore++
    if (EN_WORDS.has(tok)) enScore++
  }

  if (enScore > esScore) return 'en'
  return 'es'
}

export async function translateText(
  text: string,
  from: 'es' | 'en',
  to: 'es' | 'en',
): Promise<string> {
  const trimmed = text.trim()
  if (!trimmed || from === to) return text

  const cacheKey = `${from}->${to}:${trimmed}`
  const cached = translationCache.get(cacheKey)
  if (cached) return cached

  // 1. Endpoint gratuito Google Translate GTX (soporta CORS y conserva saltos de línea)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(trimmed)}`
    const res = await fetch(url)
    if (res.ok) {
      const data = (await res.json()) as unknown[]
      const segments = Array.isArray(data[0]) ? data[0] : []
      const translated = segments
        .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
        .join('')
        .trim()
      if (translated) {
        translationCache.set(cacheKey, translated)
        return translated
      }
    }
  } catch {
    // Intentar fallback MyMemory
  }

  // 2. Fallback MyMemory API (gratuita)
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed.slice(0, 480))}&langpair=${from}|${to}`
    const res = await fetch(mmUrl)
    if (res.ok) {
      const json = (await res.json()) as {
        responseData?: { translatedText?: string }
      }
      const out = json.responseData?.translatedText?.trim()
      if (out && !out.toUpperCase().includes('MYMEMORY WARNING')) {
        translationCache.set(cacheKey, out)
        return out
      }
    }
  } catch {
    // Sin conexión: devolver texto original sin bloquear exportación
  }

  return text
}

async function resolvePair(
  primary: string,
  secondary: string | undefined,
): Promise<{ es: string; en: string }> {
  const val = (primary || '').trim()
  if (!val) return { es: '', en: '' }

  const detected = detectLikelyLanguage(val)
  if (detected === 'en') {
    // El usuario escribió únicamente en inglés: traducir automáticamente al español
    const esTranslated = await translateText(val, 'en', 'es')
    return { es: esTranslated, en: val }
  }

  // El usuario escribió en español
  if (secondary && secondary.trim() && detectLikelyLanguage(secondary) === 'en') {
    return { es: val, en: secondary.trim() }
  }
  const enTranslated = await translateText(val, 'es', 'en')
  return { es: val, en: enTranslated }
}

/**
 * Traduce automáticamente todos los campos de la web entre Español e Inglés
 * (detecta si el usuario escribió solo en inglés para generar el español, y viceversa).
 */
export async function prepareBilingualSite(site: SiteConfig): Promise<SiteConfig> {
  const next = structuredClone(site)

  const [
    taglinePair,
    eyebrowPair,
    headlinePair,
    subheadlinePair,
    aboutTitlePair,
    aboutSubPair,
    aboutParaPair,
    visionPair,
    menuTitlePair,
    menuSubPair,
    promoTitlePair,
    promoSubPair,
    promoDescPair,
    galTitlePair,
    galSubPair,
    catTitlePair,
    catSubPair,
    catParaPair,
    catCtaPair,
    delTitlePair,
    delSubPair,
    delParaPair,
    testTitlePair,
    testSubPair,
    resTitlePair,
    resSubPair,
    resDescPair,
    infoTitlePair,
    infoSubPair,
    infoNotePair,
  ] = await Promise.all([
    resolvePair(next.business.tagline, next.business.taglineEn),
    resolvePair(next.hero.eyebrow, next.hero.eyebrowEn),
    resolvePair(next.hero.headline, next.hero.headlineEn),
    resolvePair(next.hero.subheadline, next.hero.subheadlineEn),
    resolvePair(next.about.title, next.about.titleEn),
    resolvePair(next.about.subtitle, next.about.subtitleEn),
    resolvePair(next.about.paragraphs, next.about.paragraphsEn),
    resolvePair(next.about.vision || '', next.about.visionEn),
    resolvePair(next.menuHighlights.title, next.menuHighlights.titleEn),
    resolvePair(next.menuHighlights.subtitle, next.menuHighlights.subtitleEn),
    resolvePair(next.promo.title, next.promo.titleEn),
    resolvePair(next.promo.subtitle, next.promo.subtitleEn),
    resolvePair(next.promo.description, next.promo.descriptionEn),
    resolvePair(next.gallery.title, next.gallery.titleEn),
    resolvePair(next.gallery.subtitle, next.gallery.subtitleEn),
    resolvePair(next.catering.title, next.catering.titleEn),
    resolvePair(next.catering.subtitle, next.catering.subtitleEn),
    resolvePair(next.catering.paragraphs, next.catering.paragraphsEn),
    resolvePair(next.catering.ctaLabel, next.catering.ctaLabelEn),
    resolvePair(next.delivery.title, next.delivery.titleEn),
    resolvePair(next.delivery.subtitle, next.delivery.subtitleEn),
    resolvePair(next.delivery.paragraphs, next.delivery.paragraphsEn),
    resolvePair(next.testimonials.title, next.testimonials.titleEn),
    resolvePair(next.testimonials.subtitle, next.testimonials.subtitleEn),
    resolvePair(next.reservationForm.title, next.reservationForm.titleEn),
    resolvePair(next.reservationForm.subtitle, next.reservationForm.subtitleEn),
    resolvePair(next.reservationForm.description, next.reservationForm.descriptionEn),
    resolvePair(next.info.title, next.info.titleEn),
    resolvePair(next.info.subtitle, next.info.subtitleEn),
    resolvePair(next.info.extraNote, next.info.extraNoteEn),
  ])

  next.business.tagline = taglinePair.es
  next.business.taglineEn = taglinePair.en
  next.hero.eyebrow = eyebrowPair.es
  next.hero.eyebrowEn = eyebrowPair.en
  next.hero.headline = headlinePair.es
  next.hero.headlineEn = headlinePair.en
  next.hero.subheadline = subheadlinePair.es
  next.hero.subheadlineEn = subheadlinePair.en

  next.about.title = aboutTitlePair.es
  next.about.titleEn = aboutTitlePair.en
  next.about.subtitle = aboutSubPair.es
  next.about.subtitleEn = aboutSubPair.en
  next.about.paragraphs = aboutParaPair.es
  next.about.paragraphsEn = aboutParaPair.en
  next.about.vision = visionPair.es
  next.about.visionEn = visionPair.en

  next.menuHighlights.title = menuTitlePair.es
  next.menuHighlights.titleEn = menuTitlePair.en
  next.menuHighlights.subtitle = menuSubPair.es
  next.menuHighlights.subtitleEn = menuSubPair.en

  next.promo.title = promoTitlePair.es
  next.promo.titleEn = promoTitlePair.en
  next.promo.subtitle = promoSubPair.es
  next.promo.subtitleEn = promoSubPair.en
  next.promo.description = promoDescPair.es
  next.promo.descriptionEn = promoDescPair.en

  next.gallery.title = galTitlePair.es
  next.gallery.titleEn = galTitlePair.en
  next.gallery.subtitle = galSubPair.es
  next.gallery.subtitleEn = galSubPair.en

  next.catering.title = catTitlePair.es
  next.catering.titleEn = catTitlePair.en
  next.catering.subtitle = catSubPair.es
  next.catering.subtitleEn = catSubPair.en
  next.catering.paragraphs = catParaPair.es
  next.catering.paragraphsEn = catParaPair.en
  next.catering.ctaLabel = catCtaPair.es
  next.catering.ctaLabelEn = catCtaPair.en

  next.delivery.title = delTitlePair.es
  next.delivery.titleEn = delTitlePair.en
  next.delivery.subtitle = delSubPair.es
  next.delivery.subtitleEn = delSubPair.en
  next.delivery.paragraphs = delParaPair.es
  next.delivery.paragraphsEn = delParaPair.en

  next.testimonials.title = testTitlePair.es
  next.testimonials.titleEn = testTitlePair.en
  next.testimonials.subtitle = testSubPair.es
  next.testimonials.subtitleEn = testSubPair.en

  next.reservationForm.title = resTitlePair.es
  next.reservationForm.titleEn = resTitlePair.en
  next.reservationForm.subtitle = resSubPair.es
  next.reservationForm.subtitleEn = resSubPair.en
  next.reservationForm.description = resDescPair.es
  next.reservationForm.descriptionEn = resDescPair.en

  next.info.title = infoTitlePair.es
  next.info.titleEn = infoTitlePair.en
  next.info.subtitle = infoSubPair.es
  next.info.subtitleEn = infoSubPair.en
  next.info.extraNote = infoNotePair.es
  next.info.extraNoteEn = infoNotePair.en

  // Traducir platillos, promos y reseñas en paralelo
  next.menuHighlights.items = await Promise.all(
    next.menuHighlights.items.map(async (item) => {
      const [nPair, dPair] = await Promise.all([
        resolvePair(item.name, item.nameEn),
        resolvePair(item.description, item.descriptionEn),
      ])
      return {
        ...item,
        name: nPair.es,
        nameEn: nPair.en,
        description: dPair.es,
        descriptionEn: dPair.en,
      }
    }),
  )

  next.promo.cards = await Promise.all(
    next.promo.cards.map(async (card) => {
      const [bPair, tPair, sPair] = await Promise.all([
        resolvePair(card.badge, card.badgeEn),
        resolvePair(card.title, card.titleEn),
        resolvePair(card.subtitle, card.subtitleEn),
      ])
      return {
        ...card,
        badge: bPair.es,
        badgeEn: bPair.en,
        title: tPair.es,
        titleEn: tPair.en,
        subtitle: sPair.es,
        subtitleEn: sPair.en,
      }
    }),
  )

  next.testimonials.items = await Promise.all(
    next.testimonials.items.map(async (rev) => {
      const qPair = await resolvePair(rev.quote, rev.quoteEn)
      return {
        ...rev,
        quote: qPair.es,
        quoteEn: qPair.en,
      }
    }),
  )

  return next
}
