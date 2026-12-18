import type { SectionKey, SiteConfig } from '../types/site'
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

  if (isSplit) {
    return `<section id="hero" class="hero">
  ${renderImg(hero.backgroundImage, 'hero-bg', true)}
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="container hero-content">
    <div class="hero-split">
      <div class="hero-center">
        ${hero.eyebrow ? `<span class="eyebrow">${escHtml(hero.eyebrow)}</span>` : ''}
        <h1>${escHtml(hero.headline || business.name)}</h1>
        ${hero.subheadline ? `<p class="lead">${escHtml(hero.subheadline)}</p>` : ''}
        <div class="hero-ctas">${orderBtn}${reserveBtn}</div>
        ${extraLinksHtml}
      </div>
      <div class="hero-card">
        ${business.logo?.url ? renderImg(business.logo, 'hero-logo', true) : ''}
        <h2 style="color:#fff;font-size:1.55rem;margin-bottom:.35rem">${escHtml(business.name)}</h2>
        ${business.tagline ? `<p style="color:rgba(255,255,255,.84);margin-bottom:1rem">${escHtml(business.tagline)}</p>` : ''}
        ${metaBar}
      </div>
    </div>
  </div>
</section>`
  }

  return `<section id="hero" class="hero">
  ${renderImg(hero.backgroundImage, 'hero-bg', true)}
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="container hero-content">
    <div class="hero-center">
      ${business.logo?.url ? renderImg(business.logo, 'hero-logo', true) : ''}
      ${hero.eyebrow ? `<span class="eyebrow">${escHtml(hero.eyebrow)}</span>` : ''}
      <h1>${escHtml(hero.headline || business.name)}</h1>
      ${hero.subheadline ? `<p class="lead">${escHtml(hero.subheadline)}</p>` : ''}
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

  switch (key) {
    case 'hero':
      return renderHeroSection(site)

    case 'about': {
      const { about } = site
      const imgs = about.images.filter((i) => i.url)
      return `<section id="about" class="section${altClass}">
  <div class="container split-grid">
    <div>
      ${about.subtitle ? `<span class="eyebrow">${escHtml(about.subtitle)}</span>` : ''}
      <h2>${escHtml(about.title)}</h2>
      ${renderParagraphs(about.paragraphs)}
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
      return `<section id="menu" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${menuHighlights.subtitle ? `<span class="eyebrow">${escHtml(menuHighlights.subtitle)}</span>` : ''}
      <h2>${escHtml(menuHighlights.title)}</h2>
    </div>
    <div class="menu-grid">
      ${menuHighlights.items
        .map(
          (item) => `<article class="menu-item">
        ${item.badge ? `<span class="badge">${escHtml(item.badge)}</span>` : ''}
        <div class="menu-item-top">
          <h3>${escHtml(item.name)}</h3>
          <span class="menu-price">${escHtml(item.price)}</span>
        </div>
        ${item.description ? `<p style="margin:0;font-size:.94rem">${escHtml(item.description)}</p>` : ''}
      </article>`,
        )
        .join('')}
    </div>
    <div style="text-align:center;margin-top:2rem">${renderOrderCta(site, 'btn btn-primary')}</div>
  </div>
</section>`
    }

    case 'promo': {
      const { promo } = site
      return `<section id="promo" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${promo.subtitle ? `<span class="eyebrow">${escHtml(promo.subtitle)}</span>` : ''}
      <h2>${escHtml(promo.title)}</h2>
      ${promo.description ? `<p>${escHtml(promo.description)}</p>` : ''}
    </div>
    <div class="cards-3">
      ${promo.cards
        .map(
          (card) => `<article class="surface-card">
        ${card.badge ? `<span class="badge" style="margin-bottom:.65rem">${escHtml(card.badge)}</span>` : ''}
        <h3 style="font-size:1.2rem">${escHtml(card.title)}</h3>
        <p style="margin:0">${escHtml(card.subtitle)}</p>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`
    }

    case 'gallery': {
      const { gallery } = site
      const imgs = gallery.images.filter((i) => i.url)
      if (imgs.length === 0) return ''
      return `<section id="gallery" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${gallery.subtitle ? `<span class="eyebrow">${escHtml(gallery.subtitle)}</span>` : ''}
      <h2>${escHtml(gallery.title)}</h2>
    </div>
    <div class="gallery-grid">
      ${imgs
        .map(
          (img) => `<button type="button" class="photo-card gallery-btn" data-lightbox-src="${escHtml(safeUrl(img.url))}" data-lightbox-alt="${escHtml(img.alt)}" aria-label="${escHtml(img.alt)}">${renderImg(img, '')}</button>`,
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
      return `<section id="catering" class="section${altClass}">
  <div class="container split-grid">
    ${catering.image?.url ? `<div class="photo-card">${renderImg(catering.image, '')}</div>` : ''}
    <div>
      ${catering.subtitle ? `<span class="eyebrow">${escHtml(catering.subtitle)}</span>` : ''}
      <h2>${escHtml(catering.title)}</h2>
      ${renderParagraphs(catering.paragraphs)}
      ${
        ctaHref && catering.ctaLabel
          ? `<a class="btn btn-primary" href="${escHtml(ctaHref)}" target="_blank" rel="noopener noreferrer">${escHtml(catering.ctaLabel)}</a>`
          : ''
      }
    </div>
  </div>
</section>`
    }

    case 'delivery': {
      const { delivery } = site
      return `<section id="delivery" class="section${altClass}">
  <div class="container split-grid">
    <div>
      ${delivery.subtitle ? `<span class="eyebrow">${escHtml(delivery.subtitle)}</span>` : ''}
      <h2>${escHtml(delivery.title)}</h2>
      ${renderParagraphs(delivery.paragraphs)}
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
      return `<section id="reviews" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${testimonials.subtitle ? `<span class="eyebrow">${escHtml(testimonials.subtitle)}</span>` : ''}
      <h2>${escHtml(testimonials.title)}</h2>
    </div>
    <div class="cards-3">
      ${testimonials.items
        .map(
          (item) => `<blockquote class="surface-card" style="margin:0">
        <div style="display:flex;gap:3px;color:#f59e0b;margin-bottom:.6rem" aria-label="${item.rating} estrellas">${renderUiIcon('star').repeat(Math.max(1, Math.min(5, item.rating)))}</div>
        <p style="font-style:italic;color:var(--text)">"${escHtml(item.quote)}"</p>
        <footer style="font-size:.85rem;font-weight:700;color:var(--primary)">${escHtml(item.author)} · <span style="color:var(--muted);font-weight:500">${escHtml(item.source)}</span></footer>
      </blockquote>`,
        )
        .join('')}
    </div>
  </div>
</section>`
    }

    case 'info': {
      const { info, business } = site
      const hoursLabel = pickText('Horarios', 'Opening Hours', site)
      const phoneLabel = pickText('Teléfono y Contacto', 'Phone & Contact', site)
      const addressLabel = pickText('Dirección', 'Location', site)
      const mapBtnLabel = pickText('Abrir en Google Maps', 'Open in Google Maps', site)

      return `<section id="info" class="section${altClass}">
  <div class="container">
    <div class="section-head">
      ${info.subtitle ? `<span class="eyebrow">${escHtml(info.subtitle)}</span>` : ''}
      <h2>${escHtml(info.title)}</h2>
      ${info.extraNote ? `<p>${escHtml(info.extraNote)}</p>` : ''}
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
            ? `<a class="btn btn-outline" href="${escHtml(safeUrl(business.mapsUrl))}" target="_blank" rel="noopener noreferrer"${getBilingualAttr('Abrir en Google Maps', 'Open in Google Maps', site)}>${escHtml(mapBtnLabel)}</a>`
            : ''
        }
      </div>
    </div>
    ${
      info.showMapEmbed && info.mapEmbedUrl.trim()
        ? `<div style="margin-top:1.75rem;border-radius:var(--radius);overflow:hidden;border:1px solid var(--border)"><iframe title="Mapa de ${escHtml(business.name)}" src="${escHtml(safeUrl(info.mapEmbedUrl))}" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
        : ''
    }
  </div>
</section>`
    }
  }
}

const INTERACTIVE_JS = `(function(){
  var t=document.getElementById('mt-menu-toggle'),d=document.getElementById('mt-mobile-drawer');
  if(t&&d){t.addEventListener('click',function(){var open=d.classList.toggle('open');t.setAttribute('aria-expanded',String(open));});
  d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){d.classList.remove('open');t.setAttribute('aria-expanded','false');});});}
  var lb=document.getElementById('mt-lightbox'),lbi=document.getElementById('mt-lb-img'),lbc=document.getElementById('mt-lb-close');
  if(lb&&lbi){document.querySelectorAll('[data-lightbox-src]').forEach(function(b){b.addEventListener('click',function(){lbi.src=b.getAttribute('data-lightbox-src')||'';lbi.alt=b.getAttribute('data-lightbox-alt')||'';lb.classList.add('open');});});
  var closeLb=function(){lb.classList.remove('open');lbi.src='';};
  if(lbc)lbc.addEventListener('click',closeLb);
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});}
  var langBtn=document.getElementById('mt-lang-toggle');
  if(langBtn){var cur='es';langBtn.addEventListener('click',function(){cur=cur==='es'?'en':'es';document.documentElement.lang=cur;document.querySelectorAll('[data-es][data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+cur)||el.textContent;});});}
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
  if (hasSection('about')) navItems.push({ href: '#about', es: 'Historia', en: 'About' })
  if (hasSection('menuHighlights')) navItems.push({ href: '#menu', es: 'Menú', en: 'Menu' })
  if (hasSection('gallery')) navItems.push({ href: '#gallery', es: 'Galería', en: 'Gallery' })
  if (hasSection('info')) navItems.push({ href: '#info', es: 'Contacto', en: 'Contact' })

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
<header class="site-header">
  <div class="container nav-inner">
    <a href="#hero" class="brand-wrap">
      ${site.business.logo?.url ? `<img src="${escHtml(safeUrl(site.business.logo.url))}" alt="${escHtml(site.business.logo.alt || site.business.name)}" width="40" height="40" />` : ''}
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
        ${site.business.tagline ? `<p>${escHtml(site.business.tagline)}</p>` : ''}
        <div class="social-row">
          ${site.socials
            .filter((s) => s.url.trim())
            .map(
              (s) =>
                `<a class="social-btn" href="${escHtml(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(s.platform)}">${renderSocialIcon(s.platform)}</a>`,
            )
            .join('')}
        </div>
      </div>
      <div>
        <h3${getBilingualAttr('Contacto', 'Contact', site)}>${escHtml(pickText('Contacto', 'Contact', site))}</h3>
        ${site.business.address ? `<p>${escHtml(site.business.address)}${site.business.cityStateZip ? `, ${escHtml(site.business.cityStateZip)}` : ''}</p>` : ''}
        ${site.business.phone ? `<p><a href="tel:${escHtml(site.business.phone.replace(/[^+\d]/g, ''))}">${escHtml(site.business.phone)}</a></p>` : ''}
        ${site.business.email ? `<p><a href="mailto:${escHtml(site.business.email)}">${escHtml(site.business.email)}</a></p>` : ''}
      </div>
      <div>
        <h3${getBilingualAttr('Horarios', 'Hours', site)}>${escHtml(pickText('Horarios', 'Hours', site))}</h3>
        ${renderParagraphs(site.business.openingHours)}
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${year} ${escHtml(site.business.name)}.</span>
      <span>Powered by Menutech Maker Web</span>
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

/** Genera el paquete completo con archivos separados (HTML + CSS + JS + assets/*.webp + CNAME) */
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

export async function downloadStandaloneHtml(site: SiteConfig, slug: string): Promise<void> {
  const { saveAs } = await import('file-saver')
  const output = buildGeneratedSite(site)
  const blob = new Blob([output.html], { type: 'text/html;charset=utf-8' })
  saveAs(blob, `${slug || 'index'}.html`)
}

export async function downloadOptimizedZip(
  site: SiteConfig,
  slug: string,
  customDomain = '',
): Promise<number> {
  const [{ default: JSZip }, { saveAs }] = await Promise.all([
    import('jszip'),
    import('file-saver'),
  ])

  const bundle = buildProjectBundle(site, customDomain)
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
  return bundle.assets.length
}
