import type { MotifStyle } from '../types/site'

export interface ParsedClientBrief {
  externalClientId: string
  businessName: string
  domain: string
  email: string
  phone: string
  address: string
  orderingUrl: string
  cuid: string
  ruid: string
  cuisineHint: string
  motifHint: MotifStyle
  mission: string
  vision: string
  notes: string
  hasPromo: boolean
  promoText: string
  facebook: string
  instagram: string
  tiktok: string
  googleReviewsUrl: string
  logoFolderUrl: string
  facadeFolderUrl: string
  dishesFolderUrl: string
  detectedColors: {
    primaryColor?: string
    secondaryColor?: string
    backgroundColor?: string
    surfaceColor?: string
    textColor?: string
    accentWine?: string
    accentOlive?: string
    siteColorMode?: 'light' | 'dark'
  }
}

const COLOR_DICTIONARY: Array<{ keywords: RegExp; hex: string; isDark?: boolean }> = [
  { keywords: /negro\s*profundo|negro|obsidian|carb[oó]n|onyx/i, hex: '#111318', isDark: true },
  { keywords: /dorado\s*champagne|champagne|oro|gold|dorado/i, hex: '#d4af37' },
  { keywords: /marfil\s*c[aá]lido|marfil|ivory|hueso|crema/i, hex: '#fbf7ef' },
  { keywords: /blanco\s*puro|blanco/i, hex: '#ffffff' },
  { keywords: /vino\s*mexicano|vino|burdeos|borgona|borgo[ñn]a|guinda/i, hex: '#7b1e2b' },
  { keywords: /verde\s*olivo|olivo|oliva/i, hex: '#556b2f' },
  { keywords: /verde\s*esmeralda|esmeralda|bot[aá]nico/i, hex: '#059669' },
  { keywords: /terracota|barro|ladrillo/i, hex: '#c2410c' },
  { keywords: /naranja|mandarina|fuego/i, hex: '#ea580c' },
  { keywords: /rojo|carmes[ií]|chili/i, hex: '#b91c1c' },
  { keywords: /azul\s*marino|navy|marino/i, hex: '#0f172a', isDark: true },
  { keywords: /azul\s*cobalto|turquesa|costa/i, hex: '#0284c7' },
  { keywords: /caf[eé]|espresso|cacao|chocolate/i, hex: '#5c3a21' },
  { keywords: /mostaza|[aá]mbar/i, hex: '#d97706' },
  { keywords: /rosa\s*mexicano|magenta|fucsia/i, hex: '#be185d' },
]

function matchColorHex(fragment: string): { hex: string; isDark?: boolean } | null {
  const hexMatch = fragment.match(/#[0-9a-fA-F]{6}/)
  if (hexMatch) {
    return { hex: hexMatch[0] }
  }
  for (const entry of COLOR_DICTIONARY) {
    if (entry.keywords.test(fragment)) {
      return { hex: entry.hex, isDark: entry.isDark }
    }
  }
  return null
}

function isNaValue(val: string | undefined): boolean {
  if (!val) return true
  const clean = val.trim().toLowerCase()
  return clean === '' || clean === 'na' || clean === 'n/a' || clean === 'no' || clean === 'ninguno' || clean === '-'
}

export function parseClientBrief(raw: string): ParsedClientBrief {
  const text = raw.replace(/\r/g, '')
  const lines = text.split('\n').map((l) => l.trim())

  let externalClientId = ''
  let businessName = ''

  // Detectar línea tipo: "47631 La Konga Mexican Bar and Grill" o "NOMBRE DEL RESTAURANTE: ..."
  const explicitNameMatch = text.match(/NOMBRE(?:\s+DEL\s+RESTAURANTE)?:\s*([^\n]+)/i)
  if (explicitNameMatch) {
    businessName = explicitNameMatch[1].trim()
  }

  for (const line of lines) {
    const idAndName = line.match(/^(\d{3,8})(?:\[[^\]]*\])?\s+(.+)$/)
    if (idAndName) {
      externalClientId = idAndName[1]
      if (!businessName) businessName = idAndName[2].trim()
      break
    }
  }

  const domainMatch = text.match(/DOMINIO:\s*([^\s\n]+)/i)
  const domain = domainMatch ? domainMatch[1].trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '') : ''

  // Email (limpiar formato markdown [email](mailto:...))
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const email = emailMatch ? emailMatch[0] : ''

  // Ordering URL + company_uid + restaurant_uid
  const allUrls = text.match(/https?:\/\/[^\s\]"'<>)]+/gi) || []
  const orderingUrl =
    allUrls.find((u) => /ordering|company_uid=|restaurant_uid=|menu/i.test(u)) || ''
  const cuidMatch = text.match(/company_uid=([a-zA-Z0-9-]+)/i)
  const ruidMatch = text.match(/restaurant_uid=([a-zA-Z0-9-]+)/i)

  // Teléfono
  const phoneField = text.match(/TEL[EÉ]FONO:\s*([^\n]+)/i)
  const phoneRegex = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})/)
  const phone = phoneField ? phoneField[1].trim() : phoneRegex ? phoneRegex[0].trim() : ''

  // Dirección
  const addrMatch = text.match(/DIRECCI[OÓ]N(?:\s+Y\s+HORARIOS)?:\s*([^\n]+)/i)
  const address = addrMatch ? addrMatch[1].trim() : ''

  // Misión / Visión / Slogan / Nota
  const missionMatch = text.match(/MISI[OÓ]N:\s*([\s\S]*?)(?=VISI[OÓ]N:|PROMOCI[OÓ]N|FACEBOOK:|INSTAGRAM:|$)/i)
  const visionMatch = text.match(/VISI[OÓ]N:?\s*([\s\S]*?)(?=PROMOCI[OÓ]N|FACEBOOK:|INSTAGRAM:|TIKTOK:|$)/i)
  const noteMatch = text.match(/Nota:\s*([^\n]+)/i)
  const mission = missionMatch ? missionMatch[1].trim() : ''
  const vision = visionMatch ? visionMatch[1].trim() : ''
  const notes = noteMatch ? noteMatch[1].trim() : ''

  // Promoción
  const promoMatch = text.match(/PROMOCI[OÓ]N[^:]*:\s*([^\n]+)/i)
  const promoRaw = promoMatch ? promoMatch[1].trim() : ''
  const hasPromo = !isNaValue(promoRaw)

  // Redes & Reseñas
  const fbMatch = text.match(/FACEBOOK:\s*([^\n]+)/i)
  const igMatch = text.match(/INSTAGRAM:\s*([^\n]+)/i)
  const ttMatch = text.match(/TIKTOK[^:]*:\s*([^\n]+)/i)
  const revMatch = text.match(/RESE[ÑN]AS[^:]*:\s*([^\n]+)/i)

  const facebook = fbMatch && !isNaValue(fbMatch[1]) ? fbMatch[1].trim() : ''
  const instagram = igMatch && !isNaValue(igMatch[1]) ? igMatch[1].trim() : ''
  const tiktok = ttMatch && !isNaValue(ttMatch[1]) ? ttMatch[1].trim() : ''
  const googleReviewsUrl = revMatch && !isNaValue(revMatch[1]) ? revMatch[1].trim() : ''

  // Carpetas de Drive (LOGO / FACHADA / PLATILLOS)
  const extractUrlAfterLabel = (labelRegex: RegExp): string => {
    const idx = lines.findIndex((l) => labelRegex.test(l))
    if (idx === -1) return ''
    const sameLineUrl = lines[idx].match(/https?:\/\/[^\s]+/i)
    if (sameLineUrl) return sameLineUrl[0]
    for (let j = idx + 1; j <= Math.min(lines.length - 1, idx + 2); j++) {
      const nextUrl = lines[j].match(/https?:\/\/[^\s]+/i)
      if (nextUrl) return nextUrl[0]
    }
    return ''
  }

  const logoFolderUrl = extractUrlAfterLabel(/^LOGO:/i)
  const facadeFolderUrl = extractUrlAfterLabel(/^FACHADA:/i)
  const dishesFolderUrl = extractUrlAfterLabel(/^PLATILLOS:/i)

  // Colores desde descripciones en español
  const detectedColors: ParsedClientBrief['detectedColors'] = {}
  const pMatch = text.match(/Color principal:?\s*([^\n]+)/i)
  const sMatch = text.match(/Color secundario:?\s*([^\n]+)/i)
  const fMatch = text.match(/Fondo principal:?\s*([^\n]+)/i)
  const a1Match = text.match(/Color de apoyo(?:\s*1)?:\s*([^\n]+)/i)
  const a2Match = text.match(/Color de apoyo\s*2:\s*([^\n]+)/i)

  const pColor = pMatch ? matchColorHex(pMatch[1]) : null
  const sColor = sMatch ? matchColorHex(sMatch[1]) : null
  const fColor = fMatch ? matchColorHex(fMatch[1]) : null
  const a1Color = a1Match ? matchColorHex(a1Match[1]) : null
  const a2Color = a2Match ? matchColorHex(a2Match[1]) : null

  if (pColor) detectedColors.primaryColor = pColor.hex
  if (sColor) detectedColors.secondaryColor = sColor.hex
  if (fColor) {
    detectedColors.backgroundColor = fColor.hex
    detectedColors.siteColorMode = fColor.isDark ? 'dark' : 'light'
    detectedColors.textColor = fColor.isDark ? '#f8fafc' : '#18181b'
    detectedColors.surfaceColor = fColor.isDark ? '#171923' : '#ffffff'
  }
  if (a1Color) detectedColors.accentWine = a1Color.hex
  if (a2Color) detectedColors.accentOlive = a2Color.hex

  // Si el principal es oscuro (ej. Negro profundo) y secundario es Dorado, ajustar jerarquía para contraste
  if (pColor?.isDark && sColor && !fColor?.isDark) {
    // Fondo marfil cálido + acento dorado/vino para botones
    detectedColors.primaryColor = sColor.hex
    detectedColors.secondaryColor = pColor.hex
  }

  // Detectar cocina y motivo cultural (priorizar tacos/mexicana/italiana/café/sushi antes que "grill" genérico)
  const combined = `${businessName} ${text}`.toLowerCase()
  let cuisineHint = 'mexicana'
  let motifHint: MotifStyle = 'mexicana-artesanal'
  if (/taco|taquer|antojito|birria/i.test(combined)) {
    cuisineHint = 'mexicana'
    motifHint = 'tacos-cantina'
  } else if (/mexican|mexicana|cantina|mole|enchilada/i.test(combined)) {
    cuisineHint = 'mexicana'
    motifHint = 'mexicana-artesanal'
  } else if (/pizza|trattoria|pasta|itali/i.test(combined)) {
    cuisineHint = 'italiana'
    motifHint = 'pizza-horno'
  } else if (/caf[eé]|coffee|bakery|panader|brunch/i.test(combined)) {
    cuisineHint = 'cafe'
    motifHint = 'cafe-artisan'
  } else if (/marisc|cevich|seafood|fish|camar[oó]n/i.test(combined)) {
    cuisineHint = 'mexicana'
    motifHint = 'mariscos-costa'
  } else if (/sushi|ramen|japan|asi[aá]t/i.test(combined)) {
    cuisineHint = 'sushi'
    motifHint = 'sushi-zen'
  } else if (/burger|wing|alitas|hamburguesa/i.test(combined)) {
    cuisineHint = 'burgers'
    motifHint = 'burgers-grill'
  } else if (/steak|cortes|wine|bistr[oó]/i.test(combined)) {
    cuisineHint = 'steakhouse'
    motifHint = 'elegante-bistro'
  }

  return {
    externalClientId,
    businessName,
    domain,
    email,
    phone,
    address,
    orderingUrl,
    cuid: cuidMatch ? cuidMatch[1] : '',
    ruid: ruidMatch ? ruidMatch[1] : '',
    cuisineHint,
    motifHint,
    mission,
    vision,
    notes,
    hasPromo,
    promoText: hasPromo ? promoRaw : '',
    facebook,
    instagram,
    tiktok,
    googleReviewsUrl,
    logoFolderUrl,
    facadeFolderUrl,
    dishesFolderUrl,
    detectedColors,
  }
}
