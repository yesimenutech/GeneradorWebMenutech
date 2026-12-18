import type {
  ButtonStyle,
  CardStyle,
  HeadingAnimation,
  HeadingScale,
  HeroLayout,
  ImageFrameStyle,
  MotifStyle,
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
  accentWine: string
  accentOlive: string
}

export interface FontPair {
  id: string
  name: string
  category: string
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
  motifStyle: MotifStyle
  recommendedTemplate: TemplateId
  tagline: string
  taglineEn: string
  heroEyebrow: string
  heroEyebrowEn: string
  heroHeadline: string
  heroHeadlineEn: string
  heroSubheadline: string
  heroSubheadlineEn: string
  aboutTitle: string
  aboutTitleEn: string
  aboutSubtitle: string
  aboutSubtitleEn: string
  aboutParagraphs: string
  aboutParagraphsEn: string
  promoTitle: string
  promoSubtitle: string
  promoDescription: string
  promoCards: Array<{ badge: string; title: string; subtitle: string }>
  menuTitle: string
  menuTitleEn: string
  menuSubtitle: string
  menuSubtitleEn: string
  menuItems: Array<{
    category: string
    name: string
    nameEn: string
    price: string
    description: string
    descriptionEn: string
    badge?: string
  }>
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
    name: 'Hacienda Editorial',
    tagline: 'Identidad artesanal y alta cocina tradicional',
    description:
      'Marcos arquitectónicos, separadores SVG culturales, logo protagonista, menú por categorías y formulario de reservas.',
    bestFor: 'Cocina mexicana, restaurantes familiares y parrillas',
    badge: 'Autor',
    previewAccent: '#c9a24b',
    previewBg: '#fbf7ef',
  },
  {
    id: 'dark-luxe',
    name: 'Noir & Champagne',
    tagline: 'Lujo nocturno con detalles dorados y vino',
    description:
      'Fondos profundos en negro obsidiana, tipografía de alta costura, tarjetas enmarcadas y presencia premium.',
    bestFor: 'Bar & Grill, Steakhouse, Alta Cocina Mexicana',
    badge: 'Alta gama',
    previewAccent: '#d4af37',
    previewBg: '#101218',
  },
  {
    id: 'vibrant-street',
    name: 'Fuego & Ritmo',
    tagline: 'Personalidad audaz enfocada en pedidos',
    description:
      'Cinta animada gastronómica, menú interactivo por pestañas, promociones destacadas y barra móvil de pedido inmediato.',
    bestFor: 'Taquerías, pizzerías, hamburguesas, dark kitchens',
    badge: 'Conversión',
    previewAccent: '#c2410c',
    previewBg: '#fff8f2',
  },
  {
    id: 'minimal-nordic',
    name: 'Atelier Botánico',
    tagline: 'Orgánica, luminosa y serena',
    description:
      'Encuadres en arco, motivos botánicos sutiles, espaciado editorial amplio y lectura fluida.',
    bestFor: 'Cafeterías, panaderías, brunch y cocina saludable',
    badge: 'Orgánica',
    previewAccent: '#556b2f',
    previewBg: '#faf7f2',
  },
  {
    id: 'fine-split',
    name: 'Revista Gastronómica',
    tagline: 'Portada asimétrica y collage de fachada',
    description:
      'Composición asimétrica tipo revista culinaria con galería separada de ambiente/fachada y platillos.',
    bestFor: 'Cocina de autor, mariscos, vinotecas y fusión',
    badge: 'Editorial',
    previewAccent: '#7b1e2b',
    previewBg: '#fefcf8',
  },
]

export const MOTIF_OPTIONS: Array<{ id: MotifStyle; label: string; desc: string }> = [
  { id: 'tacos-cantina', label: 'Tacos & Cantina SVG', desc: 'Taco artesanal ilustrado, chile, limón y papel picado' },
  { id: 'mexicana-artesanal', label: 'Mexicana Artesanal', desc: 'Rombos geométricos, vino y detalles olivo' },
  { id: 'elegante-bistro', label: 'Alta Gama / Bistró', desc: 'Filetes dorados dobles y ornamentos clásicos' },
  { id: 'pizza-horno', label: 'Pizza & Horno de Leña', desc: 'Rebanada artesanal SVG y ramas de olivo' },
  { id: 'cafe-artisan', label: 'Café & Panadería SVG', desc: 'Taza humeante ilustrada y hojas botánicas' },
  { id: 'mariscos-costa', label: 'Mariscos & Costa', desc: 'Olas marinas, concha estilizada y cítricos' },
  { id: 'sushi-zen', label: 'Sushi & Cocina Asiática', desc: 'Arco Torii minimalista y líneas zen' },
  { id: 'burgers-grill', label: 'Burgers & Grill', desc: 'Llama de parrilla SVG y cintas dinámicas' },
]

export const HEADING_ANIMATION_OPTIONS: Array<{ id: HeadingAnimation; label: string; desc: string }> = [
  { id: 'fade-up', label: 'Entrada Suave (Fade Up)', desc: 'Despliegue limpio al cargar la portada' },
  { id: 'shimmer-gold', label: 'Brillo Metálico / Dorado', desc: 'Destello animado continuo sobre el título' },
  { id: 'neon-glow', label: 'Resplandor Cantina / Bar', desc: 'Pulso luminoso elegante con color de marca' },
  { id: 'stamp-reveal', label: 'Sello Artesanal', desc: 'Entrada con escala firme tipo rótulo clásico' },
  { id: 'letter-breathe', label: 'Respiración Editorial', desc: 'Expansión sutil de letras con estilo lujo' },
  { id: 'none', label: 'Estática (Sin animación)', desc: 'Texto fijo inmediato' },
]

export const IMAGE_FRAME_OPTIONS: Array<{ id: ImageFrameStyle; label: string }> = [
  { id: 'editorial-border', label: 'Doble Marco Editorial' },
  { id: 'arched', label: 'Arco Clásico' },
  { id: 'organic', label: 'Orgánico Suave' },
  { id: 'clean', label: 'Limpio Sin Marco' },
]

export function getTemplateLayoutDefaults(templateId: TemplateId): {
  siteColorMode: 'light' | 'dark'
  heroLayout: HeroLayout
  navbarStyle: NavbarStyle
  spacingScale: SpacingScale
  cardStyle: CardStyle
  buttonStyle: ButtonStyle
  headingScale: HeadingScale
  headingAnimation: HeadingAnimation
  borderRadius: 'sharp' | 'rounded' | 'pill'
  motifStyle: MotifStyle
  imageFrameStyle: ImageFrameStyle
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
        headingAnimation: 'shimmer-gold',
        borderRadius: 'rounded',
        motifStyle: 'elegante-bistro',
        imageFrameStyle: 'editorial-border',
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
        headingAnimation: 'stamp-reveal',
        borderRadius: 'rounded',
        motifStyle: 'tacos-cantina',
        imageFrameStyle: 'clean',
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
        headingAnimation: 'fade-up',
        borderRadius: 'pill',
        motifStyle: 'cafe-artisan',
        imageFrameStyle: 'arched',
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
        headingAnimation: 'letter-breathe',
        borderRadius: 'sharp',
        motifStyle: 'pizza-horno',
        imageFrameStyle: 'editorial-border',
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
        headingAnimation: 'fade-up',
        borderRadius: 'rounded',
        motifStyle: 'mexicana-artesanal',
        imageFrameStyle: 'editorial-border',
      }
  }
}

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'konga-luxe',
    name: 'Negro, Champagne & Marfil',
    primaryColor: '#c9a24b',
    secondaryColor: '#111318',
    backgroundColor: '#fbf7ef',
    surfaceColor: '#ffffff',
    textColor: '#18181b',
    accentWine: '#7b1e2b',
    accentOlive: '#556b2f',
  },
  {
    id: 'noir-dorado',
    name: 'Obsidiana & Oro Puro',
    primaryColor: '#d4af37',
    secondaryColor: '#f8fafc',
    backgroundColor: '#0e1015',
    surfaceColor: '#161922',
    textColor: '#f3efe6',
    accentWine: '#8c2332',
    accentOlive: '#6b7f3e',
  },
  {
    id: 'fuego-mexicano',
    name: 'Terracota & Agave',
    primaryColor: '#b93815',
    secondaryColor: '#14532d',
    backgroundColor: '#fdf8f2',
    surfaceColor: '#ffffff',
    textColor: '#1c1917',
    accentWine: '#7c2d12',
    accentOlive: '#3f6212',
  },
  {
    id: 'menutech-warm',
    name: 'Menutech Ámbar & Pizarra',
    primaryColor: '#e06319',
    secondaryColor: '#1b313a',
    backgroundColor: '#fffdf9',
    surfaceColor: '#ffffff',
    textColor: '#1e293b',
    accentWine: '#9a3412',
    accentOlive: '#365314',
  },
  {
    id: 'trattoria-oliva',
    name: 'Toscana Olivo & Chianti',
    primaryColor: '#4d7c0f',
    secondaryColor: '#7f1d1d',
    backgroundColor: '#fefcf6',
    surfaceColor: '#ffffff',
    textColor: '#292524',
    accentWine: '#881337',
    accentOlive: '#3f6212',
  },
  {
    id: 'cafe-crema',
    name: 'Espresso & Avena',
    primaryColor: '#78350f',
    secondaryColor: '#292524',
    backgroundColor: '#faf6ef',
    surfaceColor: '#ffffff',
    textColor: '#1c1917',
    accentWine: '#92400e',
    accentOlive: '#4d7c0f',
  },
  {
    id: 'bistro-vino',
    name: 'Vino & Marfil Parisino',
    primaryColor: '#881337',
    secondaryColor: '#b45309',
    backgroundColor: '#fffaf4',
    surfaceColor: '#ffffff',
    textColor: '#1f2937',
    accentWine: '#4c0519',
    accentOlive: '#65a30d',
  },
  {
    id: 'mariscos-costa',
    name: 'Azul Pacífico & Arena',
    primaryColor: '#0369a1',
    secondaryColor: '#0f172a',
    backgroundColor: '#f8fafc',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
    accentWine: '#0e7490',
    accentOlive: '#047857',
  },
]

export const FONT_PAIRS: FontPair[] = [
  {
    id: 'rye-jakarta',
    name: 'Rye + Plus Jakarta Sans',
    category: 'Mexicana Cantina & Rótulo',
    headingFont: "'Rye', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Plus+Jakarta+Sans:wght@400;500;600;700&family=Rye',
  },
  {
    id: 'shrikhand-dm',
    name: 'Shrikhand + DM Sans',
    category: 'Taquería Festiva & Retro',
    headingFont: "'Shrikhand', serif",
    bodyFont: "'DM Sans', sans-serif",
    googleFontsQuery:
      'DM+Sans:wght@400;500;700&family=Shrikhand',
  },
  {
    id: 'spicyrice-jakarta',
    name: 'Spicy Rice + Plus Jakarta',
    category: 'Tacos, Street & Antojitos',
    headingFont: "'Spicy Rice', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Plus+Jakarta+Sans:wght@400;500;600;700&family=Spicy+Rice',
  },
  {
    id: 'ewert-manrope',
    name: 'Ewert + Manrope',
    category: 'Grabado Artesanal & Mezcal',
    headingFont: "'Ewert', serif",
    bodyFont: "'Manrope', sans-serif",
    googleFontsQuery:
      'Ewert&family=Manrope:wght@400;500;600;700',
  },
  {
    id: 'oleo-jakarta',
    name: 'Oleo Script + Plus Jakarta',
    category: 'Rotulación Clásica Mexicana',
    headingFont: "'Oleo Script', cursive",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Oleo+Script:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'bungee-space',
    name: 'Bungee + Space Grotesk',
    category: 'Urbano / Impacto Moderno',
    headingFont: "'Bungee', sans-serif",
    bodyFont: "'Space Grotesk', sans-serif",
    googleFontsQuery:
      'Bungee&family=Space+Grotesk:wght@400;500;600;700',
  },
  {
    id: 'cinzel-jakarta',
    name: 'Cinzel + Plus Jakarta Sans',
    category: 'Lujo & Identidad Mexicana',
    headingFont: "'Cinzel', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'cormorant-proza',
    name: 'Cormorant Garamond + Proza Libre',
    category: 'Alta Cocina & Vino',
    headingFont: "'Cormorant Garamond', serif",
    bodyFont: "'Proza Libre', sans-serif",
    googleFontsQuery:
      'Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Proza+Libre:wght@400;500;600;700',
  },
  {
    id: 'editorial-luxury',
    name: 'Instrument Serif + Plus Jakarta Sans',
    category: 'Revista Culinaria',
    headingFont: "'Instrument Serif', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800',
  },
  {
    id: 'bodoni-jost',
    name: 'Bodoni Moda + Jost',
    category: 'Boutique & Cocktail Bar',
    headingFont: "'Bodoni Moda', serif",
    bodyFont: "'Jost', sans-serif",
    googleFontsQuery:
      'Bodoni+Moda:opsz,wght@6..96,600;6..96,700&family=Jost:wght@400;500;600;700',
  },
  {
    id: 'yeseva-mulish',
    name: 'Yeseva One + Mulish',
    category: 'Tradicional con Carácter',
    headingFont: "'Yeseva One', serif",
    bodyFont: "'Mulish', sans-serif",
    googleFontsQuery:
      'Mulish:wght@400;500;600;700&family=Yeseva+One',
  },
  {
    id: 'bistro-modern',
    name: 'Fraunces + Manrope',
    category: 'Artesanal Cálido',
    headingFont: "'Fraunces', serif",
    bodyFont: "'Manrope', sans-serif",
    googleFontsQuery:
      'Fraunces:opsz,wght@9..144,600;9..144,700&family=Manrope:wght@400;500;600;700',
  },
  {
    id: 'marcellus-nunito',
    name: 'Marcellus + Nunito Sans',
    category: 'Elegancia Clásica',
    headingFont: "'Marcellus', serif",
    bodyFont: "'Nunito Sans', sans-serif",
    googleFontsQuery:
      'Marcellus&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700',
  },
  {
    id: 'street-display',
    name: 'Syne + DM Sans',
    category: 'Moderno & Street Food',
    headingFont: "'Syne', sans-serif",
    bodyFont: "'DM Sans', sans-serif",
    googleFontsQuery: 'DM+Sans:wght@400;500;700&family=Syne:wght@600;700;800',
  },
  {
    id: 'unbounded-space',
    name: 'Unbounded + Space Grotesk',
    category: 'Urbano Vanguardista',
    headingFont: "'Unbounded', sans-serif",
    bodyFont: "'Space Grotesk', sans-serif",
    googleFontsQuery:
      'Space+Grotesk:wght@400;500;600;700&family=Unbounded:wght@600;700;800',
  },
  {
    id: 'boutique-editorial',
    name: 'Playfair Display + Urbanist',
    category: 'Bistró Europeo',
    headingFont: "'Playfair Display', serif",
    bodyFont: "'Urbanist', sans-serif",
    googleFontsQuery:
      'Playfair+Display:ital,wght@0,600;0,700;1,600&family=Urbanist:wght@400;500;600;700',
  },
  {
    id: 'artisan-craft',
    name: 'Bricolage Grotesque + Plus Jakarta',
    category: 'Hospitalidad Contemporánea',
    headingFont: "'Bricolage Grotesque', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    googleFontsQuery:
      'Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'dmserif-work',
    name: 'DM Serif Display + Work Sans',
    category: 'Editorial Legible',
    headingFont: "'DM Serif Display', serif",
    bodyFont: "'Work Sans', sans-serif",
    googleFontsQuery:
      'DM+Serif+Display&family=Work+Sans:wght@400;500;600;700',
  },
  {
    id: 'prata-karla',
    name: 'Prata + Karla',
    category: 'Minimalismo Refinado',
    headingFont: "'Prata', serif",
    bodyFont: "'Karla', sans-serif",
    googleFontsQuery: 'Karla:wght@400;500;600;700&family=Prata',
  },
  {
    id: 'abril-poppins',
    name: 'Abril Fatface + Poppins',
    category: 'Audaz & Festivo',
    headingFont: "'Abril Fatface', serif",
    bodyFont: "'Poppins', sans-serif",
    googleFontsQuery:
      'Abril+Fatface&family=Poppins:wght@400;500;600;700',
  },
]

export const SECTION_LABELS: Record<SectionKey, { name: string; description: string }> = {
  hero: { name: 'Portada (Hero)', description: 'Banner principal, logo y botones de acción' },
  about: { name: 'Misión, Visión e Historia', description: 'Identidad de marca y fotografías del lugar' },
  menuHighlights: { name: 'Menú por Categorías', description: 'Menú gastronómico interactivo con precios' },
  promo: { name: 'Promociones', description: 'Ofertas especiales, combos y noches temáticas' },
  gallery: { name: 'Fachada y Platillos', description: 'Galería filtrable de ambiente y cocina' },
  catering: { name: 'Catering y Eventos', description: 'Servicio para fiestas y eventos privados' },
  delivery: { name: 'Entrega a Domicilio', description: 'Información de envíos y pedidos rápidos' },
  testimonials: { name: 'Reseñas', description: 'Opiniones de clientes y enlace a Google' },
  reservationForm: { name: 'Formulario de Reserva / Contacto', description: 'Reservación interactiva en front-end + WhatsApp' },
  info: { name: 'Mapa, Horarios y Ubicación', description: 'Google Maps integrado, teléfono y horarios' },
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
  { id: 'reservationForm', enabled: true },
  { id: 'info', enabled: true },
]

/** Genera composiciones SVG editoriales limpias sin enlaces rotos */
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
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="#0a0c10"/></linearGradient></defs><rect width="240" height="240" rx="120" fill="url(#g)"/><circle cx="120" cy="120" r="108" fill="none" stroke="${c1}" stroke-width="3"/><circle cx="120" cy="120" r="98" fill="none" stroke="${accent}" stroke-width="1" stroke-opacity="0.45"/><text x="120" y="138" text-anchor="middle" fill="${c1}" font-family="serif" font-size="92" font-weight="700">${initial}</text><text x="120" y="182" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="sans-serif" font-size="11" font-weight="600" letter-spacing="4">${esc(subtitle.slice(0, 16).toUpperCase())}</text></svg>`
  } else if (mode === 'hero') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c2}"/><stop offset="52%" stop-color="#111318"/><stop offset="100%" stop-color="#080a0f"/></linearGradient><radialGradient id="glowA" cx="30%" cy="35%" r="55%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.34"/><stop offset="100%" stop-color="${c1}" stop-opacity="0"/></radialGradient><radialGradient id="glowB" cx="76%" cy="72%" r="48%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="720" fill="url(#bg)"/><rect width="1200" height="720" fill="url(#glowA)"/><rect width="1200" height="720" fill="url(#glowB)"/><rect x="44" y="44" width="1112" height="632" rx="18" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/><rect x="56" y="56" width="1088" height="608" rx="14" fill="none" stroke="${c1}" stroke-opacity="0.22" stroke-width="1"/></svg>`
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="#101319"/></linearGradient><radialGradient id="dglow" cx="50%" cy="40%" r="52%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.38"/><stop offset="100%" stop-color="${c1}" stop-opacity="0"/></radialGradient></defs><rect width="800" height="600" fill="url(#dg)"/><rect width="800" height="600" fill="url(#dglow)"/><rect x="28" y="28" width="744" height="544" rx="16" fill="none" stroke="${c1}" stroke-opacity="0.35" stroke-width="1.5"/><path d="M240 355 A 160 160 0 0 1 560 355" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/><line x1="200" y1="355" x2="600" y2="355" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/><text x="400" y="295" text-anchor="middle" fill="#ffffff" font-family="serif" font-size="34" font-weight="700">${esc(title)}</text><text x="400" y="408" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-family="sans-serif" font-size="14" letter-spacing="4">${esc(subtitle.toUpperCase())}</text></svg>`
  }

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const CUISINE_PRESETS: CuisinePreset[] = [
  {
    id: 'mexicana',
    label: 'Comida Mexicana / Bar & Grill',
    iconKey: 'flame',
    cuisine: 'Mexicana',
    priceRange: '$$',
    paletteId: 'konga-luxe',
    fontPairId: 'cinzel-jakarta',
    motifStyle: 'mexicana-artesanal',
    recommendedTemplate: 'classic-editorial',
    tagline: 'Tradición mexicana con alma contemporánea',
    taglineEn: 'Authentic Mexican tradition with contemporary craft',
    heroEyebrow: 'Cocina Mexicana de Autor',
    heroEyebrowEn: 'Authentic Mexican Kitchen & Grill',
    heroHeadline: 'Sabor tradicional en un ambiente inolvidable',
    heroHeadlineEn: 'Traditional flavors in an unforgettable setting',
    heroSubheadline:
      'Platillos frescos preparados al momento, carnes a la parrilla, salsas artesanales y hospitalidad cálida para disfrutar en familia.',
    heroSubheadlineEn:
      'Freshly prepared dishes, chargrilled meats, house-crafted salsas, and warm hospitality made to share.',
    aboutTitle: 'Nuestra Misión y Esencia',
    aboutTitleEn: 'Our Mission & Heritage',
    aboutSubtitle: 'Hospitalidad y sabor',
    aboutSubtitleEn: 'Craft & Hospitality',
    aboutParagraphs:
      'Brindamos una experiencia auténtica de cocina mexicana, ofreciendo platillos frescos, sabor tradicional y un ambiente cálido donde cada visita se convierte en un momento para disfrutar y compartir.\nTrabajamos con ingredientes seleccionados y recetas de casa para mantener la más alta calidad en cada mesa.',
    aboutParagraphsEn:
      'We deliver an authentic Mexican dining experience with fresh ingredients, traditional flavors, and a warm welcoming atmosphere designed for sharing memorable moments.\nEvery recipe is crafted daily with dedication, quality, and genuine hospitality.',
    promoTitle: 'Especiales de la Casa',
    promoSubtitle: 'Noches temáticas y combos',
    promoDescription: 'Disfruta nuestras promociones especiales diseñadas para compartir.',
    promoCards: [
      { badge: 'Martes', title: 'Noche de Tacos Tradicionales', subtitle: 'Orden especial con salsas tatemadas de la casa' },
      { badge: 'Familia', title: 'Parrillada para Compartir', subtitle: 'Cortes asados, guarniciones y tortillas hechas a mano' },
      { badge: 'Mediodía', title: 'Menú Ejecutivo', subtitle: 'Plato fuerte + agua fresca artesanal' },
    ],
    menuTitle: 'Menú Gastronómico',
    menuTitleEn: 'Our Signature Menu',
    menuSubtitle: 'Selección de la cocina',
    menuSubtitleEn: 'Crafted from scratch daily',
    menuItems: [
      {
        category: 'Entradas',
        name: 'Guacamole en Molcajete',
        nameEn: 'Tableside Molcajete Guacamole',
        price: '$12.50',
        description: 'Aguacate fresco, jitomate, cilantro, cebolla morada, limón y totopos artesanales.',
        descriptionEn: 'Fresh avocado, tomato, cilantro, red onion, lime, and house-fried tortilla chips.',
        badge: 'Casa',
      },
      {
        category: 'Platos Fuertes',
        name: 'Arrachera & Camarones a la Parrilla',
        nameEn: 'Grilled Skirt Steak & Shrimp',
        price: '$28.00',
        description: 'Corte marinado al carbón, camarones al ajillo, cebollitas cambray y guacamole.',
        descriptionEn: 'Chargrilled marinated skirt steak, garlic shrimp, scallions, and fresh guacamole.',
        badge: 'Favorito',
      },
      {
        category: 'Platos Fuertes',
        name: 'Birria Quesatacos (3)',
        nameEn: 'Birria Quesatacos (3)',
        price: '$16.50',
        description: 'Tortilla dorada con queso fundido, birria de res cocinada a fuego lento y consomé.',
        descriptionEn: 'Crisp griddled tortillas with melted cheese, slow-braised beef birria, and rich broth.',
        badge: 'Top ventas',
      },
      {
        category: 'Bebidas',
        name: 'Margarita Clásica de Limón & Sal',
        nameEn: 'Classic Lime Margarita',
        price: '$11.00',
        description: 'Jugo de limón recién exprimido, agave azul y borde de sal de grano.',
        descriptionEn: 'Fresh-squeezed lime juice, blue agave nectar, and sea salt rim.',
      },
      {
        category: 'Postres',
        name: 'Churros Artesanales con Cajeta',
        nameEn: 'Artisan Churros & Caramel',
        price: '$9.50',
        description: 'Crujientes con azúcar y canela, servidos con salsa tibia de cajeta y chocolate.',
        descriptionEn: 'Crisp cinnamon-sugar churros served with warm cajeta caramel and chocolate dip.',
      },
    ],
    cateringTitle: 'Catering y Eventos Privados',
    cateringSubtitle: 'Lleva nuestra cocina a tu celebración',
    cateringParagraphs:
      'Atendemos bodas, cumpleaños, reuniones familiares y eventos corporativos.\nPreparamos barras completas de tacos, guarniciones tradicionales y bebidas frescas a la medida.',
    deliveryTitle: 'Ordena Online con un Clic',
    deliverySubtitle: 'Pickup rápido o entrega directa',
    deliveryParagraphs:
      'Haz tu pedido directamente desde nuestro menú digital sin filas ni complicaciones, listo para disfrutar caliente.',
    testimonials: [
      {
        author: 'Carlos Mendoza',
        rating: 5,
        quote: 'Excelente ambiente familiar, cortes perfectamente asados y servicio de primera.',
        source: 'Google Reviews',
      },
      {
        author: 'Laura Ramírez',
        rating: 5,
        quote: 'Las margaritas y la birria son espectaculares. Siempre regresamos con amigos.',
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
    fontPairId: 'cormorant-proza',
    motifStyle: 'pizza-horno',
    recommendedTemplate: 'fine-split',
    tagline: 'Masa artesanal fermentada 48 horas',
    taglineEn: '48-hour fermented artisan dough & fresh pasta',
    heroEyebrow: 'Horno de Leña',
    heroEyebrowEn: 'Wood-Fired Trattoria',
    heroHeadline: 'Pizza artesanal y pasta fresca',
    heroHeadlineEn: 'Wood-fired pizza and handmade pasta',
    heroSubheadline:
      'Ingredientes italianos importados, albahaca fresca y mozzarella fior di latte horneados al momento.',
    heroSubheadlineEn:
      'Imported Italian ingredients, fresh basil, and fior di latte mozzarella baked to order.',
    aboutTitle: 'La Trattoria',
    aboutTitleEn: 'Our Trattoria',
    aboutSubtitle: 'Pasión por la masa madre',
    aboutSubtitleEn: 'Sourdough Tradition',
    aboutParagraphs:
      'Fermentamos nuestra masa durante 48 horas para lograr bordes ligeros y crujientes.\nNuestras pastas se elaboran cada mañana siguiendo técnicas tradicionales italianas.',
    aboutParagraphsEn:
      'We slow-ferment our sourdough for 48 hours to achieve an airy, crisp crust.\nOur fresh pastas are rolled every morning using classic Italian craft.',
    promoTitle: 'Noches de Pizza',
    promoSubtitle: 'Combos para compartir',
    promoDescription: 'Aprovecha nuestros paquetes especiales para cena en pareja o reunión.',
    promoCards: [
      { badge: 'Miércoles', title: '2 Pizzas Medianas x $26', subtitle: 'Elige entre Margarita, Pepperoni o 4 Quesos' },
      { badge: 'Dúo', title: 'Pasta + Copa de Vino', subtitle: 'Disponible de jueves a domingo en cena' },
      { badge: 'Familia', title: 'Combo Gigante + Pan de Ajo', subtitle: 'Pizza familiar de 18 pulgadas + refresco 2L' },
    ],
    menuTitle: 'Selección del Chef',
    menuTitleEn: "Chef's Selection",
    menuSubtitle: 'Recién salidas del horno',
    menuSubtitleEn: 'Fresh from the wood-fired oven',
    menuItems: [
      {
        category: 'Pizzas',
        name: 'Pizza Margarita DOP',
        nameEn: 'Margherita DOP Pizza',
        price: '$17.00',
        description: 'Tomate San Marzano, mozzarella fresca, albahaca y aceite de oliva extra virgen.',
        descriptionEn: 'San Marzano tomatoes, fresh fior di latte mozzarella, basil, and extra virgin olive oil.',
        badge: 'Clásica',
      },
      {
        category: 'Pizzas',
        name: 'Diavola & Miel Picante',
        nameEn: 'Diavola & Hot Honey',
        price: '$19.50',
        description: 'Pepperoni artesanal crujiente, queso provolone y toque de miel picante.',
        descriptionEn: 'Crispy artisan pepperoni, provolone cheese, and a drizzle of chili-infused honey.',
        badge: 'Favorita',
      },
      {
        category: 'Pastas',
        name: 'Fettuccine Alfredo Trufado',
        nameEn: 'Truffle Fettuccine Alfredo',
        price: '$21.00',
        description: 'Pasta fresca en salsa cremosa de parmesano Reggiano con aceite de trufa.',
        descriptionEn: 'Fresh egg ribbon pasta in Parmigiano Reggiano cream sauce with black truffle oil.',
      },
      {
        category: 'Postres',
        name: 'Tiramisú de la Casa',
        nameEn: 'House Tiramisu',
        price: '$9.50',
        description: 'Bizcocho savoiardi bañado en espresso y crema mascarpone.',
        descriptionEn: 'Espresso-soaked ladyfingers layered with velvety mascarpone cream.',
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
      { author: 'Andrea López', rating: 5, quote: 'La masa es súper ligera y el tiramisú es espectacular.', source: 'Google Reviews' },
      { author: 'Marco Silva', rating: 5, quote: 'Muy rápido el pedido en línea y la pizza llegó hirviendo a casa.', source: 'Yelp' },
    ],
  },
  {
    id: 'cafe',
    label: 'Cafetería & Panadería',
    iconKey: 'coffee',
    cuisine: 'Cafetería & Brunch',
    priceRange: '$',
    paletteId: 'cafe-crema',
    fontPairId: 'bistro-modern',
    motifStyle: 'cafe-artisan',
    recommendedTemplate: 'minimal-nordic',
    tagline: 'Café de especialidad y pan recién horneado',
    taglineEn: 'Specialty coffee & freshly baked pastry',
    heroEyebrow: 'Specialty Coffee & Bakery',
    heroEyebrowEn: 'Specialty Coffee & Bakery',
    heroHeadline: 'Mañanas con aroma a café recién molido',
    heroHeadlineEn: 'Mornings brewed with freshly roasted specialty coffee',
    heroSubheadline:
      'Granos de altura tostados semanalmente, repostería artesanal y desayunos todo el día.',
    heroSubheadlineEn:
      'Single-origin beans roasted weekly, flaky artisan pastries, and all-day brunch.',
    aboutTitle: 'Nuestro Espacio',
    aboutTitleEn: 'Our Roastery & Space',
    aboutSubtitle: 'Tostado artesanal',
    aboutSubtitleEn: 'Small-Batch Roasting',
    aboutParagraphs:
      'Trabajamos directamente con productores locales para ofrecerte extracciones limpias, lattes de temporada y panadería francesa horneada cada madrugada.',
    aboutParagraphsEn:
      'We partner directly with growers to craft clean espresso extractions, seasonal lattes, and French pastries baked at dawn.',
    promoTitle: 'Desayunos & Mañanas',
    promoSubtitle: 'Combos de cafetería',
    promoDescription: 'Empieza el día con nuestros combos de café y pan dulce.',
    promoCards: [
      { badge: 'Mañana', title: 'Latte + Croissant $8.50', subtitle: 'Todos los días antes de las 11:00 AM' },
      { badge: 'Dulce', title: 'Caja de 6 Roles de Canela', subtitle: 'Recién glaseados para llevar a la oficina' },
      { badge: 'Brunch', title: 'Avocado Toast + Cold Brew', subtitle: 'Disponible todo el fin de semana' },
    ],
    menuTitle: 'Barra & Cocina',
    menuTitleEn: 'Coffee Bar & Kitchen',
    menuSubtitle: 'Favoritos de temporada',
    menuSubtitleEn: 'Seasonal favorites',
    menuItems: [
      {
        category: 'Café',
        name: 'Flat White de la Casa',
        nameEn: 'House Flat White',
        price: '$5.25',
        description: 'Doble shot de espresso y leche sedosa.',
        descriptionEn: 'Double espresso shot with silky micro-foamed milk.',
        badge: 'Barista',
      },
      {
        category: 'Brunch',
        name: 'Avocado Toast Sourdough',
        nameEn: 'Sourdough Avocado Toast',
        price: '$13.50',
        description: 'Pan de masa madre, aguacate, huevo pochado y semillas tostadas.',
        descriptionEn: 'Country sourdough, smashed avocado, poached egg, and toasted seeds.',
      },
      {
        category: 'Panadería',
        name: 'Croissant de Almendra',
        nameEn: 'Almond Croissant',
        price: '$5.75',
        description: 'Hojaldre francés relleno de frangipane.',
        descriptionEn: 'Twice-baked French butter croissant filled with almond frangipane.',
      },
      {
        category: 'Café',
        name: 'Matcha Ceremonial Helado',
        nameEn: 'Iced Ceremonial Matcha',
        price: '$6.25',
        description: 'Leche de avena orgánica y miel.',
        descriptionEn: 'Japanese ceremonial matcha whisked over oat milk and raw honey.',
      },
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
      { author: 'Diego Morales', rating: 5, quote: 'Excelente ambiente tranquilo y café increíble.', source: 'Google Reviews' },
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
    motifStyle: 'burgers-grill',
    recommendedTemplate: 'vibrant-street',
    tagline: 'Smash burgers jugosas y papas crujientes',
    taglineEn: 'Juicy smash burgers & crispy hand-cut fries',
    heroEyebrow: '100% Carne Premium',
    heroEyebrowEn: '100% Prime Beef',
    heroHeadline: 'Smash Burgers hechas al momento',
    heroHeadlineEn: 'Crispy-edge smash burgers seared to order',
    heroSubheadline:
      'Pan brioche tostado en mantequilla, doble carne sellada a la plancha, queso cheddar y salsa secreta.',
    heroSubheadlineEn:
      'Buttered toasted brioche buns, double seared patties, aged cheddar, and house signature sauce.',
    aboutTitle: 'Nuestra Cocina',
    aboutTitleEn: 'Our Grill',
    aboutSubtitle: 'Calidad sin atajos',
    aboutSubtitleEn: 'No Shortcuts',
    aboutParagraphs:
      'Molemos carne fresca todos los días y preparamos nuestras salsas desde cero para lograr el balance perfecto entre crocante y jugoso.',
    aboutParagraphsEn:
      'We grind fresh beef daily and whip up every sauce in-house for that signature crispy-edged, juicy bite.',
    promoTitle: 'Combos Explosivos',
    promoSubtitle: 'Más sabor por menos',
    promoDescription: 'Combos listos para quitar el antojo al instante.',
    promoCards: [
      { badge: 'Top', title: 'Combo Doble Smash + Papas', subtitle: 'Incluye bebida refill o malteada con descuento' },
      { badge: 'Jueves', title: 'Alitas 2x1 en Barra', subtitle: 'Salsas BBQ, Mango Habanero y Buffalo' },
      { badge: 'Noche', title: 'Pack 4 Burgers + Aros', subtitle: 'Ideal para ver el partido en casa' },
    ],
    menuTitle: 'Las Más Pedidas',
    menuTitleEn: 'Fan Favorites',
    menuSubtitle: 'Directo de la plancha',
    menuSubtitleEn: 'Straight off the flat top',
    menuItems: [
      {
        category: 'Burgers',
        name: 'Double Classic Smash',
        nameEn: 'Double Classic Smash',
        price: '$13.99',
        description: 'Doble carne, doble cheddar, pepinillos y salsa de la casa.',
        descriptionEn: 'Two seared patties, double American cheddar, pickles, and house sauce.',
        badge: '#1',
      },
      {
        category: 'Burgers',
        name: 'Truffle Bacon Burger',
        nameEn: 'Truffle Bacon Burger',
        price: '$15.99',
        description: 'Tocino ahumado, cebolla caramelizada y alioli de trufa.',
        descriptionEn: 'Smoked bacon, caramelized onions, Swiss cheese, and black truffle aioli.',
      },
      {
        category: 'Alitas',
        name: 'Boneless 12 Piezas',
        nameEn: '12pc Boneless Wings',
        price: '$14.50',
        description: 'Crujientes, bañadas en tu salsa favorita con aderezo ranch.',
        descriptionEn: 'Hand-breaded crispy chicken tossed in your choice of sauce with ranch.',
      },
      {
        category: 'Acompañamientos',
        name: 'Loaded Truffle Fries',
        nameEn: 'Loaded Truffle Fries',
        price: '$8.50',
        description: 'Papas con queso fundido, cebollín y tocino.',
        descriptionEn: 'Golden fries topped with melted cheese sauce, scallions, and smoked bacon.',
      },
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
    fontPairId: 'bodoni-jost',
    motifStyle: 'sushi-zen',
    recommendedTemplate: 'dark-luxe',
    tagline: 'Cortes frescos y rollos de autor',
    taglineEn: 'Fresh cuts & signature omakase rolls',
    heroEyebrow: 'Sushi Bar & Ramen',
    heroEyebrowEn: 'Sushi Bar & Ramen',
    heroHeadline: 'Arte culinario japonés en cada bocado',
    heroHeadlineEn: 'Japanese culinary precision in every bite',
    heroSubheadline:
      'Pescado fresco seleccionado a diario, nigiris tradicionales, rollos flameados y ramen de cocción lenta.',
    heroSubheadlineEn:
      'Daily-sourced sashimi-grade fish, traditional nigiri, torched rolls, and slow-simmered ramen.',
    aboutTitle: 'Filosofía Omotenashi',
    aboutTitleEn: 'Omotenashi Philosophy',
    aboutSubtitle: 'Frescura y precisión',
    aboutSubtitleEn: 'Precision & Freshness',
    aboutParagraphs:
      'Combinamos técnicas japonesas clásicas con sabores contemporáneos en un ambiente íntimo y moderno.',
    aboutParagraphsEn:
      'We blend time-honored Japanese culinary techniques with modern flavors in an intimate setting.',
    promoTitle: 'Experiencias de la Barra',
    promoSubtitle: 'Martes a Jueves',
    promoDescription: 'Disfruta nuestra barra de rollos y cócteles de autor.',
    promoCards: [
      { badge: 'Happy Hour', title: 'Rollos Clásicos a $9.99', subtitle: 'De 3:00 PM a 6:00 PM en barra y salón' },
      { badge: 'Pareja', title: 'Bote Omakase (24 Piezas)', subtitle: 'Selección del itamae + 2 bebidas' },
      { badge: 'Tarde', title: 'Bowl + Gyozas Combo', subtitle: 'Perfecto para un almuerzo rápido' },
    ],
    menuTitle: 'Selección del Itamae',
    menuTitleEn: "Itamae's Selection",
    menuSubtitle: 'Cortes y rollos de autor',
    menuSubtitleEn: 'Signature rolls & sashimi',
    menuItems: [
      {
        category: 'Rollos',
        name: 'Dragon Flame Roll',
        nameEn: 'Dragon Flame Roll',
        price: '$18.50',
        description: 'Camarón tempura, aguacate, anguila sellada y salsa unagi.',
        descriptionEn: 'Shrimp tempura, avocado, torched freshwater eel, and sweet unagi glaze.',
        badge: 'Chef',
      },
      {
        category: 'Sashimi',
        name: 'Sashimi Deluxe (12 pzas)',
        nameEn: 'Sashimi Deluxe (12pc)',
        price: '$26.00',
        description: 'Salmón, atún aleta azul y hamachi sobre hielo.',
        descriptionEn: 'King salmon, bluefin tuna, and yellowtail served over crushed ice.',
      },
      {
        category: 'Ramen',
        name: 'Tonkotsu Ramen',
        nameEn: 'Tonkotsu Ramen',
        price: '$17.00',
        description: 'Caldo de 14 horas, chashu caramelizado y huevo ajitama.',
        descriptionEn: '14-hour pork bone broth, seared chashu belly, and marinated soft egg.',
      },
      {
        category: 'Entradas',
        name: 'Spicy Tuna Crispy Rice',
        nameEn: 'Spicy Tuna Crispy Rice',
        price: '$14.50',
        description: 'Arroz crujiente con tártara de atún y jalapeño.',
        descriptionEn: 'Pan-seared sushi rice topped with spicy tuna tartare and jalapeño.',
      },
    ],
    cateringTitle: 'Botes de Sushi para Eventos',
    cateringSubtitle: 'Presentación impecable',
    cateringParagraphs: 'Charolas premium de sushi, nigiri y entradas japonesas listas para impresionar.',
    deliveryTitle: 'Empaque Frío de Precisión',
    deliverySubtitle: 'Frescura intacta',
    deliveryParagraphs: 'Ordena en línea o reserva tu mesa en la barra para vivir la experiencia completa.',
    testimonials: [
      { author: 'Kenji Takahashi', rating: 5, quote: 'Calidad excepcional en el pescado y el ramen.', source: 'Google Reviews' },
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
    fontPairId: 'cormorant-proza',
    motifStyle: 'elegante-bistro',
    recommendedTemplate: 'dark-luxe',
    tagline: 'Cortes Prime añejados y cava selecta',
    taglineEn: 'Dry-aged Prime cuts & curated wine cellar',
    heroEyebrow: 'Prime Steakhouse & Wine',
    heroEyebrowEn: 'Prime Steakhouse & Wine',
    heroHeadline: 'Cortes selectos a las brasas',
    heroHeadlineEn: 'Prime cuts seared over live wood fire',
    heroSubheadline:
      'Maduración en seco, leña de mezquite, coctelería clásica y una cava curada para ocasiones inolvidables.',
    heroSubheadlineEn:
      'Dry-aged USDA Prime steaks, mesquite charcoal, classic cocktails, and a curated cellar.',
    aboutTitle: 'La Parrilla',
    aboutTitleEn: 'The Steakhouse',
    aboutSubtitle: 'Excelencia al fuego',
    aboutSubtitleEn: 'Mastery Over Fire',
    aboutParagraphs:
      'Seleccionamos cortes USDA Prime y los sellamos a alta temperatura para conservar cada jugo natural.',
    aboutParagraphsEn:
      'We hand-select USDA Prime beef and sear each cut at high heat to lock in natural flavor.',
    promoTitle: 'Noches Especiales',
    promoSubtitle: 'Experiencia en salón',
    promoDescription: 'Reserva tu mesa para cenas privadas, aniversarios y noches de cata.',
    promoCards: [
      { badge: 'Cena', title: 'Tomahawk para Dos', subtitle: 'Acompañado de puré trufado y espárragos' },
      { badge: 'Vinos', title: '30% en Botellas Selectas', subtitle: 'Todos los miércoles en comedor' },
      { badge: 'Privado', title: 'Salón Ejecutivo', subtitle: 'Menús cerrados para cenas de negocios' },
    ],
    menuTitle: 'Cortes & Guarniciones',
    menuTitleEn: 'Prime Cuts & Sides',
    menuSubtitle: 'Directo del asador',
    menuSubtitleEn: 'From the charcoal grill',
    menuItems: [
      {
        category: 'Cortes',
        name: 'Ribeye Prime 16 oz',
        nameEn: '16oz Prime Ribeye',
        price: '$48.00',
        description: 'Marmoleo excepcional con mantequilla de ajo rostizado.',
        descriptionEn: 'Rich marbling finished with roasted garlic herb butter.',
        badge: 'Prime',
      },
      {
        category: 'Cortes',
        name: 'Filete Mignon 10 oz',
        nameEn: '10oz Filet Mignon',
        price: '$44.00',
        description: 'Corte tierno en reducción de vino tinto.',
        descriptionEn: 'Center-cut tenderloin with aged Cabernet reduction.',
      },
      {
        category: 'Guarniciones',
        name: 'Mac & Cheese de Langosta',
        nameEn: 'Lobster Mac & Cheese',
        price: '$22.00',
        description: 'Queso gruyère gratinado y trozos de langosta.',
        descriptionEn: 'Baked Gruyère cheese pasta folded with butter-poached lobster.',
      },
      {
        category: 'Postres',
        name: 'Cheesecake Vasco',
        nameEn: 'Basque Burnt Cheesecake',
        price: '$13.00',
        description: 'Cremoso por dentro con salsa de frutos rojos.',
        descriptionEn: 'Caramelized crust with a velvety center and berry compote.',
      },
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
  const name = customName?.trim() || (presetId === 'mexicana' ? 'La Konga Mexican Bar and Grill' : `Restaurante ${preset.cuisine}`)

  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  const layoutDefaults = getTemplateLayoutDefaults(templateId)

  return {
    templateId,
    siteLanguage: 'bilingual',
    theme: {
      paletteId: palette.id,
      siteColorMode: layoutDefaults.siteColorMode,
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
      backgroundColor:
        layoutDefaults.siteColorMode === 'dark' ? '#0e1015' : palette.backgroundColor,
      surfaceColor:
        layoutDefaults.siteColorMode === 'dark' ? '#161922' : palette.surfaceColor,
      textColor:
        layoutDefaults.siteColorMode === 'dark' ? '#f3efe6' : palette.textColor,
      accentWine: palette.accentWine,
      accentOlive: palette.accentOlive,
      heroOverlayOpacity: 0.56,
      fontPairId: preset.fontPairId,
      borderRadius: layoutDefaults.borderRadius,
      heroLayout: layoutDefaults.heroLayout,
      navbarStyle: layoutDefaults.navbarStyle,
      spacingScale: layoutDefaults.spacingScale,
      cardStyle: layoutDefaults.cardStyle,
      buttonStyle: layoutDefaults.buttonStyle,
      headingScale: layoutDefaults.headingScale,
      headingAnimation: layoutDefaults.headingAnimation,
      motifStyle: preset.motifStyle,
      imageFrameStyle: layoutDefaults.imageFrameStyle,
    },
    business: {
      name,
      tagline: preset.tagline,
      taglineEn: preset.taglineEn,
      cuisine: preset.cuisine,
      priceRange: preset.priceRange,
      phone: '(715) 335-4600',
      email: `contacto@${slug || 'restaurante'}.com`,
      whatsapp: '17153354600',
      address: 'N6433 5th Ave',
      cityStateZip: 'Plainfield, WI 54966',
      mapsUrl: 'https://maps.google.com/?q=N6433+5th+Ave+Plainfield+WI+54966',
      openingHours: 'Lun - Jue: 11:00 AM - 9:30 PM\nVie - Dom: 11:00 AM - 11:00 PM',
      logo: {
        id: 'logo-default',
        url: makeSvgIllustration(name, preset.cuisine, palette.primaryColor, palette.secondaryColor, palette.accentWine, 'logo'),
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
      directUrl: 'https://menutech.xyz',
      openInNewTab: true,
      buttonLabelEs: 'Ordenar Online',
      buttonLabelEn: 'Order Online',
      extraLinks: [],
    },
    reservations: {
      mode: 'direct_url',
      ruid: '',
      directUrl: '#reservas',
      openInNewTab: false,
      buttonLabelEs: 'Reservar Mesa',
      buttonLabelEn: 'Book a Table',
    },
    whatsappFloating: {
      enabled: true,
      prefilledMessage: `Hola, me gustaría hacer una reservación o pedido en ${name}.`,
    },
    sectionsOrder: DEFAULT_SECTIONS_ORDER.map((s) => ({ ...s })),
    hero: {
      backgroundImage: {
        id: 'hero-bg',
        url: makeSvgIllustration(name, preset.tagline, palette.primaryColor, palette.secondaryColor, palette.accentWine, 'hero'),
        alt: `Ambiente principal de ${name}`,
        width: 1200,
        height: 720,
      },
      eyebrow: preset.heroEyebrow,
      eyebrowEn: preset.heroEyebrowEn,
      headline: preset.heroHeadline,
      headlineEn: preset.heroHeadlineEn,
      subheadline: preset.heroSubheadline,
      subheadlineEn: preset.heroSubheadlineEn,
      showAddress: true,
      showHoursBadge: true,
    },
    about: {
      title: preset.aboutTitle,
      titleEn: preset.aboutTitleEn,
      subtitle: preset.aboutSubtitle,
      subtitleEn: preset.aboutSubtitleEn,
      paragraphs: preset.aboutParagraphs,
      paragraphsEn: preset.aboutParagraphsEn,
      vision: '',
      images: [
        {
          id: 'about-1',
          url: makeSvgIllustration(preset.menuItems[0]?.name || 'Especialidad', name, palette.primaryColor, palette.secondaryColor, palette.accentWine, 'dish'),
          alt: `${preset.menuItems[0]?.name || 'Platillo de especialidad'} en ${name}`,
          width: 800,
          height: 600,
        },
        {
          id: 'about-2',
          url: makeSvgIllustration(preset.menuItems[1]?.name || 'Sabor Fresco', name, palette.accentWine, palette.secondaryColor, palette.primaryColor, 'dish'),
          alt: `${preset.menuItems[1]?.name || 'Preparación artesanal'} en ${name}`,
          width: 800,
          height: 600,
        },
      ],
    },
    menuHighlights: {
      title: preset.menuTitle,
      titleEn: preset.menuTitleEn,
      subtitle: preset.menuSubtitle,
      subtitleEn: preset.menuSubtitleEn,
      items: preset.menuItems.map((item, idx) => ({
        id: `menu-${idx + 1}`,
        ...item,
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
      title: 'Fachada y Platillos',
      subtitle: 'Nuestro ambiente y cocina',
      facadeImages: [
        {
          id: 'fac-1',
          url: makeSvgIllustration('Salón Principal', name, palette.secondaryColor, '#0b0d12', palette.primaryColor, 'dish'),
          alt: `Interior y fachada de ${name}`,
          width: 800,
          height: 600,
          category: 'fachada',
        },
      ],
      images: preset.menuItems.slice(0, 4).map((item, idx) => ({
        id: `gal-${idx + 1}`,
        url: makeSvgIllustration(
          item.name,
          item.price,
          idx % 2 === 0 ? palette.primaryColor : palette.accentWine,
          palette.secondaryColor,
          palette.accentOlive,
          'dish',
        ),
        alt: `${item.name} servido en ${name}`,
        width: 800,
        height: 600,
        category: 'platillo',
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
        url: makeSvgIllustration('Catering & Eventos', name, palette.accentOlive, palette.secondaryColor, palette.primaryColor, 'dish'),
        alt: `Servicio de catering de ${name}`,
        width: 800,
        height: 600,
      },
    },
    delivery: {
      title: preset.deliveryTitle,
      subtitle: preset.deliverySubtitle,
      paragraphs: preset.deliveryParagraphs,
      badges: ['Pickup Express', 'Orden Online Segura', 'Sabor Recién Hecho'],
      image: {
        id: 'delivery-img',
        url: makeSvgIllustration('Pedidos Online', 'Directo de cocina', palette.primaryColor, palette.secondaryColor, palette.accentWine, 'dish'),
        alt: `Servicio de pedidos de ${name}`,
        width: 800,
        height: 600,
      },
    },
    testimonials: {
      title: 'Experiencias de Nuestros Comensales',
      subtitle: 'Lo que dicen en Google y redes',
      googleReviewsUrl: '',
      items: preset.testimonials.map((t, idx) => ({
        id: `test-${idx + 1}`,
        ...t,
      })),
    },
    reservationForm: {
      title: 'Reserva tu Mesa o Contáctanos',
      subtitle: 'Atención Personalizada',
      description: 'Completa tu solicitud de reservación o consulta y te confirmaremos a la brevedad.',
      sendToWhatsApp: true,
      successMessageEs: '¡Solicitud lista! Puedes confirmar directo por WhatsApp o te contactaremos pronto.',
      successMessageEn: 'Request received! You can confirm via WhatsApp or we will reach out shortly.',
    },
    info: {
      title: 'Visítanos',
      subtitle: 'Ubicación y Horarios',
      showMapEmbed: true,
      autoMapFromAddress: true,
      mapEmbedUrl: '',
      extraNote: 'Contamos con estacionamiento y servicio para llevar.',
    },
    socials: [
      { id: 'soc-1', platform: 'instagram', url: 'https://instagram.com/' },
      { id: 'soc-2', platform: 'facebook', url: 'https://facebook.com/' },
    ],
    seo: {
      metaTitle: `${name} | ${preset.cuisine} — Ordena Online y Reserva`,
      metaDescription: `${name}: ${preset.heroSubheadline.slice(0, 115)} Ordena en línea o reserva hoy.`,
      canonicalUrl: `https://${slug || 'mi-restaurante'}.online/`,
      ogImageUrl: '',
      keywords: `${name}, ${preset.cuisine}, restaurante, ordenar en línea, reservaciones`,
      enableSchemaJsonLd: true,
      customHeadCode: '',
    },
  }
}
