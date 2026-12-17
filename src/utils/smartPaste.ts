export interface SmartPasteResult {
  phone?: string
  email?: string
  address?: string
  openingHours?: string
  instagram?: string
  facebook?: string
  tiktok?: string
  directOrderUrl?: string
  mapsUrl?: string
  whatsapp?: string
}

/**
 * Extrae automáticamente teléfono, correo, redes sociales, enlaces de mapas/pedidos
 * y horarios desde texto pegado (por ejemplo de Google Maps, WhatsApp o Facebook).
 */
export function parseRawBusinessText(raw: string): SmartPasteResult {
  const result: SmartPasteResult = {}
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  // Email
  const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  if (emailMatch) {
    result.email = emailMatch[0]
  }

  // Teléfono (formato US / MX / Internacional)
  const phoneMatch = raw.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})/)
  if (phoneMatch) {
    result.phone = phoneMatch[0].trim()
    const digits = phoneMatch[0].replace(/\D/g, '')
    if (digits.length >= 10) {
      result.whatsapp = digits.length === 10 ? `1${digits}` : digits
    }
  }

  // URLs
  const urls = raw.match(/https?:\/\/[^\s"'<>]+/gi) || []
  for (const url of urls) {
    const low = url.toLowerCase()
    if (low.includes('instagram.com')) {
      result.instagram = url
    } else if (low.includes('facebook.com') || low.includes('fb.com')) {
      result.facebook = url
    } else if (low.includes('tiktok.com')) {
      result.tiktok = url
    } else if (low.includes('maps.app.goo.gl') || low.includes('google.com/maps') || low.includes('maps.google')) {
      result.mapsUrl = url
    } else if (low.includes('wa.me/')) {
      const waDigits = url.replace(/\D/g, '')
      if (waDigits) result.whatsapp = waDigits
    } else if (!result.directOrderUrl) {
      result.directOrderUrl = url
    }
  }

  // Horarios (líneas con AM/PM o días de semana)
  const hourLines = lines.filter(
    (l) =>
      /(am|pm|\d{1,2}:\d{2}|lun|mar|mié|mie|jue|vie|sáb|sab|dom|mon|tue|wed|thu|fri|sat|sun)/i.test(l) &&
      !l.startsWith('http'),
  )
  if (hourLines.length > 0) {
    result.openingHours = hourLines.slice(0, 7).join('\n')
  }

  // Dirección probable (calle, avenida, número o código postal)
  const addressLine = lines.find(
    (l) =>
      !l.startsWith('http') &&
      !l.includes('@') &&
      /(^\d+\s+[a-zA-Z]|ave|av\.|calle|blvd|st\.|street|rd\.|road|ca\s+\d{5}|tx\s+\d{5}|c\.p\.|col\.)/i.test(l),
  )
  if (addressLine) {
    result.address = addressLine
  }

  return result
}
