import type {
  ButtonStyle,
  CardStyle,
  HeadingScale,
  HeroLayout,
  NavbarStyle,
  SectionConfigItem,
  SectionKey,
  SiteConfig,
  SpacingScale,
  TemplateId,
} from '../types/site'

export interface TemplateMeta {
  id: TemplateId
  name: string
  tagline: string
  description: string
  bestFor: string
  badge: string
  previewAccent: string
  previewBg: string
}

export interface ColorPalette {
  id: string
  name: string
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
}

export interface FontPair {
  id: string
  name: string
  headingFont: string
  bodyFont: string
  googleFontsQuery: string
}

export type PresetIconKey = 'utensils' | 'pizza' | 'coffee' | 'flame' | 'fish' | 'beef'

export interface CuisinePreset {
  id: string
  label: string
  iconKey: PresetIconKey
  cuisine: string
  priceRange: '$' | '$$' | '$$$' | '$$$$'
  paletteId: string
  fontPairId: string
  recommendedTemplate: TemplateId
  tagline: string
  heroEyebrow: string
  heroHeadline: string
  heroSubheadline: string
  aboutTitle: string
  aboutSubtitle: string
  aboutParagraphs: string
  promoTitle: string
  promoSubtitle: string
  promoDescription: string
  promoCards: Array<{ badge: string; title: string; subtitle: string }>
  menuTitle: string
  menuSubtitle: string
  menuItems: Array<{ name: string; price: string; description: string; badge?: string }>
  cateringTitle: string
  cateringSubtitle: string
  cateringParagraphs: string
  deliveryTitle: string
  deliverySubtitle: string
  deliveryParagraphs: string
  testimonials: Array<{ author: string; rating: number; quote: string; source: string }>
}

export const TEMPLATE_DEFINITIONS: TemplateMeta[] = [
  {
    id: 'classic-editorial',
    name: 'Clásica Editorial',
    tagline: 'Evolución optimizada de Menutech',
    description:
      'Hero de impacto con logo centrado, botones dobles de pedido/reserva, historia dividida, galería limpia y banda de horarios.',
    bestFor: 'Restaurantes familiares y cocina tradicional',
    badge: 'Más popular',
    previewAccent: '#ea580c',
    previewBg: '#fffcf7',
  },
  {
    id: 'dark-luxe',
    name: 'Bistró Nocturno',
    tagline: 'Elegancia oscura de alta conversión',
    description:
      'Estética sofisticada en tonos oscuros y acentos dorados, ideal para resaltar platos estrella, cócteles y reservas.',
    bestFor: 'Steakhouse, bares, cocina de autor',
    badge: 'Alta gama',
    previewAccent: '#d97706',
    previewBg: '#0f172a',
  },
  {
    id: 'vibrant-street',
    name: 'Street & Express',
    tagline: 'Enfocada 100% en pedidos rápidos',
    description:
      'Tipografía audaz, tarjetas de promociones llamativas, menú destacado y barra móvil rápida para ordenar al instante.',
    bestFor: 'Taquerías, pizzerías, hamburguesas, dark kitchens',
    badge: 'Conversión',
    previewAccent: '#dc2626',
    previewBg: '#ffffff',
  },
  {
    id: 'minimal-nordic',
    name: 'Minimalista Café',
    tagline: 'Luminosa, limpia y orgánica',
    description:
      'Amplios espacios en blanco, esquinas suaves y lectura serena centrada en la experiencia artesanal.',
    bestFor: 'Cafeterías, panaderías, brunch y comida saludable',
    badge: 'Ligera',
    previewAccent: '#059669',
    previewBg: '#fafaf9',
  },
  {
    id: 'fine-split',
    name: 'Galería Asimétrica',
    tagline: 'Portada dividida de revista gastronómica',
    description:
      'Diseño contemporáneo con portada split, tarjetas limpias sin saturación y enfoque visual en platillos.',
    bestFor: 'Cocina de autor, mariscos, brunch y conceptos modernos',
    badge: 'Editorial',
    previewAccent: '#0284c7',
    previewBg: '#f8fafc',
  },
]

export function getTemplateLayoutDefaults(templateId: TemplateId): {
  siteColorMode: 'light' | 'dark'
  heroLayout: HeroLayout
  navbarStyle: NavbarStyle
  spacingScale: SpacingScale
  cardStyle: CardStyle
  buttonStyle: ButtonStyle
  headingScale: HeadingScale
  borderRadius: 'sharp' | 'rounded' | 'pill'
} {
  switch (templateId) {
    case 'dark-luxe':
      return {
        siteColorMode: 'dark',
        heroLayout: 'split',
        navbarStyle: 'glass',
        spacingScale: 'airy',
        cardStyle: 'bordered',
        buttonStyle: 'solid',
        headingScale: 'large',
        borderRadius: 'rounded',
      }
    case 'vibrant-street':
      return {
        siteColorMode: 'light',
        heroLayout: 'split',
        navbarStyle: 'solid',
        spacingScale: 'compact',
        cardStyle: 'shadow',
        buttonStyle: 'gradient',
        headingScale: 'impact',
        borderRadius: 'rounded',
      }
    case 'minimal-nordic':
      return {
        siteColorMode: 'light',
        heroLayout: 'compact',
        navbarStyle: 'glass',
        spacingScale: 'airy',
        cardStyle: 'bordered',
        buttonStyle: 'outline',
        headingScale: 'normal',
        borderRadius: 'pill',
      }
    case 'fine-split':
      return {
        siteColorMode: 'light',
        heroLayout: 'split',
        navbarStyle: 'transparent',
        spacingScale: 'airy',
        cardStyle: 'elevated',
        buttonStyle: 'solid',
        headingScale: 'large',
        borderRadius: 'sharp',
      }
    default:
      return {
        siteColorMode: 'light',
        heroLayout: 'centered',
        navbarStyle: 'glass',
        spacingScale: 'normal',
        cardStyle: 'shadow',
        buttonStyle: 'solid',
        headingScale: 'large',
        borderRadius: 'rounded',
      }
  }
}

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'menutech-warm',
    name: 'Menutech Naranja',
    primaryColor: '#f2741f',
    secondaryColor: '#1f3a44',
    backgroundColor: '#fffdf9',
    surfaceColor: '#ffffff',
    textColor: '#1e293b',
  },
  {
    id: 'fuego-mexicano',
    name: 'Fuego Mexicano',
    primaryColor: '#d9381e',
    secondaryColor: '#14532d',
    backgroundColor: '#fffaf5',
    surfaceColor: '#ffffff',
    textColor: '#1c1917',
  },
  {
    id: 'noir-dorado',
    name: 'Noir & Dorado',
    primaryColor: '#e5a93c',
    secondaryColor: '#f8fafc',
    backgroundColor: '#0f1115',
    surfaceColor: '#181c23',
    textColor: '#f1f5f9',
  },
  {
    id: 'trattoria-oliva',
    name: 'Trattoria Oliva',
    primaryColor: '#4d7c0f',
    secondaryColor: '#991b1b',
    backgroundColor: '#fefcf6',
    surfaceColor: '#ffffff',
    textColor: '#292524',
  },
  {
    id: 'cafe-crema',
    name: 'Café & Crema',
    primaryColor: '#854d0e',
    secondaryColor: '#292524',
    backgroundColor: '#faf7f2',
    surfaceColor: '#ffffff',
    textColor: '#1c1917',
  },
  {
    id: 'mariscos-costa',
    name: 'Costa Azul',
    primaryColor: '#0284c7',
    secondaryColor: '#0f172a',
    backgroundColor: '#f8fafc',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
  },
  {
    id: 'bistro-vino',
    name: 'Vino & Marfil',
    primaryColor: '#881337',
    secondaryColor: '#b45309',
    backgroundColor: '#fffbf7',
    surfaceColor: '#ffffff',
    textColor: '#1f2937',
  },
  {
    id: 'emerald-fresh',
    name: 'Verde Botánico',
    primaryColor: '#059669',
    secondaryColor: '#064e3b',
    backgroundColor: '#f9fbfa',
    surfaceColor: '#ffffff',
    textColor: '#111827',
  },
]

export const FONT_PAIRS: FontPair[] = [
  {
    id: 'editorial-luxury',
    name: 'Instrument Serif + Plus Jakarta Sans',
    headingFont: "'Instrument Serif', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800',
  },
  {
    id: 'bistro-modern',
    name: 'Fraunces + Manrope',
    headingFont: "'Fraunces', serif",
    bodyFont: "'Manrope', sans-serif",
    googleFontsQuery:
      'Fraunces:opsz,wght@9..144,600;9..144,700&family=Manrope:wght@400;500;600;700',
  },
  {
    id: 'street-display',
    name: 'Syne + DM Sans',
    headingFont: "'Syne', sans-serif",
    bodyFont: "'DM Sans', sans-serif",
    googleFontsQuery: 'DM+Sans:wght@400;500;700&family=Syne:wght@600;700;800',
  },
  {
    id: 'artisan-craft',
    name: 'Bricolage Grotesque + Plus Jakarta',
    headingFont: "'Bricolage Grotesque', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'gastronomy-classic',
    name: 'Cormorant Garamond + Jost',
    headingFont: "'Cormorant Garamond', serif",
    bodyFont: "'Jost', sans-serif",
    googleFontsQuery:
      'Cormorant+Garamond:wght@600;700&family=Jost:wght@400;500;600;700',
  },
  {
    id: 'boutique-editorial',
    name: 'Playfair Display + Urbanist',
    headingFont: "'Playfair Display', serif",
    bodyFont: "'Urbanist', sans-serif",
    googleFontsQuery:
      'Playfair+Display:wght@600;700&family=Urbanist:wght@400;500;600;700',
  },
]

export const SECTION_LABELS: Record<SectionKey, { name: string; description: string }> = {
  hero: { name: 'Portada (Hero)', description: 'Banner principal, logo y botones de acción' },
  about: { name: 'Nuestra Historia', description: 'Texto de marca con hasta 2 fotografías' },
  menuHighlights: { name: 'Platos Estrella', description: 'Tarjetas destacadas del menú con precios' },
  promo: { name: 'Promociones', description: 'Ofertas especiales, combos y descuentos' },
  gallery: { name: 'Galería Visual', description: 'Cuadrícula optimizada de platillos y ambiente' },
  catering: { name: 'Catering y Eventos', description: 'Servicio para fiestas y eventos privados' },
  delivery: { name: 'Entrega a Domicilio', description: 'Información de envíos y plataformas' },
  testimonials: { name: 'Reseñas', description: 'Opiniones de clientes para generar confianza' },
  info: { name: 'Horarios y Ubicación', description: 'Teléfono, dirección, horarios y mapa' },
}

export const DEFAULT_SECTIONS_ORDER: SectionConfigItem[] = [
  { id: 'hero', enabled: true },
  { id: 'about', enabled: true },
  { id: 'menuHighlights', enabled: true },
  { id: 'promo', enabled: true },
  { id: 'gallery', enabled: true },
  { id: 'catering', enabled: true },
  { id: 'delivery', enabled: true },
  { id: 'testimonials', enabled: true },
  { id: 'info', enabled: true },
]

/** Genera composiciones SVG editoriales limpias sin dependencias externas ni enlaces rotos */
export function makeSvgIllustration(
  title: string,
  subtitle: string,
  c1: string,
  c2: string,
  accent: string,
  mode: 'hero' | 'dish' | 'logo' = 'dish',
): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  let svg = ''
  if (mode === 'logo') {
    const initial = esc((title.trim()[0] || 'M').toUpperCase())
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="240" height="240" rx="120" fill="url(#g)"/><rect x="14" y="14" width="212" height="212" rx="106" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.65"/><text x="120" y="138" text-anchor="middle" fill="#ffffff" font-family="serif" font-size="94" font-weight="700">${initial}</text><text x="120" y="182" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="sans-serif" font-size="13" font-weight="600" letter-spacing="4">${esc(subtitle.slice(0, 14).toUpperCase())}</text></svg>`
  } else if (mode === 'hero') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c2}"/><stop offset="52%" stop-color="${c1}"/><stop offset="100%" stop-color="#090d14"/></linearGradient><radialGradient id="glowA" cx="25%" cy="30%" r="55%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient><radialGradient id="glowB" cx="78%" cy="75%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="720" fill="url(#bg)"/><rect width="1200" height="720" fill="url(#glowA)"/><rect width="1200" height="720" fill="url(#glowB)"/><path d="M0 540 C 340 460, 760 620, 1200 500 L 1200 720 L 0 720 Z" fill="rgba(0,0,0,0.28)"/><rect x="56" y="56" width="1088" height="608" rx="24" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/></svg>`
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><radialGradient id="dglow" cx="50%" cy="40%" r="50%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="800" height="600" fill="url(#dg)"/><rect width="800" height="600" fill="url(#dglow)"/><rect x="36" y="36" width="728" height="528" rx="20" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><path d="M260 350 A 140 140 0 0 1 540 350" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="2"/><line x1="220" y1="350" x2="580" y2="350" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/><text x="400" y="295" text-anchor="middle" fill="#ffffff" font-family="serif" font-size="34" font-weight="700">${esc(title)}</text><text x="400" y="405" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-family="sans-serif" font-size="15" letter-spacing="3">${esc(subtitle.toUpperCase())}</text></svg>`
  }

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const CUISINE_PRESETS: CuisinePreset[] = [
  {
    id: 'mexicana',
    label: 'Comida Mexicana / Taquería',
    iconKey: 'flame',
    cuisine: 'Mexicana',
    priceRange: '$$',
    paletteId: 'fuego-mexicano',
    fontPairId: 'editorial-luxury',
    recommendedTemplate: 'classic-editorial',
    tagline: 'Sabor tradicional hecho al momento',
    heroEyebrow: 'Cocina Mexicana Auténtica',
    heroHeadline: 'Sabor casero en cada platillo',
    heroSubheadline:
      'Tortillas hechas a mano, carnes asadas al carbón y salsas frescas preparadas todos los días.',
    aboutTitle: 'Nuestra Historia',
    aboutSubtitle: 'Tradición familiar',
    aboutParagraphs:
      'Nacimos con la ilusión de compartir las recetas de nuestra familia con ingredientes frescos de temporada.\nCada salsa, caldo y guiso se prepara diariamente a fuego lento para que disfrutes un ambiente cálido y auténtico.',
    promoTitle: 'Especiales de la Casa',
    promoSubtitle: 'Promociones semanales',
    promoDescription: 'Disfruta nuestras promociones especiales para compartir en familia o con amigos.',
    promoCards: [
      { badge: 'Martes', title: '2x1 en Tacos Tradicionales', subtitle: 'Válido en comedor y para llevar' },
      { badge: 'Combo', title: 'Paquete Familiar (20 Tacos)', subtitle: 'Incluye salsas, cebollitas y agua fresca' },
      { badge: 'Lunch', title: 'Menú del Mediodía', subtitle: 'Plato fuerte + bebida de 12:00 PM a 3:00 PM' },
    ],
    menuTitle: 'Platillos Estrella',
    menuSubtitle: 'Favoritos de nuestros clientes',
    menuItems: [
      {
        name: 'Tacos de Carne Asada',
        price: '$14.50',
        description: 'Orden de 4 tacos en tortilla hecha a mano con guacamole y salsa tatemada.',
        badge: 'Top ventas',
      },
      {
        name: 'Birria Quesatacos (3)',
        price: '$16.00',
        description: 'Crujientes con queso derretido, cebolla, cilantro y consomé caliente.',
        badge: 'Especialidad',
      },
      {
        name: 'Molcajete Mixto',
        price: '$29.99',
        description: 'Arrachera, pollo, camarones, nopales, queso fresco y salsa de molcajete.',
      },
      {
        name: 'Chilaquiles Divorciados',
        price: '$13.50',
        description: 'Totopos bañados en salsa roja y verde, crema, queso cotija y huevo al gusto.',
      },
    ],
    cateringTitle: 'Catering para Eventos',
    cateringSubtitle: 'Lleva nuestro sabor a tu fiesta',
    cateringParagraphs:
      'Atendemos bodas, cumpleaños, juntas corporativas y reuniones familiares.\nPreparamos taquizas completas, charolas de guisados, arroz, frijoles y aguas frescas.',
    deliveryTitle: 'Ordena Online o a Domicilio',
    deliverySubtitle: 'Rápido, caliente y directo a tu puerta',
    deliveryParagraphs:
      'Haz tu pedido en segundos desde tu celular para recoger en sucursal o recibir a domicilio sin complicaciones.',
    testimonials: [
      {
        author: 'Carlos Mendoza',
        rating: 5,
        quote: 'Los mejores quesatacos de la ciudad y las salsas tienen el punto exacto de picor.',
        source: 'Google Reviews',
      },
      {
        author: 'Laura Ramírez',
        rating: 5,
        quote: 'Excelente atención y el servicio de catering para nuestro evento fue puntual y delicioso.',
        source: 'Facebook',
      },
    ],
  },
  {
    id: 'italiana',
    label: 'Pizzería & Trattoria',
    iconKey: 'pizza',
    cuisine: 'Italiana / Pizza',
    priceRange: '$$',
    paletteId: 'trattoria-oliva',
    fontPairId: 'bistro-modern',
    recommendedTemplate: 'vibrant-street',
    tagline: 'Masa artesanal fermentada 48 horas',
    heroEyebrow: 'Horno de Leña',
    heroHeadline: 'Pizza artesanal y pasta fresca',
    heroSubheadline:
      'Ingredientes italianos importados, albahaca fresca y mozzarella fior di latte horneados al momento.',
    aboutTitle: 'La Trattoria',
    aboutSubtitle: 'Pasión por la masa madre',
    aboutParagraphs:
      'Fermentamos nuestra masa durante 48 horas para lograr bordes ligeros y crujientes.\nNuestras pastas se elaboran cada mañana siguiendo técnicas tradicionales italianas.',
    promoTitle: 'Noches de Pizza',
    promoSubtitle: 'Combos para compartir',
    promoDescription: 'Aprovecha nuestros paquetes especiales para cena en pareja o reunión.',
    promoCards: [
      { badge: 'Miércoles', title: '2 Pizzas Medianas x $26', subtitle: 'Elige entre Margarita, Pepperoni o 4 Quesos' },
      { badge: 'Dúo', title: 'Pasta + Copa de Vino', subtitle: 'Disponible de jueves a domingo en cena' },
      { badge: 'Familia', title: 'Combo Gigante + Pan de Ajo', subtitle: 'Pizza familiar de 18 pulgadas + refresco 2L' },
    ],
    menuTitle: 'Selección del Chef',
    menuSubtitle: 'Recién salidas del horno',
    menuItems: [
      {
        name: 'Pizza Margarita DOP',
        price: '$17.00',
        description: 'Tomate San Marzano, mozzarella fresca, albahaca y aceite de oliva extra virgen.',
        badge: 'Clásica',
      },
      {
        name: 'Diavola & Miel Picante',
        price: '$19.50',
        description: 'Pepperoni artesanal crujiente, queso provolone y toque de miel picante.',
        badge: 'Favorita',
      },
      {
        name: 'Fettuccine Alfredo Trufado',
        price: '$21.00',
        description: 'Pasta fresca en salsa cremosa de parmesano Reggiano con aceite de trufa.',
      },
      {
        name: 'Tiramisú de la Casa',
        price: '$9.50',
        description: 'Bizcocho savoiardi bañado en espresso y crema mascarpone.',
      },
    ],
    cateringTitle: 'Eventos y Barras de Pizza',
    cateringSubtitle: 'Catering italiano a la medida',
    cateringParagraphs:
      'Llevamos charolas de pasta, lasaña horneada, ensaladas César y pizzas recién hechas para grupos desde 15 hasta 200 personas.',
    deliveryTitle: 'Directo del Horno a tu Mesa',
    deliverySubtitle: 'Empaque térmico garantizado',
    deliveryParagraphs:
      'Ordena en línea sin filas y recibe tu pizza caliente con nuestra garantía de frescura.',
    testimonials: [
      {
        author: 'Andrea López',
        rating: 5,
        quote: 'La masa es súper ligera y el tiramisú es espectacular. Pedimos cada viernes.',
        source: 'Google Reviews',
      },
      {
        author: 'Marco Silva',
        rating: 5,
        quote: 'Muy rápido el pedido en línea y la pizza llegó hirviendo a casa.',
        source: 'Yelp',
      },
    ],
  },
  {
    id: 'cafe',
    label: 'Cafetería & Panadería',
    iconKey: 'coffee',
    cuisine: 'Cafetería & Brunch',
    priceRange: '$',
    paletteId: 'cafe-crema',
    fontPairId: 'boutique-editorial',
    recommendedTemplate: 'minimal-nordic',
    tagline: 'Café de especialidad y pan recién horneado',
    heroEyebrow: 'Specialty Coffee & Bakery',
    heroHeadline: 'Mañanas con aroma a café recién molido',
    heroSubheadline:
      'Granos de altura tostados semanalmente, repostería artesanal y desayunos todo el día.',
    aboutTitle: 'Nuestro Espacio',
    aboutSubtitle: 'Tostado artesanal',
    aboutParagraphs:
      'Trabajamos directamente con productores locales para ofrecerte extracciones limpias, lattes de temporada y panadería francesa horneada cada madrugada.',
    promoTitle: 'Desayunos & Mañanas',
    promoSubtitle: 'Combos de cafetería',
    promoDescription: 'Empieza el día con nuestros combos de café y pan dulce.',
    promoCards: [
      { badge: 'Mañana', title: 'Latte + Croissant $8.50', subtitle: 'Todos los días antes de las 11:00 AM' },
      { badge: 'Dulce', title: 'Caja de 6 Roles de Canela', subtitle: 'Recién glaseados para llevar a la oficina' },
      { badge: 'Brunch', title: 'Avocado Toast + Cold Brew', subtitle: 'Disponible todo el fin de semana' },
    ],
    menuTitle: 'Barra & Cocina',
    menuSubtitle: 'Favoritos de temporada',
    menuItems: [
      { name: 'Flat White de la Casa', price: '$5.25', description: 'Doble shot de espresso y leche sedosa.', badge: 'Barista' },
      { name: 'Chilaquiles & Brunch Bowl', price: '$14.00', description: 'Ingredientes orgánicos y salsa casera.' },
      { name: 'Croissant de Almendra', price: '$5.75', description: 'Hojaldre francés relleno de frangipane.' },
      { name: 'Matcha Ceremonial Helado', price: '$6.25', description: 'Leche de avena orgánica y miel.' },
    ],
    cateringTitle: 'Coffee Breaks Corporativos',
    cateringSubtitle: 'Cajas de café y repostería',
    cateringParagraphs:
      'Termos de café de especialidad, charolas de sándwiches gourmet y panadería artesanal para juntas y celebraciones.',
    deliveryTitle: 'Pick-Up Express',
    deliverySubtitle: 'Sin hacer fila',
    deliveryParagraphs: 'Ordena desde tu teléfono y pasa directo a barra por tu bebida y desayuno listo.',
    testimonials: [
      { author: 'Sofía Castro', rating: 5, quote: 'El mejor matcha y croissant de almendra de la zona.', source: 'Instagram' },
      { author: 'Diego Morales', rating: 5, quote: 'Excelente wifi, ambiente tranquilo y café increíble.', source: 'Google Reviews' },
    ],
  },
  {
    id: 'burgers',
    label: 'Burgers, Alitas & Grill',
    iconKey: 'utensils',
    cuisine: 'Hamburguesas & Grill',
    priceRange: '$$',
    paletteId: 'menutech-warm',
    fontPairId: 'street-display',
    recommendedTemplate: 'vibrant-street',
    tagline: 'Smash burgers jugosas y papas crujientes',
    heroEyebrow: '100% Carne Premium',
    heroHeadline: 'Smash Burgers hechas al momento',
    heroSubheadline:
      'Pan brioche tostado en mantequilla, doble carne sellada a la plancha, queso cheddar y salsa secreta.',
    aboutTitle: 'Nuestra Cocina',
    aboutSubtitle: 'Calidad sin atajos',
    aboutParagraphs:
      'Molemos carne fresca todos los días y preparamos nuestras salsas desde cero para lograr el balance perfecto entre crocante y jugoso.',
    promoTitle: 'Combos Explosivos',
    promoSubtitle: 'Más sabor por menos',
    promoDescription: 'Combos listos para quitar el antojo al instante.',
    promoCards: [
      { badge: 'Top', title: 'Combo Doble Smash + Papas', subtitle: 'Incluye bebida refill o malteada con descuento' },
      { badge: 'Jueves', title: 'Alitas Ilimitadas o 2x1', subtitle: 'Salsas BBQ, Mango Habanero y Buffalo' },
      { badge: 'Noche', title: 'Pack 4 Burgers + Aros', subtitle: 'Ideal para ver el partido en casa' },
    ],
    menuTitle: 'Las Más Pedidas',
    menuSubtitle: 'Directo de la plancha',
    menuItems: [
      { name: 'Double Classic Smash', price: '$13.99', description: 'Doble carne, doble cheddar, pepinillos y salsa de la casa.', badge: '#1' },
      { name: 'Truffle Bacon Burger', price: '$15.99', description: 'Tocino ahumado, cebolla caramelizada y alioli de trufa.' },
      { name: 'Boneless 12 Piezas', price: '$14.50', description: 'Crujientes, bañadas en tu salsa favorita con aderezo ranch.' },
      { name: 'Loaded Truffle Fries', price: '$8.50', description: 'Papas con queso fundido, cebollín y tocino.' },
    ],
    cateringTitle: 'Burger Bar para Fiestas',
    cateringSubtitle: 'Cajas para grupos y oficinas',
    cateringParagraphs: 'Cajas individuales o charolas de sliders y alitas calientes para todo tipo de eventos.',
    deliveryTitle: 'Pide en Línea Ahora',
    deliverySubtitle: 'Listo en 15 minutos',
    deliveryParagraphs: 'Ordena directo desde nuestra web para evitar comisiones extra y recibir tus combos calientes.',
    testimonials: [
      { author: 'Jorge Herrera', rating: 5, quote: 'Las papas cargadas y la doble smash nunca fallan.', source: 'Google Reviews' },
      { author: 'Valeria Ruiz', rating: 5, quote: 'Súper rápido el pedido para recoger.', source: 'Yelp' },
    ],
  },
  {
    id: 'sushi',
    label: 'Sushi & Cocina Asiática',
    iconKey: 'fish',
    cuisine: 'Japonesa / Sushi',
    priceRange: '$$$',
    paletteId: 'noir-dorado',
    fontPairId: 'gastronomy-classic',
    recommendedTemplate: 'dark-luxe',
    tagline: 'Cortes frescos y rollos de autor',
    heroEyebrow: 'Sushi Bar & Ramen',
    heroHeadline: 'Arte culinario japonés en cada bocado',
    heroSubheadline:
      'Pescado fresco seleccionado a diario, nigiris tradicionales, rollos flameados y ramen de cocción lenta.',
    aboutTitle: 'Filosofía Omotenashi',
    aboutSubtitle: 'Frescura y precisión',
    aboutParagraphs:
      'Combinamos técnicas japonesas clásicas con sabores contemporáneos en un ambiente íntimo y moderno.',
    promoTitle: 'Experiencias de la Barra',
    promoSubtitle: 'Martes a Jueves',
    promoDescription: 'Disfruta nuestra barra de rollos y cócteles de autor.',
    promoCards: [
      { badge: 'Happy Hour', title: 'Rollos Clásicos a $9.99', subtitle: 'De 3:00 PM a 6:00 PM en barra y salón' },
      { badge: 'Pareja', title: 'Bote Omakase (24 Piezas)', subtitle: 'Selección del itamae + 2 bebidas' },
      { badge: 'Tarde', title: 'Bowl + Gyozas Combo', subtitle: 'Perfecto para un almuerzo rápido y nutritivo' },
    ],
    menuTitle: 'Selección del Itamae',
    menuSubtitle: 'Cortes y rollos de autor',
    menuItems: [
      { name: 'Dragon Flame Roll', price: '$18.50', description: 'Camarón tempura, aguacate, anguila sellada y salsa unagi.', badge: 'Chef' },
      { name: 'Sashimi Deluxe (12 pzas)', price: '$26.00', description: 'Salmón, atún aleta azul y hamachi sobre hielo.' },
      { name: 'Tonkotsu Ramen', price: '$17.00', description: 'Caldo de 14 horas, chashu caramelizado y huevo ajitama.' },
      { name: 'Spicy Tuna Crispy Rice', price: '$14.50', description: 'Arroz crujiente con tártara de atún y jalapeño.' },
    ],
    cateringTitle: 'Botes de Sushi para Eventos',
    cateringSubtitle: 'Presentación impecable',
    cateringParagraphs: 'Charolas premium de sushi, nigiri y entradas japonesas listas para impresionar a tus invitados.',
    deliveryTitle: 'Empaque Frío de Precisión',
    deliverySubtitle: 'Frescura intacta',
    deliveryParagraphs: 'Ordena en línea o reserva tu mesa en la barra para vivir la experiencia completa.',
    testimonials: [
      { author: 'Kenji Takahashi', rating: 5, quote: 'Calidad excepcional en el pescado y el ramen tiene un caldo increíble.', source: 'Google Reviews' },
      { author: 'Fernanda Ríos', rating: 5, quote: 'El ambiente nocturno es precioso para cenar.', source: 'OpenTable' },
    ],
  },
  {
    id: 'steakhouse',
    label: 'Cortes & Fine Dining',
    iconKey: 'beef',
    cuisine: 'Cortes / Steakhouse',
    priceRange: '$$$$',
    paletteId: 'bistro-vino',
    fontPairId: 'gastronomy-classic',
    recommendedTemplate: 'dark-luxe',
    tagline: 'Cortes Prime añejados y cava selecta',
    heroEyebrow: 'Prime Steakhouse & Wine',
    heroHeadline: 'Cortes selectos a las brasas',
    heroSubheadline:
      'Maduración en seco, leña de mezquite, coctelería clásica y una cava curada para ocasiones inolvidables.',
    aboutTitle: 'La Parrilla',
    aboutSubtitle: 'Excelencia al fuego',
    aboutParagraphs:
      'Seleccionamos cortes USDA Prime y los sellamos a alta temperatura para conservar cada jugo natural.',
    promoTitle: 'Noches Especiales',
    promoSubtitle: 'Experiencia en salón',
    promoDescription: 'Reserva tu mesa para cenas privadas, aniversarios y noches de cata.',
    promoCards: [
      { badge: 'Cena', title: 'Tomahawk para Dos', subtitle: 'Acompañado de puré trufado y espárragos' },
      { badge: 'Vinos', title: '30% en Botellas Selectas', subtitle: 'Todos los miércoles en comedor' },
      { badge: 'Privado', title: 'Salón Ejecutivo', subtitle: 'Menús cerrados para cenas de negocios' },
    ],
    menuTitle: 'Cortes & Guarniciones',
    menuSubtitle: 'Directo del asador',
    menuItems: [
      { name: 'Ribeye Prime 16 oz', price: '$48.00', description: 'Marmoleo excepcional con mantequilla de ajo rostizado.', badge: 'Prime' },
      { name: 'Filete Mignon 10 oz', price: '$44.00', description: 'Corte tierno en reducción de vino tinto.' },
      { name: 'Mac & Cheese de Langosta', price: '$22.00', description: 'Queso gruyère gratinado y trozos de langosta.' },
      { name: 'Cheesecake Vasco', price: '$13.00', description: 'Cremoso por dentro con salsa de frutos rojos.' },
    ],
    cateringTitle: 'Cenas Privadas & Catering VIP',
    cateringSubtitle: 'Chef en sitio y servicio formal',
    cateringParagraphs: 'Organizamos cenas de gala, bodas y eventos ejecutivos con servicio completo de parrilla y sommelier.',
    deliveryTitle: 'Pick-Up Gourmet',
    deliverySubtitle: 'Listo en el término exacto',
    deliveryParagraphs: 'Reserva tu mesa con un clic o solicita tu corte favorito para recoger.',
    testimonials: [
      { author: 'Alejandro Vega', rating: 5, quote: 'El Ribeye en término medio es perfección pura.', source: 'Google Reviews' },
      { author: 'Patricia Núñez', rating: 5, quote: 'Servicio impecable para nuestro aniversario.', source: 'OpenTable' },
    ],
  },
]

export function createDefaultSiteConfig(
  presetId: string = 'mexicana',
  templateOverride?: TemplateId,
  customName?: string,
): SiteConfig {
  const preset = CUISINE_PRESETS.find((p) => p.id === presetId) ?? CUISINE_PRESETS[0]
  const palette = COLOR_PALETTES.find((p) => p.id === preset.paletteId) ?? COLOR_PALETTES[0]
  const templateId = templateOverride ?? preset.recommendedTemplate
  const name = customName?.trim() || (presetId === 'mexicana' ? 'Antojitos Como en Casa' : `Restaurante ${preset.cuisine}`)

  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  const layoutDefaults = getTemplateLayoutDefaults(templateId)

  return {
    templateId,
    siteLanguage: 'es',
    theme: {
      paletteId: palette.id,
      siteColorMode: layoutDefaults.siteColorMode,
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
      backgroundColor:
        layoutDefaults.siteColorMode === 'dark' ? '#0b0e14' : palette.backgroundColor,
      surfaceColor:
        layoutDefaults.siteColorMode === 'dark' ? '#141923' : palette.surfaceColor,
      textColor:
        layoutDefaults.siteColorMode === 'dark' ? '#f1f5f9' : palette.textColor,
      heroOverlayOpacity: 0.58,
      fontPairId: preset.fontPairId,
      borderRadius: layoutDefaults.borderRadius,
      heroLayout: layoutDefaults.heroLayout,
      navbarStyle: layoutDefaults.navbarStyle,
      spacingScale: layoutDefaults.spacingScale,
      cardStyle: layoutDefaults.cardStyle,
      buttonStyle: layoutDefaults.buttonStyle,
      headingScale: layoutDefaults.headingScale,
    },
    business: {
      name,
      tagline: preset.tagline,
      cuisine: preset.cuisine,
      priceRange: preset.priceRange,
      phone: '(555) 234-5678',
      email: `contacto@${slug || 'restaurante'}.com`,
      whatsapp: '5215512345678',
      address: 'Av. Principal #841, Centro',
      cityStateZip: 'El Centro, CA 92243',
      mapsUrl: 'https://maps.google.com/?q=El+Centro+CA',
      openingHours: 'Lun - Jue: 10:00 AM - 9:00 PM\nVie - Dom: 9:00 AM - 11:00 PM',
      logo: {
        id: 'logo-default',
        url: makeSvgIllustration(name, preset.cuisine, palette.primaryColor, palette.secondaryColor, '#ffffff', 'logo'),
        alt: `Logo de ${name}`,
        width: 240,
        height: 240,
      },
      faviconUrl: '',
    },
    ordering: {
      mode: 'direct_url',
      cuid: '',
      ruid: '',
      directUrl: 'https://menutech.io',
      openInNewTab: true,
      buttonLabelEs: 'Ver Menú y Ordenar',
      buttonLabelEn: 'See Menu & Order Now',
      extraLinks: [],
    },
    reservations: {
      mode: 'direct_url',
      ruid: '',
      directUrl: 'https://menutech.io',
      openInNewTab: true,
      buttonLabelEs: 'Reservar Mesa',
      buttonLabelEn: 'Table Reservation',
    },
    whatsappFloating: {
      enabled: true,
      prefilledMessage: `Hola, me gustaría información o hacer un pedido en ${name}.`,
    },
    sectionsOrder: DEFAULT_SECTIONS_ORDER.map((s) => ({ ...s })),
    hero: {
      backgroundImage: {
        id: 'hero-bg',
        url: makeSvgIllustration(name, preset.tagline, palette.secondaryColor, '#111827', palette.primaryColor, 'hero'),
        alt: `Ambiente principal de ${name}`,
        width: 1200,
        height: 720,
      },
      eyebrow: preset.heroEyebrow,
      headline: preset.heroHeadline,
      subheadline: preset.heroSubheadline,
      showAddress: true,
      showHoursBadge: true,
    },
    about: {
      title: preset.aboutTitle,
      subtitle: preset.aboutSubtitle,
      paragraphs: preset.aboutParagraphs,
      images: [
        {
          id: 'about-1',
          url: makeSvgIllustration(preset.menuItems[0]?.name || 'Especialidad', name, palette.primaryColor, palette.secondaryColor, '#fff', 'dish'),
          alt: `${preset.menuItems[0]?.name || 'Platillo de especialidad'} en ${name}`,
          width: 800,
          height: 600,
        },
        {
          id: 'about-2',
          url: makeSvgIllustration(preset.menuItems[1]?.name || 'Sabor Fresco', name, palette.secondaryColor, palette.primaryColor, '#fde68a', 'dish'),
          alt: `${preset.menuItems[1]?.name || 'Preparación artesanal'} en ${name}`,
          width: 800,
          height: 600,
        },
      ],
    },
    menuHighlights: {
      title: preset.menuTitle,
      subtitle: preset.menuSubtitle,
      items: preset.menuItems.map((item, idx) => ({
        id: `menu-${idx + 1}`,
        name: item.name,
        price: item.price,
        description: item.description,
        badge: item.badge,
      })),
    },
    promo: {
      title: preset.promoTitle,
      subtitle: preset.promoSubtitle,
      description: preset.promoDescription,
      cards: preset.promoCards.map((c, idx) => ({
        id: `promo-${idx + 1}`,
        ...c,
      })),
      images: [],
    },
    gallery: {
      title: 'Galería de Sabores',
      subtitle: 'Hecho con pasión todos los días',
      images: preset.menuItems.slice(0, 4).map((item, idx) => ({
        id: `gal-${idx + 1}`,
        url: makeSvgIllustration(
          item.name,
          item.price,
          idx % 2 === 0 ? palette.primaryColor : palette.secondaryColor,
          '#1e293b',
          '#fbbf24',
          'dish',
        ),
        alt: `${item.name} servido en ${name}`,
        width: 800,
        height: 600,
      })),
    },
    catering: {
      title: preset.cateringTitle,
      subtitle: preset.cateringSubtitle,
      paragraphs: preset.cateringParagraphs,
      ctaLabel: 'Cotizar Evento por WhatsApp',
      ctaUrl: '',
      image: {
        id: 'catering-img',
        url: makeSvgIllustration('Catering & Eventos', name, palette.secondaryColor, palette.primaryColor, '#ffffff', 'dish'),
        alt: `Servicio de catering de ${name}`,
        width: 800,
        height: 600,
      },
    },
    delivery: {
      title: preset.deliveryTitle,
      subtitle: preset.deliverySubtitle,
      paragraphs: preset.deliveryParagraphs,
      badges: ['Pickup Express', 'Envío a Domicilio', 'Pago Seguro'],
      image: {
        id: 'delivery-img',
        url: makeSvgIllustration('Pedidos Online', 'Rápido y caliente', palette.primaryColor, '#0f172a', '#fde047', 'dish'),
        alt: `Servicio a domicilio de ${name}`,
        width: 800,
        height: 600,
      },
    },
    testimonials: {
      title: 'Lo Que Dicen Nuestros Clientes',
      subtitle: 'Reseñas verificadas',
      items: preset.testimonials.map((t, idx) => ({
        id: `test-${idx + 1}`,
        ...t,
      })),
    },
    info: {
      title: 'Visítanos',
      subtitle: 'Horarios y Contacto',
      showMapEmbed: false,
      mapEmbedUrl: '',
      extraNote: 'Contamos con estacionamiento y servicio para llevar.',
    },
    socials: [
      { id: 'soc-1', platform: 'instagram', url: 'https://instagram.com/' },
      { id: 'soc-2', platform: 'facebook', url: 'https://facebook.com/' },
    ],
    seo: {
      metaTitle: `${name} | ${preset.cuisine} — Ordena en Línea`,
      metaDescription: `${name}: ${preset.heroSubheadline.slice(0, 115)} Ordena en línea o visítanos hoy.`,
      canonicalUrl: `https://${slug || 'mi-restaurante'}.menutech.io/`,
      ogImageUrl: '',
      keywords: `${name}, ${preset.cuisine}, comida a domicilio, ordenar en línea, restaurante`,
      enableSchemaJsonLd: true,
      customHeadCode: '',
    },
  }
}
