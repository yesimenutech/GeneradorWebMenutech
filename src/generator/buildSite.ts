import type { SectionKey, SiteConfig } from '../types/site'
import { prepareBilingualSite } from '../utils/autoTranslator'
import {
  buildFaviconDataUri,
  buildJsonLd,
  buildSharedCss,
  escHtml,
  getBilingualAttr,
  getFontPair,
  needsMenutechWidgetScript,
  pickText,
  renderImg,
  renderMotifDivider,
  renderOrderCta,
  renderReservationCta,
  renderSocialIcon,
  renderUiIcon,
  safeUrl,
} from './templates/shared'

export interface GeneratedSiteOutput {
  html: string
  minifiedBytes: number
  usesMenutechWidget: boolean
  sitemapXml: string
  robotsTxt: string
  manifestJson: string
}

export interface ProjectBundleFiles {
  indexHtml: string
  stylesCss: string
  mainJs: string
  cname: string
  sitemapXml: string
  robotsTxt: string
  manifestJson: string
  assets: Array<{ path: string; base64: string }>
}

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()
}

function renderParagraphs(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escHtml(line)}</p>`)
    .join('')
}

function renderBilingualParagraphs(
  esText: string,
  enText: string | undefined,
  site: SiteConfig,
): string {
  const esLines = esText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const enLines = (enText || esText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  return esLines
    .map((lineEs, i) => {
      const lineEn = enLines[i] ?? lineEs
      return `<p${getBilingualAttr(lineEs, lineEn, site)}>${escHtml(pickText(lineEs, lineEn, site))}</p>`
    })
    .join('')
}

function getPhAttr(esPh: string, enPh: string, site: SiteConfig): string {
  if (site.siteLanguage !== 'bilingual') return ''
  return ` data-es-ph="${escHtml(esPh)}" data-en-ph="${escHtml(enPh)}"`
}

function renderHeroSection(site: SiteConfig): string {
  const { hero, business, ordering } = site
  const isSplit = site.theme.heroLayout === 'split'
  const orderBtn = renderOrderCta(site, 'btn btn-primary')
  const reserveBtn = renderReservationCta(site, 'btn btn-secondary')
  const extraLinksHtml =
    ordering.extraLinks.length > 0
      ? `<div class="extra-links">${ordering.extraLinks
          .filter((l) => l.url.trim())
          .map(
            (l) =>
              `<a class="extra-pill" href="${escHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${escHtml(l.label)}</a>`,
          )
          .join('')}</div>`
      : ''

  const metaBits: string[] = []
  if (hero.showAddress && business.address.trim()) {
    metaBits.push(
      `<span>${renderUiIcon('pin')}<span>${escHtml(business.address)}${business.cityStateZip ? `, ${escHtml(business.cityStateZip)}` : ''}</span></span>`,
    )
  }
  if (hero.showHoursBadge && business.openingHours.trim()) {
    const firstHourLine = business.openingHours.split(/\r?\n/).find(Boolean) || ''
    if (firstHourLine) {
      metaBits.push(
        `<span>${renderUiIcon('clock')}<span>${escHtml(firstHourLine)}</span></span>`,
      )
    }
  }
  if (business.phone.trim()) {
    metaBits.push(
      `<a href="tel:${escHtml(business.phone.replace(/[^+\d]/g, ''))}">${renderUiIcon('phone')}<span>${escHtml(business.phone)}</span></a>`,
    )
  }

  const metaBar = metaBits.length > 0 ? `<div class="hero-meta">${metaBits.join('')}</div>` : ''
  const eyebrowEs = hero.eyebrow
  const eyebrowEn = hero.eyebrowEn || hero.eyebrow
  const headlineEs = hero.headline || business.name
  const headlineEn = hero.headlineEn || headlineEs
  const subEs = hero.subheadline
  const subEn = hero.subheadlineEn || hero.subheadline

  if (isSplit) {
    return `<section id="hero" class="hero">
  ${renderImg(hero.backgroundImage, 'hero-bg', true)}
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="hero-frame-border" aria-hidden="true"></div>
  <div class="container hero-content">
    <div class="hero-split">
      <div class="hero-center">
        ${eyebrowEs ? `<span class="eyebrow"${getBilingualAttr(eyebrowEs, eyebrowEn, site)}>${escHtml(pickText(eyebrowEs, eyebrowEn, site))}</span>` : ''}
        <h1${getBilingualAttr(headlineEs, headlineEn, site)}>${escHtml(pickText(headlineEs, headlineEn, site))}</h1>
        ${subEs ? `<p class="lead"${getBilingualAttr(subEs, subEn, site)}>${escHtml(pickText(subEs, subEn, site))}</p>` : ''}
        <div class="hero-ctas">${orderBtn}${reserveBtn}</div>
        ${extraLinksHtml}
      </div>
      <div class="hero-card">
        ${business.logo?.url ? renderImg(business.logo, 'hero-logo', true) : ''}
        <h2 style="color:#fff;font-size:1.6rem;margin-bottom:.35rem">${escHtml(business.name)}</h2>
        ${business.tagline ? `<p style="color:rgba(255,255,255,.86);margin-bottom:1rem"${getBilingualAttr(business.tagline, business.taglineEn || business.tagline, site)}>${escHtml(pickText(business.tagline, business.taglineEn || business.tagline, site))}</p>` : ''}
        ${metaBar}
      </div>
    </div>
  </div>
</section>`
  }

  return `<section id="hero" class="hero">
  ${renderImg(hero.backgroundImage, 'hero-bg', true)}
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="hero-frame-border" aria-hidden="true"></div>
  <div class="container hero-content">
    <div class="hero-center">
      ${business.logo?.url ? renderImg(business.logo, 'hero-logo', true) : ''}
      ${eyebrowEs ? `<span class="eyebrow"${getBilingualAttr(eyebrowEs, eyebrowEn, site)}>${escHtml(pickText(eyebrowEs, eyebrowEn, site))}</span>` : ''}
      <h1${getBilingualAttr(headlineEs, headlineEn, site)}>${escHtml(pickText(headlineEs, headlineEn, site))}</h1>
      ${subEs ? `<p class="lead"${getBilingualAttr(subEs, subEn, site)}>${escHtml(pickText(subEs, subEn, site))}</p>` : ''}
      <div class="hero-ctas">${orderBtn}${reserveBtn}</div>
      ${extraLinksHtml}
      ${metaBar}
    </div>
  </div>
</section>`
}

function renderSectionBlock(
  key: SectionKey,
  site: SiteConfig,
  altSurface: boolean,
): string {
  const altClass = altSurface ? ' section-alt' : ''
  const motif = renderMotifDivider(site.theme.motifStyle)

  switch (key) {
    case 'hero':
      return renderHeroSection(site)

    case 'about': {
      const { about } = site
      const imgs = about.images.filter((i) => i.url)
      const tEs = about.title
      const tEn = about.titleEn || about.title
      const sEs = about.subtitle
      const sEn = about.subtitleEn || about.subtitle
      const vEs = about.vision || ''
      const vEn = about.visionEn || vEs

      return `<section id="about" class="section${altClass}">
  <div class="container split-grid">
    <div>
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${renderBilingualParagraphs(about.paragraphs, about.paragraphsEn, site)}
      ${vEs.trim() ? `<div class="vision-box"><strong${getBilingualAttr('Visión:', 'Vision:', site)}>${escHtml(pickText('Visión:', 'Vision:', site))}</strong> <span${getBilingualAttr(vEs, vEn, site)}>${escHtml(pickText(vEs, vEn, site))}</span></div>` : ''}
    </div>
    ${
      imgs.length > 0
        ? `<div class="split-media${imgs.length === 1 ? ' single' : ''}">
      ${imgs.map((img) => `<div class="photo-card">${renderImg(img, '')}</div>`).join('')}
    </div>`
        : ''
    }
  </div>
</section>`
    }

    case 'menuHighlights': {
      const { menuHighlights } = site
      if (menuHighlights.items.length === 0) return ''
      const categories = Array.from(
        new Set(menuHighlights.items.map((i) => i.category?.trim() || 'Especialidades')),
      )
      const allLabel = pickText('Todo el Menú', 'Full Menu', site)
      const tEs = menuHighlights.title
      const tEn = menuHighlights.titleEn || menuHighlights.title
      const sEs = menuHighlights.subtitle
      const sEn = menuHighlights.subtitleEn || menuHighlights.subtitle

      return `<section id="menu" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
    </div>
    ${
      categories.length > 1
        ? `<div class="filter-tabs" role="tablist" aria-label="Categorías del menú">
      <button type="button" class="filter-tab active" data-menu-filter="all"${getBilingualAttr('Todo el Menú', 'Full Menu', site)}>${escHtml(allLabel)}</button>
      ${categories.map((cat) => `<button type="button" class="filter-tab" data-menu-filter="${escHtml(cat)}">${escHtml(cat)}</button>`).join('')}
    </div>`
        : ''
    }
    <div class="menu-grid">
      ${menuHighlights.items
        .map((item) => {
          const cat = item.category?.trim() || 'Especialidades'
          const nEs = item.name
          const nEn = item.nameEn || item.name
          const dEs = item.description
          const dEn = item.descriptionEn || item.description
          return `<article class="menu-item" data-menu-cat="${escHtml(cat)}">
        ${item.badge ? `<span class="badge">${escHtml(item.badge)}</span>` : ''}
        <div class="menu-item-top">
          <h3${getBilingualAttr(nEs, nEn, site)}>${escHtml(pickText(nEs, nEn, site))}</h3>
          <span class="menu-price">${escHtml(item.price)}</span>
        </div>
        ${dEs ? `<p style="margin:0;font-size:.93rem"${getBilingualAttr(dEs, dEn, site)}>${escHtml(pickText(dEs, dEn, site))}</p>` : ''}
      </article>`
        })
        .join('')}
    </div>
    <div style="text-align:center;margin-top:2.2rem">${renderOrderCta(site, 'btn btn-primary')}</div>
  </div>
</section>`
    }

    case 'promo': {
      const { promo } = site
      const tEs = promo.title
      const tEn = promo.titleEn || promo.title
      const sEs = promo.subtitle
      const sEn = promo.subtitleEn || promo.subtitle
      const dEs = promo.description
      const dEn = promo.descriptionEn || promo.description
      return `<section id="promo" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
      ${dEs ? `<p${getBilingualAttr(dEs, dEn, site)}>${escHtml(pickText(dEs, dEn, site))}</p>` : ''}
    </div>
    <div class="cards-3">
      ${promo.cards
        .map((card) => {
          const bEs = card.badge
          const bEn = card.badgeEn || card.badge
          const ctEs = card.title
          const ctEn = card.titleEn || card.title
          const csEs = card.subtitle
          const csEn = card.subtitleEn || card.subtitle
          return `<article class="surface-card">
        ${bEs ? `<span class="badge" style="margin-bottom:.65rem"${getBilingualAttr(bEs, bEn, site)}>${escHtml(pickText(bEs, bEn, site))}</span>` : ''}
        <h3 style="font-size:1.22rem"${getBilingualAttr(ctEs, ctEn, site)}>${escHtml(pickText(ctEs, ctEn, site))}</h3>
        <p style="margin:0"${getBilingualAttr(csEs, csEn, site)}>${escHtml(pickText(csEs, csEn, site))}</p>
      </article>`
        })
        .join('')}
    </div>
  </div>
</section>`
    }

    case 'gallery': {
      const { gallery } = site
      const facade = (gallery.facadeImages || []).filter((i) => i.url)
      const dishes = gallery.images.filter((i) => i.url)
      const allImgs = [
        ...facade.map((i) => ({ ...i, cat: 'fachada' as const })),
        ...dishes.map((i) => ({ ...i, cat: 'platillo' as const })),
      ]
      if (allImgs.length === 0) return ''
      const tEs = gallery.title
      const tEn = gallery.titleEn || gallery.title
      const sEs = gallery.subtitle
      const sEn = gallery.subtitleEn || gallery.subtitle

      return `<section id="gallery" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
    </div>
    ${
      facade.length > 0 && dishes.length > 0
        ? `<div class="filter-tabs" aria-label="Filtrar galería">
      <button type="button" class="filter-tab active" data-gal-filter="all"${getBilingualAttr('Todo', 'All', site)}>${escHtml(pickText('Todo', 'All', site))}</button>
      <button type="button" class="filter-tab" data-gal-filter="fachada"${getBilingualAttr('El Lugar y Fachada', 'Venue & Facade', site)}>${escHtml(pickText('El Lugar y Fachada', 'Venue & Facade', site))}</button>
      <button type="button" class="filter-tab" data-gal-filter="platillo"${getBilingualAttr('Platillos', 'Dishes', site)}>${escHtml(pickText('Platillos', 'Dishes', site))}</button>
    </div>`
        : ''
    }
    <div class="gallery-grid">
      ${allImgs
        .map(
          (img) => `<button type="button" class="photo-card gallery-btn" data-gal-item="${img.cat}" data-lightbox-src="${escHtml(safeUrl(img.url))}" data-lightbox-alt="${escHtml(img.alt)}" aria-label="${escHtml(img.alt)}">${renderImg(img, '')}</button>`,
        )
        .join('')}
    </div>
  </div>
</section>`
    }

    case 'catering': {
      const { catering, business } = site
      const waHref = business.whatsapp
        ? `https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola, me gustaría cotizar catering con ${business.name}.`)}`
        : ''
      const ctaHref = catering.ctaUrl.trim() ? safeUrl(catering.ctaUrl) : waHref
      const tEs = catering.title
      const tEn = catering.titleEn || catering.title
      const sEs = catering.subtitle
      const sEn = catering.subtitleEn || catering.subtitle
      const cEs = catering.ctaLabel
      const cEn = catering.ctaLabelEn || catering.ctaLabel
      return `<section id="catering" class="section${altClass}">
  <div class="container split-grid">
    ${catering.image?.url ? `<div class="photo-card">${renderImg(catering.image, '')}</div>` : ''}
    <div>
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${renderBilingualParagraphs(catering.paragraphs, catering.paragraphsEn, site)}
      ${
        ctaHref && cEs
          ? `<a class="btn btn-primary" href="${escHtml(ctaHref)}" target="_blank" rel="noopener noreferrer"${getBilingualAttr(cEs, cEn, site)}>${escHtml(pickText(cEs, cEn, site))}</a>`
          : ''
      }
    </div>
  </div>
</section>`
    }

    case 'delivery': {
      const { delivery } = site
      const tEs = delivery.title
      const tEn = delivery.titleEn || delivery.title
      const sEs = delivery.subtitle
      const sEn = delivery.subtitleEn || delivery.subtitle
      return `<section id="delivery" class="section${altClass}">
  <div class="container split-grid">
    <div>
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${renderBilingualParagraphs(delivery.paragraphs, delivery.paragraphsEn, site)}
      ${
        delivery.badges.length > 0
          ? `<div class="badges-row">${delivery.badges.map((b) => `<span class="badge">${escHtml(b)}</span>`).join('')}</div>`
          : ''
      }
      <div style="display:flex;flex-wrap:wrap;gap:.75rem">${renderOrderCta(site, 'btn btn-primary')}</div>
    </div>
    ${delivery.image?.url ? `<div class="photo-card">${renderImg(delivery.image, '')}</div>` : ''}
  </div>
</section>`
    }

    case 'testimonials': {
      const { testimonials } = site
      if (testimonials.items.length === 0) return ''
      const tEs = testimonials.title
      const tEn = testimonials.titleEn || testimonials.title
      const sEs = testimonials.subtitle
      const sEn = testimonials.subtitleEn || testimonials.subtitle
      return `<section id="reviews" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${sEs ? `<span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>` : ''}
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
    </div>
    <div class="cards-3">
      ${testimonials.items
        .map((item) => {
          const qEs = item.quote
          const qEn = item.quoteEn || item.quote
          return `<blockquote class="surface-card" style="margin:0">
        <div style="display:flex;gap:3px;color:var(--primary);margin-bottom:.65rem" aria-label="${item.rating} estrellas">${renderUiIcon('star').repeat(Math.max(1, Math.min(5, item.rating)))}</div>
        <p style="font-style:italic;color:var(--text)"${getBilingualAttr(`"${qEs}"`, `"${qEn}"`, site)}>"${escHtml(pickText(qEs, qEn, site))}"</p>
        <footer style="font-size:.85rem;font-weight:700;color:var(--wine)">${escHtml(item.author)} · <span style="color:var(--muted);font-weight:500">${escHtml(item.source)}</span></footer>
      </blockquote>`
        })
        .join('')}
    </div>
    ${
      testimonials.googleReviewsUrl?.trim()
        ? `<div style="text-align:center;margin-top:1.75rem"><a class="btn btn-outline" href="${escHtml(safeUrl(testimonials.googleReviewsUrl))}" target="_blank" rel="noopener noreferrer"${getBilingualAttr('Ver más reseñas en Google', 'Read more Google Reviews', site)}>${escHtml(pickText('Ver más reseñas en Google', 'Read more Google Reviews', site))}</a></div>`
        : ''
    }
  </div>
</section>`
    }

    case 'reservationForm': {
      const { reservationForm, business } = site
      const waDigits = business.whatsapp.replace(/\D/g, '')
      const tEs = reservationForm.title
      const tEn = reservationForm.titleEn || 'Book a Table or Contact Us'
      const sEs = reservationForm.subtitle
      const sEn = reservationForm.subtitleEn || 'Reservations & Inquiries'
      const dEs = reservationForm.description
      const dEn =
        reservationForm.descriptionEn ||
        'Send us your reservation details or inquiry and our team will confirm promptly.'
      return `<section id="reservas" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
      <p${getBilingualAttr(dEs, dEn, site)}>${escHtml(pickText(dEs, dEn, site))}</p>
    </div>

    <div class="res-form-wrap">
      <form id="mt-res-form" data-wa="${escHtml(waDigits)}" data-biz="${escHtml(business.name)}">
        <div class="form-grid">
          <div class="form-field">
            <label for="rf-name"${getBilingualAttr('Nombre completo', 'Full Name', site)}>${escHtml(pickText('Nombre completo', 'Full Name', site))}</label>
            <input id="rf-name" type="text" required placeholder="${escHtml(pickText('Ej. María López', 'e.g. Jane Doe', site))}"${getPhAttr('Ej. María López', 'e.g. Jane Doe', site)} />
          </div>
          <div class="form-field">
            <label for="rf-phone"${getBilingualAttr('Teléfono / WhatsApp', 'Phone / WhatsApp', site)}>${escHtml(pickText('Teléfono / WhatsApp', 'Phone / WhatsApp', site))}</label>
            <input id="rf-phone" type="tel" required placeholder="(555) 123-4567" />
          </div>
          <div class="form-field">
            <label for="rf-date"${getBilingualAttr('Fecha', 'Date', site)}>${escHtml(pickText('Fecha', 'Date', site))}</label>
            <input id="rf-date" type="date" required />
          </div>
          <div class="form-field">
            <label for="rf-guests"${getBilingualAttr('Personas y Hora', 'Party Size & Time', site)}>${escHtml(pickText('Personas y Hora', 'Party Size & Time', site))}</label>
            <input id="rf-guests" type="text" required placeholder="${escHtml(pickText('4 personas · 7:30 PM', '4 guests · 7:30 PM', site))}"${getPhAttr('4 personas · 7:30 PM', '4 guests · 7:30 PM', site)} />
          </div>
          <div class="form-field full">
            <label for="rf-notes"${getBilingualAttr('Notas o tipo de evento', 'Notes or Special Request', site)}>${escHtml(pickText('Notas o tipo de evento', 'Notes or Special Request', site))}</label>
            <textarea id="rf-notes" rows="2" placeholder="${escHtml(pickText('Mesa en terraza, cumpleaños, alergias...', 'Patio seating, birthday, allergies...', site))}"${getPhAttr('Mesa en terraza, cumpleaños, alergias...', 'Patio seating, birthday, allergies...', site)}></textarea>
          </div>
        </div>
        <div style="margin-top:1.2rem;display:flex;flex-wrap:wrap;gap:.75rem;justify-content:flex-end">
          <button type="submit" class="btn btn-primary">${renderUiIcon('calendar')}<span${getBilingualAttr('Confirmar Solicitud', 'Submit Request', site)}>${escHtml(pickText('Confirmar Solicitud', 'Submit Request', site))}</span></button>
        </div>
      </form>
      <div id="mt-res-success" class="form-success" role="status">
        <span${getBilingualAttr(reservationForm.successMessageEs, reservationForm.successMessageEn, site)}>${escHtml(pickText(reservationForm.successMessageEs, reservationForm.successMessageEn, site))}</span>
        ${reservationForm.sendToWhatsApp && waDigits ? `<div style="margin-top:.75rem"><a id="mt-res-wa-link" class="btn btn-secondary" href="#" target="_blank" rel="noopener noreferrer">${renderSocialIcon('whatsapp')} <span${getBilingualAttr('Enviar por WhatsApp', 'Send via WhatsApp', site)}>${escHtml(pickText('Enviar por WhatsApp', 'Send via WhatsApp', site))}</span></a></div>` : ''}
      </div>
    </div>
  </div>
</section>`
    }

    case 'info': {
      const { info, business } = site
      const hoursLabel = pickText('Horarios', 'Opening Hours', site)
      const phoneLabel = pickText('Teléfono y Contacto', 'Phone & Contact', site)
      const addressLabel = pickText('Dirección', 'Location', site)
      const mapBtnLabel = pickText('Cómo llegar en Google Maps', 'Get Directions on Maps', site)
      const tEs = info.title
      const tEn = info.titleEn || 'Location & Hours'
      const sEs = info.subtitle
      const sEn = info.subtitleEn || 'Visit Us'
      const nEs = info.extraNote
      const nEn = info.extraNoteEn || info.extraNote

      const fullAddr = [business.address, business.cityStateZip].filter(Boolean).join(', ')
      const autoMapSrc =
        info.mapEmbedUrl.trim() ||
        (info.autoMapFromAddress && fullAddr
          ? `https://maps.google.com/maps?q=${encodeURIComponent(fullAddr)}&output=embed`
          : '')

      return `<section id="info" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow"${getBilingualAttr(sEs, sEn, site)}>${escHtml(pickText(sEs, sEn, site))}</span>
      <h2${getBilingualAttr(tEs, tEn, site)}>${escHtml(pickText(tEs, tEn, site))}</h2>
      ${motif}
      ${nEs ? `<p${getBilingualAttr(nEs, nEn, site)}>${escHtml(pickText(nEs, nEn, site))}</p>` : ''}
    </div>
    <div class="cards-3">
      <div class="surface-card">
        <h3${getBilingualAttr('Horarios', 'Opening Hours', site)}>${escHtml(hoursLabel)}</h3>
        ${renderParagraphs(business.openingHours)}
      </div>
      <div class="surface-card">
        <h3${getBilingualAttr('Teléfono y Contacto', 'Phone & Contact', site)}>${escHtml(phoneLabel)}</h3>
        ${business.phone ? `<p><a href="tel:${escHtml(business.phone.replace(/[^+\d]/g, ''))}" style="font-weight:700;color:var(--primary)">${escHtml(business.phone)}</a></p>` : ''}
        ${business.email ? `<p><a href="mailto:${escHtml(business.email)}">${escHtml(business.email)}</a></p>` : ''}
      </div>
      <div class="surface-card">
        <h3${getBilingualAttr('Dirección', 'Location', site)}>${escHtml(addressLabel)}</h3>
        <p>${escHtml(business.address)}${business.cityStateZip ? `<br/>${escHtml(business.cityStateZip)}` : ''}</p>
        ${
          business.mapsUrl
            ? `<a class="btn btn-outline" href="${escHtml(safeUrl(business.mapsUrl))}" target="_blank" rel="noopener noreferrer"${getBilingualAttr('Cómo llegar en Google Maps', 'Get Directions on Maps', site)}>${escHtml(mapBtnLabel)}</a>`
            : ''
        }
      </div>
    </div>
    ${
      info.showMapEmbed && autoMapSrc
        ? `<div style="margin-top:2rem;border-radius:var(--radius);overflow:hidden;border:1px solid var(--border);box-shadow:0 14px 30px -18px rgba(0,0,0,0.25)"><iframe title="Mapa de ${escHtml(business.name)}" src="${escHtml(safeUrl(autoMapSrc))}" width="100%" height="340" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
        : ''
    }
  </div>
</section>`
    }
  }
}

const INTERACTIVE_JS = `(function(){
  var y=document.getElementById('mt-year');if(y){y.textContent=String(new Date().getFullYear());}
  var t=document.getElementById('mt-menu-toggle'),d=document.getElementById('mt-mobile-drawer');
  if(t&&d){t.addEventListener('click',function(){var open=d.classList.toggle('open');t.setAttribute('aria-expanded',String(open));});
  d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){d.classList.remove('open');t.setAttribute('aria-expanded','false');});});}
  var lb=document.getElementById('mt-lightbox'),lbi=document.getElementById('mt-lb-img'),lbc=document.getElementById('mt-lb-close');
  if(lb&&lbi){document.querySelectorAll('[data-lightbox-src]').forEach(function(b){b.addEventListener('click',function(){lbi.src=b.getAttribute('data-lightbox-src')||'';lbi.alt=b.getAttribute('data-lightbox-alt')||'';lb.classList.add('open');});});
  var closeLb=function(){lb.classList.remove('open');lbi.src='';};
  if(lbc)lbc.addEventListener('click',closeLb);
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});}
  var mTabs=document.querySelectorAll('[data-menu-filter]');
  mTabs.forEach(function(btn){btn.addEventListener('click',function(){
    mTabs.forEach(function(x){x.classList.remove('active');});btn.classList.add('active');
    var cat=btn.getAttribute('data-menu-filter');
    document.querySelectorAll('[data-menu-cat]').forEach(function(el){
      el.style.display=(cat==='all'||el.getAttribute('data-menu-cat')===cat)?'flex':'none';
    });
  });});
  var gTabs=document.querySelectorAll('[data-gal-filter]');
  gTabs.forEach(function(btn){btn.addEventListener('click',function(){
    gTabs.forEach(function(x){x.classList.remove('active');});btn.classList.add('active');
    var f=btn.getAttribute('data-gal-filter');
    document.querySelectorAll('[data-gal-item]').forEach(function(el){
      el.style.display=(f==='all'||el.getAttribute('data-gal-item')===f)?'block':'none';
    });
  });});
  var rf=document.getElementById('mt-res-form'),rs=document.getElementById('mt-res-success'),rwa=document.getElementById('mt-res-wa-link');
  if(rf&&rs){rf.addEventListener('submit',function(e){
    e.preventDefault();
    var n=document.getElementById('rf-name').value,p=document.getElementById('rf-phone').value,dt=document.getElementById('rf-date').value,g=document.getElementById('rf-guests').value,nt=document.getElementById('rf-notes').value;
    rs.classList.add('show');
    if(rwa){var wa=rf.getAttribute('data-wa'),biz=rf.getAttribute('data-biz');var msg='Hola '+biz+', solicitud de reserva: '+n+' ('+p+') · Fecha: '+dt+' · '+g+(nt?' · Notas: '+nt:'');rwa.href='https://wa.me/'+wa+'?text='+encodeURIComponent(msg);}
  });}
  var langBtn=document.getElementById('mt-lang-toggle');
  if(langBtn){var cur=document.documentElement.lang==='en'?'en':'es';langBtn.addEventListener('click',function(){
    cur=cur==='es'?'en':'es';document.documentElement.lang=cur;
    langBtn.textContent=cur==='es'?'ES | EN':'EN | ES';
    document.querySelectorAll('[data-es][data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+cur)||el.textContent;});
    document.querySelectorAll('[data-es-ph][data-en-ph]').forEach(function(el){el.setAttribute('placeholder',el.getAttribute('data-'+cur+'-ph')||el.getAttribute('placeholder')||'');});
  });}
})();`

function renderDocumentParts(site: SiteConfig, externalAssetsMode: boolean) {
  const font = getFontPair(site.theme.fontPairId)
  const rawCss = buildSharedCss(site)
  const cssMinified = minifyCss(rawCss)
  const usesMenutechWidget = needsMenutechWidgetScript(site)
  const favicon = buildFaviconDataUri(site)
  const htmlLang = site.siteLanguage === 'en' ? 'en' : 'es'

  const enabledSections = site.sectionsOrder.filter((s) => s.enabled)
  let nonHeroIdx = 0
  const bodySectionsHtml = enabledSections
    .map((sec) => {
      const isAlt = sec.id !== 'hero' && nonHeroIdx++ % 2 === 1
      return renderSectionBlock(sec.id, site, isAlt)
    })
    .filter(Boolean)
    .join('\n')

  const hasSection = (k: SectionKey) => enabledSections.some((s) => s.id === k)
  const navItems: Array<{ href: string; es: string; en: string }> = [
    { href: '#hero', es: 'Inicio', en: 'Home' },
  ]
  if (hasSection('about')) navItems.push({ href: '#about', es: 'Nosotros', en: 'About' })
  if (hasSection('menuHighlights')) navItems.push({ href: '#menu', es: 'Menú', en: 'Menu' })
  if (hasSection('gallery')) navItems.push({ href: '#gallery', es: 'Galería', en: 'Gallery' })
  if (hasSection('reservationForm')) navItems.push({ href: '#reservas', es: 'Reservas', en: 'Reserve' })
  if (hasSection('info')) navItems.push({ href: '#info', es: 'Ubicación', en: 'Location' })

  const navLinksHtml = navItems
    .map(
      (n) =>
        `<a href="${n.href}"${getBilingualAttr(n.es, n.en, site)}>${escHtml(pickText(n.es, n.en, site))}</a>`,
    )
    .join('')

  const langSwitcher =
    site.siteLanguage === 'bilingual'
      ? `<button type="button" id="mt-lang-toggle" class="lang-btn" aria-label="Cambiar idioma">ES | EN</button>`
      : ''

  const waDigits = site.business.whatsapp.replace(/\D/g, '')
  const waButtonHtml =
    site.whatsappFloating.enabled && waDigits
      ? `<a class="wa-float" href="https://wa.me/${escHtml(waDigits)}?text=${encodeURIComponent(site.whatsappFloating.prefilledMessage || '')}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">${renderSocialIcon('whatsapp')}</a>`
      : ''

  const stickyMobileBar =
    site.templateId === 'vibrant-street'
      ? `<div class="mobile-sticky-bar">${renderOrderCta(site, 'btn btn-primary')}${site.business.phone ? `<a class="btn btn-secondary" href="tel:${escHtml(site.business.phone.replace(/[^+\d]/g, ''))}">${renderUiIcon('phone')}<span>${escHtml(pickText('Llamar', 'Call', site))}</span></a>` : ''}</div>`
      : ''

  const year = new Date().getFullYear()
  const canonical = site.seo.canonicalUrl.trim() || 'https://example.com/'
  const ogImg = site.seo.ogImageUrl.trim() || site.hero.backgroundImage?.url || ''

  const widgetHead = usesMenutechWidget
    ? `<link rel="stylesheet" href="https://www.fbgcdn.com/embedder/css/order-online.css" />`
    : ''
  const widgetScript = usesMenutechWidget
    ? `<script src="https://www.fbgcdn.com/embedder/js/ewm2.js" defer async></script>`
    : ''

  const styleBlock = externalAssetsMode
    ? `<link rel="stylesheet" href="css/styles.css" />`
    : `<style>${cssMinified}</style>`
  const scriptBlock = externalAssetsMode
    ? `<script src="js/main.js" defer></script>`
    : `<script>${INTERACTIVE_JS}</script>`

  const topRibbon =
    site.business.cuisine || site.business.address
      ? `<div class="top-ribbon">${escHtml(site.business.cuisine)}${site.business.address ? ` · ${escHtml(site.business.address)}` : ''}${site.business.phone ? ` · ${escHtml(site.business.phone)}` : ''}</div>`
      : ''

  const html = `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(site.seo.metaTitle || site.business.name)}</title>
  <meta name="description" content="${escHtml(site.seo.metaDescription || site.hero.subheadline)}" />
  ${site.seo.keywords ? `<meta name="keywords" content="${escHtml(site.seo.keywords)}" />` : ''}
  <meta name="robots" content="index, follow" />
  ${site.seo.canonicalUrl ? `<link rel="canonical" href="${escHtml(safeUrl(site.seo.canonicalUrl))}" />` : ''}
  <link rel="icon" href="${escHtml(favicon)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escHtml(site.seo.metaTitle || site.business.name)}" />
  <meta property="og:description" content="${escHtml(site.seo.metaDescription || site.hero.subheadline)}" />
  ${ogImg && !ogImg.startsWith('data:') ? `<meta property="og:image" content="${escHtml(safeUrl(ogImg))}" />` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=${font.googleFontsQuery}&display=swap" rel="stylesheet" />
  ${widgetHead}
  ${styleBlock}
  ${buildJsonLd(site)}
  ${site.seo.customHeadCode || ''}
</head>
<body>
${topRibbon}
<header class="site-header">
  <div class="container nav-inner">
    <a href="#hero" class="brand-wrap">
      ${site.business.logo?.url ? `<img src="${escHtml(safeUrl(site.business.logo.url))}" alt="${escHtml(site.business.logo.alt || site.business.name)}" width="42" height="42" />` : ''}
      <span>${escHtml(site.business.name)}</span>
    </a>
    <nav class="nav-links" aria-label="Navegación principal">${navLinksHtml}</nav>
    <div class="nav-actions">
      ${langSwitcher}
      <div class="desktop-cta">${renderOrderCta(site, 'btn btn-primary')}</div>
      <button type="button" id="mt-menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="mt-mobile-drawer" aria-label="Menú">${renderUiIcon('menu')}</button>
    </div>
  </div>
  <div class="container mobile-drawer" id="mt-mobile-drawer">
    ${navLinksHtml}
    ${renderOrderCta(site, 'btn btn-primary')}
  </div>
</header>
<main>
${bodySectionsHtml}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <h3>${escHtml(site.business.name)}</h3>
        ${site.business.tagline ? `<p${getBilingualAttr(site.business.tagline, site.business.taglineEn || site.business.tagline, site)}>${escHtml(pickText(site.business.tagline, site.business.taglineEn || site.business.tagline, site))}</p>` : ''}
        <div class="social-row">
          ${site.socials
            .filter((s) => s.url.trim())
            .map(
              (s) =>
                `<a class="social-btn${s.platform === 'tiktok' ? ' tiktok-highlight' : ''}" href="${escHtml(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(s.platform)}">${renderSocialIcon(s.platform)}</a>`,
            )
            .join('')}
        </div>
      </div>
      <div>
        <h3${getBilingualAttr('Contacto', 'Contact', site)}>${escHtml(pickText('Contacto', 'Contact', site))}</h3>
        ${site.business.address ? `<p>${escHtml(site.business.address)}${site.business.cityStateZip ? `, ${escHtml(site.business.cityStateZip)}` : ''}</p>` : ''}
        ${site.business.phone ? `<p><a href="tel:${escHtml(businessPhoneHref(site.business.phone))}">${escHtml(site.business.phone)}</a></p>` : ''}
        ${site.business.email ? `<p><a href="mailto:${escHtml(site.business.email)}">${escHtml(site.business.email)}</a></p>` : ''}
      </div>
      <div>
        <h3${getBilingualAttr('Horarios', 'Hours', site)}>${escHtml(pickText('Horarios', 'Hours', site))}</h3>
        ${renderParagraphs(site.business.openingHours)}
      </div>
    </div>
    <div class="footer-bottom">
      <span>${escHtml(site.business.name)}</span>
      <span class="menutech-credit">© 2015 - <span id="mt-year">${year}</span> Powered by <a href="https://menutech.xyz/" target="_blank" rel="noopener noreferrer">Menutech</a></span>
    </div>
  </div>
</footer>
${waButtonHtml}
${stickyMobileBar}
<div class="lightbox" id="mt-lightbox" role="dialog" aria-modal="true" aria-label="Vista ampliada">
  <button type="button" class="lightbox-close" id="mt-lb-close" aria-label="Cerrar" style="display:inline-flex;align-items:center;justify-content:center">${renderUiIcon('close')}</button>
  <img id="mt-lb-img" src="" alt="" />
</div>
${scriptBlock}
${widgetScript}
</body>
</html>`

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escHtml(canonical)}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${canonical.replace(/\/$/, '')}/sitemap.xml
`

  const manifestJson = JSON.stringify(
    {
      name: site.business.name,
      short_name: site.business.name.slice(0, 18),
      description: site.seo.metaDescription || site.business.tagline,
      start_url: './',
      display: 'standalone',
      background_color: site.theme.backgroundColor,
      theme_color: site.theme.primaryColor,
    },
    null,
    2,
  )

  return {
    html,
    rawCss: rawCss.trim(),
    cssMinified,
    usesMenutechWidget,
    sitemapXml,
    robotsTxt,
    manifestJson,
  }
}

function businessPhoneHref(phone: string): string {
  return phone.replace(/[^+\d]/g, '')
}

export function buildGeneratedSite(site: SiteConfig): GeneratedSiteOutput {
  const parts = renderDocumentParts(site, false)
  return {
    html: parts.html,
    minifiedBytes: new Blob([parts.html]).size,
    usesMenutechWidget: parts.usesMenutechWidget,
    sitemapXml: parts.sitemapXml,
    robotsTxt: parts.robotsTxt,
    manifestJson: parts.manifestJson,
  }
}

export function buildProjectBundle(
  site: SiteConfig,
  customDomain: string,
): ProjectBundleFiles {
  const parts = renderDocumentParts(site, true)
  const assets: Array<{ path: string; base64: string }> = []
  let imgIndex = 1
  const seen = new Map<string, string>()

  const dataUriRegex = /data:image\/(webp|png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)/g
  const indexHtml = parts.html.replace(
    dataUriRegex,
    (fullMatch, ext: string, b64: string) => {
      const existing = seen.get(fullMatch)
      if (existing) return existing
      const cleanExt = ext === 'jpeg' ? 'jpg' : ext
      const relPath = `assets/img-${imgIndex++}.${cleanExt}`
      assets.push({ path: relPath, base64: b64 })
      seen.set(fullMatch, relPath)
      return relPath
    },
  )

  const cleanDomain = customDomain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')

  return {
    indexHtml,
    stylesCss: parts.rawCss,
    mainJs: INTERACTIVE_JS,
    cname: cleanDomain && !cleanDomain.endsWith('.github.io') ? cleanDomain : '',
    sitemapXml: parts.sitemapXml,
    robotsTxt: parts.robotsTxt,
    manifestJson: parts.manifestJson,
    assets,
  }
}

export async function downloadStandaloneHtml(site: SiteConfig, slug: string): Promise<SiteConfig> {
  const { saveAs } = await import('file-saver')
  const prepared = site.siteLanguage === 'bilingual' ? await prepareBilingualSite(site) : site
  const output = buildGeneratedSite(prepared)
  const blob = new Blob([output.html], { type: 'text/html;charset=utf-8' })
  saveAs(blob, `${slug || 'index'}.html`)
  return prepared
}

export async function downloadOptimizedZip(
  site: SiteConfig,
  slug: string,
  customDomain = '',
): Promise<{ assetsCount: number; preparedSite: SiteConfig }> {
  const [{ default: JSZip }, { saveAs }] = await Promise.all([
    import('jszip'),
    import('file-saver'),
  ])

  const prepared = site.siteLanguage === 'bilingual' ? await prepareBilingualSite(site) : site
  const bundle = buildProjectBundle(prepared, customDomain)
  const zip = new JSZip()

  zip.file('index.html', bundle.indexHtml)
  zip.file('css/styles.css', bundle.stylesCss)
  zip.file('js/main.js', bundle.mainJs)
  zip.file('.nojekyll', '')
  zip.file('sitemap.xml', bundle.sitemapXml)
  zip.file('robots.txt', bundle.robotsTxt)
  zip.file('manifest.webmanifest', bundle.manifestJson)

  if (bundle.cname) {
    zip.file('CNAME', bundle.cname)
  }

  for (const asset of bundle.assets) {
    zip.file(asset.path, asset.base64, { base64: true })
  }

  const content = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  })
  saveAs(content, `${slug || 'sitio-web'}-github-pages.zip`)
  return { assetsCount: bundle.assets.length, preparedSite: prepared }
}
