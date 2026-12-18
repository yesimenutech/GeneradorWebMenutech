import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  GripVertical,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { SECTION_LABELS } from '../data/presets'
import { createId } from '../db/storage'
import type {
  AppSettings,
  DriveLinks,
  SectionConfigItem,
  SectionKey,
  SiteConfig,
} from '../types/site'
import { optimizeAndPrepareImage } from '../utils/imageOptimizer'
import { MediaField } from './MediaField'

interface AccordionRowProps {
  item: SectionConfigItem
  site: SiteConfig
  driveLinks: DriveLinks
  settings: AppSettings
  expanded: boolean
  onToggleExpand: () => void
  onToggleVisible: (id: SectionKey) => void
  onUpdateSite: (updater: (prev: SiteConfig) => SiteConfig) => void
}

function SortableSectionAccordionRow({
  item,
  site,
  driveLinks,
  settings,
  expanded,
  onToggleExpand,
  onToggleVisible,
  onUpdateSite,
}: AccordionRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })
  const galleryBatchRef = useRef<HTMLInputElement>(null)
  const facadeBatchRef = useRef<HTMLInputElement>(null)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const meta = SECTION_LABELS[item.id]

  async function handleBatchGalleryUpload(files: FileList, target: 'platillo' | 'fachada') {
    const list = Array.from(files)
    if (list.length === 0) return
    const toastId = toast.loading(`Optimizando ${list.length} imagen(es) a WebP...`)
    try {
      const results = await Promise.all(
        list.map((f) =>
          optimizeAndPrepareImage(
            f,
            `${site.business.name} - ${target === 'fachada' ? 'fachada y ambiente' : 'platillo'}`,
            {
              maxWidthOrHeight: 1200,
              cloudinaryCloudName: settings.cloudinaryCloudName,
              cloudinaryUploadPreset: settings.cloudinaryUploadPreset,
            },
          ),
        ),
      )
      onUpdateSite((prev) => ({
        ...prev,
        gallery: {
          ...prev.gallery,
          facadeImages:
            target === 'fachada'
              ? [...(prev.gallery.facadeImages || []), ...results.map((r) => ({ ...r.asset, category: 'fachada' as const }))]
              : prev.gallery.facadeImages || [],
          images:
            target === 'platillo'
              ? [...prev.gallery.images, ...results.map((r) => ({ ...r.asset, category: 'platillo' as const }))]
              : prev.gallery.images,
        },
      }))
      toast.success(`${results.length} imagen(es) optimizada(s)`, { id: toastId })
    } catch {
      toast.error('Error procesando imágenes', { id: toastId })
    }
  }

  function renderFormFields() {
    switch (item.id) {
      case 'hero':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.hero.eyebrow}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, eyebrow: e.target.value, eyebrowEn: undefined },
                }))
              }
              placeholder="Etiqueta superior"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={site.hero.headline}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, headline: e.target.value, headlineEn: undefined },
                }))
              }
              placeholder="Título principal (H1)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={site.hero.subheadline}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, subheadline: e.target.value, subheadlineEn: undefined },
                }))
              }
              placeholder="Subtítulo..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <MediaField
              label="Foto de Fondo de Portada"
              asset={site.hero.backgroundImage}
              settings={settings}
              maxWidthOrHeight={1600}
              onChange={(backgroundImage) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, backgroundImage },
                }))
              }
            />
            <div>
              <label className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <span>Oscurecer foto de portada (legibilidad)</span>
                <span>{Math.round(site.theme.heroOverlayOpacity * 100)}%</span>
              </label>
              <input
                type="range"
                min={0.15}
                max={0.85}
                step={0.05}
                value={site.theme.heroOverlayOpacity}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    theme: {
                      ...prev.theme,
                      heroOverlayOpacity: Number(e.target.value),
                    },
                  }))
                }
                className="w-full accent-orange-600"
              />
            </div>
          </div>
        )

      case 'about':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.about.subtitle}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  about: { ...prev.about, subtitle: e.target.value, subtitleEn: undefined },
                }))
              }
              placeholder="Subtítulo"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={site.about.title}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  about: { ...prev.about, title: e.target.value, titleEn: undefined },
                }))
              }
              placeholder="Título"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={site.about.paragraphs}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  about: { ...prev.about, paragraphs: e.target.value, paragraphsEn: undefined },
                }))
              }
              placeholder="Historia / Misión"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={site.about.vision || ''}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  about: { ...prev.about, vision: e.target.value, visionEn: undefined },
                }))
              }
              placeholder="Visión (opcional, aparece destacada)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            {site.about.images.map((img, idx) => (
              <MediaField
                key={img.id}
                label={`Foto Historia #${idx + 1}`}
                asset={img}
                settings={settings}
                allowRemove={site.about.images.length > 1}
                onRemove={() =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    about: {
                      ...prev.about,
                      images: prev.about.images.filter((x) => x.id !== img.id),
                    },
                  }))
                }
                onChange={(nextImg) =>
                  onUpdateSite((prev) => {
                    const imgs = [...prev.about.images]
                    imgs[idx] = nextImg
                    return { ...prev, about: { ...prev.about, images: imgs } }
                  })
                }
              />
            ))}
          </div>
        )

      case 'menuHighlights':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={site.menuHighlights.title}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    menuHighlights: { ...prev.menuHighlights, title: e.target.value, titleEn: undefined },
                  }))
                }
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    menuHighlights: {
                      ...prev.menuHighlights,
                      items: [
                        ...prev.menuHighlights.items,
                        {
                          id: createId('dish'),
                          name: 'Nuevo Platillo',
                          price: '$14.00',
                          description: 'Descripción corta del platillo.',
                          badge: 'Recomendado',
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 px-2.5 py-1.5 text-[11px] font-bold text-orange-700 dark:text-orange-300"
              >
                <Plus className="h-3.5 w-3.5" /> Platillo
              </button>
            </div>
            {site.menuHighlights.items.map((dish, idx) => (
              <div
                key={dish.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={dish.name}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.menuHighlights.items]
                        items[idx] = { ...items[idx], name: e.target.value, nameEn: undefined }
                        return { ...prev, menuHighlights: { ...prev.menuHighlights, items } }
                      })
                    }
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={dish.price}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.menuHighlights.items]
                        items[idx] = { ...items[idx], price: e.target.value }
                        return { ...prev, menuHighlights: { ...prev.menuHighlights, items } }
                      })
                    }
                    className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSite((prev) => ({
                        ...prev,
                        menuHighlights: {
                          ...prev.menuHighlights,
                          items: prev.menuHighlights.items.filter((x) => x.id !== dish.id),
                        },
                      }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={dish.category || ''}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.menuHighlights.items]
                        items[idx] = { ...items[idx], category: e.target.value }
                        return { ...prev, menuHighlights: { ...prev.menuHighlights, items } }
                      })
                    }
                    placeholder="Categoría"
                    className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-300"
                  />
                  <input
                    type="text"
                    value={dish.description}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.menuHighlights.items]
                        items[idx] = { ...items[idx], description: e.target.value, descriptionEn: undefined }
                        return { ...prev, menuHighlights: { ...prev.menuHighlights, items } }
                      })
                    }
                    placeholder="Descripción"
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>
            ))}
          </div>
        )

      case 'promo':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={site.promo.title}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    promo: { ...prev.promo, title: e.target.value, titleEn: undefined },
                  }))
                }
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    promo: {
                      ...prev.promo,
                      cards: [
                        ...prev.promo.cards,
                        {
                          id: createId('prm'),
                          badge: 'Especial',
                          title: 'Nueva Promoción',
                          subtitle: 'Válido toda la semana',
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 px-2.5 py-1.5 text-[11px] font-bold text-orange-700 dark:text-orange-300"
              >
                <Plus className="h-3.5 w-3.5" /> Promo
              </button>
            </div>
            {site.promo.cards.map((card, idx) => (
              <div
                key={card.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-1.5"
              >
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={card.badge}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const cards = [...prev.promo.cards]
                        cards[idx] = { ...cards[idx], badge: e.target.value, badgeEn: undefined }
                        return { ...prev, promo: { ...prev.promo, cards } }
                      })
                    }
                    className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const cards = [...prev.promo.cards]
                        cards[idx] = { ...cards[idx], title: e.target.value, titleEn: undefined }
                        return { ...prev, promo: { ...prev.promo, cards } }
                      })
                    }
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSite((prev) => ({
                        ...prev,
                        promo: {
                          ...prev.promo,
                          cards: prev.promo.cards.filter((x) => x.id !== card.id),
                        },
                      }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={card.subtitle}
                  onChange={(e) =>
                    onUpdateSite((prev) => {
                      const cards = [...prev.promo.cards]
                      cards[idx] = { ...cards[idx], subtitle: e.target.value, subtitleEn: undefined }
                      return { ...prev, promo: { ...prev.promo, cards } }
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-300"
                />
              </div>
            ))}
          </div>
        )

      case 'gallery':
        return (
          <div className="space-y-3">
            {(driveLinks.facadeFolderUrl || driveLinks.dishesFolderUrl) && (
              <div className="flex flex-wrap gap-1.5 rounded-lg border border-sky-200 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 p-2.5">
                <span className="w-full flex items-center gap-1 text-[11px] font-bold text-sky-900 dark:text-sky-200">
                  <FolderOpen className="h-3.5 w-3.5" /> Carpetas de Fotos del Cliente (Google Drive):
                </span>
                {driveLinks.facadeFolderUrl && (
                  <a
                    href={driveLinks.facadeFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                  >
                    Abrir Fachada <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {driveLinks.dishesFolderUrl && (
                  <a
                    href={driveLinks.dishesFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                  >
                    Abrir Platillos <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            <input
              type="text"
              value={site.gallery.title}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  gallery: { ...prev.gallery, title: e.target.value },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Fotos de Fachada y Ambiente ({(site.gallery.facadeImages || []).length})
              </span>
              <button
                type="button"
                onClick={() => facadeBatchRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Subir Fachada
              </button>
              <input
                ref={facadeBatchRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) void handleBatchGalleryUpload(e.target.files, 'fachada')
                  e.target.value = ''
                }}
              />
            </div>
            {(site.gallery.facadeImages || []).map((img, idx) => (
              <MediaField
                key={img.id}
                label={`Foto Fachada #${idx + 1}`}
                asset={img}
                settings={settings}
                allowRemove
                onRemove={() =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    gallery: {
                      ...prev.gallery,
                      facadeImages: (prev.gallery.facadeImages || []).filter((x) => x.id !== img.id),
                    },
                  }))
                }
                onChange={(nextImg) =>
                  onUpdateSite((prev) => {
                    const imgs = [...(prev.gallery.facadeImages || [])]
                    imgs[idx] = nextImg
                    return { ...prev, gallery: { ...prev.gallery, facadeImages: imgs } }
                  })
                }
              />
            ))}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Fotos de Platillos ({site.gallery.images.length})
              </span>
              <button
                type="button"
                onClick={() => galleryBatchRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Subir Platillos
              </button>
              <input
                ref={galleryBatchRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) void handleBatchGalleryUpload(e.target.files, 'platillo')
                  e.target.value = ''
                }}
              />
            </div>
            <div className="space-y-2.5">
              {site.gallery.images.map((img, idx) => (
                <MediaField
                  key={img.id}
                  label={`Foto Platillo #${idx + 1}`}
                  asset={img}
                  settings={settings}
                  allowRemove
                  onRemove={() =>
                    onUpdateSite((prev) => ({
                      ...prev,
                      gallery: {
                        ...prev.gallery,
                        images: prev.gallery.images.filter((x) => x.id !== img.id),
                      },
                    }))
                  }
                  onChange={(nextImg) =>
                    onUpdateSite((prev) => {
                      const imgs = [...prev.gallery.images]
                      imgs[idx] = nextImg
                      return { ...prev, gallery: { ...prev.gallery, images: imgs } }
                    })
                  }
                />
              ))}
            </div>
          </div>
        )

      case 'catering':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.catering.title}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  catering: { ...prev.catering, title: e.target.value, titleEn: undefined },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={site.catering.paragraphs}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  catering: { ...prev.catering, paragraphs: e.target.value, paragraphsEn: undefined },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={site.catering.ctaLabel}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  catering: { ...prev.catering, ctaLabel: e.target.value, ctaLabelEn: undefined },
                }))
              }
              placeholder="Texto botón cotización"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <MediaField
              label="Imagen Catering"
              asset={site.catering.image}
              settings={settings}
              onChange={(image) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  catering: { ...prev.catering, image },
                }))
              }
            />
          </div>
        )

      case 'delivery':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.delivery.title}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  delivery: { ...prev.delivery, title: e.target.value, titleEn: undefined },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={site.delivery.paragraphs}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  delivery: { ...prev.delivery, paragraphs: e.target.value, paragraphsEn: undefined },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <MediaField
              label="Imagen Delivery"
              asset={site.delivery.image}
              settings={settings}
              onChange={(image) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  delivery: { ...prev.delivery, image },
                }))
              }
            />
          </div>
        )

      case 'testimonials':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={site.testimonials.title}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    testimonials: { ...prev.testimonials, title: e.target.value, titleEn: undefined },
                  }))
                }
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    testimonials: {
                      ...prev.testimonials,
                      items: [
                        ...prev.testimonials.items,
                        {
                          id: createId('rev'),
                          author: 'Cliente Feliz',
                          rating: 5,
                          quote: 'Excelente servicio y comida deliciosa.',
                          source: 'Google Reviews',
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 px-2.5 py-1.5 text-[11px] font-bold text-orange-700 dark:text-orange-300"
              >
                <Plus className="h-3.5 w-3.5" /> Reseña
              </button>
            </div>
            {site.testimonials.items.map((rev, idx) => (
              <div
                key={rev.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-1.5"
              >
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={rev.author}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.testimonials.items]
                        items[idx] = { ...items[idx], author: e.target.value }
                        return { ...prev, testimonials: { ...prev.testimonials, items } }
                      })
                    }
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={rev.source}
                    onChange={(e) =>
                      onUpdateSite((prev) => {
                        const items = [...prev.testimonials.items]
                        items[idx] = { ...items[idx], source: e.target.value }
                        return { ...prev, testimonials: { ...prev.testimonials, items } }
                      })
                    }
                    className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSite((prev) => ({
                        ...prev,
                        testimonials: {
                          ...prev.testimonials,
                          items: prev.testimonials.items.filter((x) => x.id !== rev.id),
                        },
                      }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={rev.quote}
                  onChange={(e) =>
                    onUpdateSite((prev) => {
                      const items = [...prev.testimonials.items]
                      items[idx] = { ...items[idx], quote: e.target.value, quoteEn: undefined }
                      return { ...prev, testimonials: { ...prev.testimonials, items } }
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-300"
                />
              </div>
            ))}
          </div>
        )

      case 'reservationForm':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.reservationForm.title}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  reservationForm: { ...prev.reservationForm, title: e.target.value, titleEn: undefined },
                }))
              }
              placeholder="Título del formulario"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={site.reservationForm.description}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  reservationForm: { ...prev.reservationForm, description: e.target.value, descriptionEn: undefined },
                }))
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={site.reservationForm.sendToWhatsApp}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    reservationForm: {
                      ...prev.reservationForm,
                      sendToWhatsApp: e.target.checked,
                    },
                  }))
                }
                className="accent-orange-600"
              />
              Mostrar botón "Enviar por WhatsApp" al enviar reserva
            </label>
          </div>
        )

      case 'info':
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={site.info.extraNote}
              onChange={(e) =>
                onUpdateSite((prev) => ({
                  ...prev,
                  info: { ...prev.info, extraNote: e.target.value, extraNoteEn: undefined },
                }))
              }
              placeholder="Nota extra (ej. Estacionamiento gratuito)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={site.info.showMapEmbed}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    info: { ...prev.info, showMapEmbed: e.target.checked },
                  }))
                }
                className="accent-orange-600"
              />
              Mostrar mapa interactivo (auto-generado desde tu dirección)
            </label>
            {site.info.showMapEmbed && (
              <input
                type="url"
                value={site.info.mapEmbedUrl}
                onChange={(e) =>
                  onUpdateSite((prev) => ({
                    ...prev,
                    info: { ...prev.info, mapEmbedUrl: e.target.value },
                  }))
                }
                placeholder="URL de Embed (https://www.google.com/maps/embed?pb=...)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            )}
          </div>
        )
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border transition ${
        isDragging
          ? 'z-10 border-orange-500 bg-orange-50 dark:bg-orange-950/30 shadow-md'
          : item.enabled
            ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            : 'border-slate-200/70 dark:border-slate-800/50 bg-slate-100/70 dark:bg-slate-900/40 opacity-75'
      }`}
    >
      <div className="flex items-center justify-between gap-2 p-2.5">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 active:cursor-grabbing"
            title="Arrastra para reordenar"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleExpand}
            className="flex flex-1 items-center gap-1.5 text-left min-w-0"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-orange-600" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {meta.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {meta.description}
              </div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleVisible(item.id)}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold shrink-0 ${
            item.enabled
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          {item.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{item.enabled ? 'Visible' : 'Oculta'}</span>
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 dark:border-slate-800 p-3">
          {renderFormFields()}
        </div>
      )}
    </div>
  )
}

interface SectionContentAccordionProps {
  site: SiteConfig
  driveLinks: DriveLinks
  settings: AppSettings
  onUpdateSite: (updater: (prev: SiteConfig) => SiteConfig) => void
}

export function SectionContentAccordion({
  site,
  driveLinks,
  settings,
  onUpdateSite,
}: SectionContentAccordionProps) {
  const [expandedKey, setExpandedKey] = useState<SectionKey | null>('hero')
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = site.sectionsOrder.findIndex((s) => s.id === active.id)
    const newIndex = site.sectionsOrder.findIndex((s) => s.id === over.id)
    if (oldIndex !== -1 && newIndex !== -1) {
      onUpdateSite((prev) => ({
        ...prev,
        sectionsOrder: arrayMove(prev.sectionsOrder, oldIndex, newIndex),
      }))
    }
  }

  function handleToggleVisible(id: SectionKey) {
    onUpdateSite((prev) => ({
      ...prev,
      sectionsOrder: prev.sectionsOrder.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s,
      ),
    }))
  }

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Haz clic en cualquier bloque para editar sus textos y fotos, o arrástralo para cambiar su orden en la web.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={site.sectionsOrder.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {site.sectionsOrder.map((sec) => (
              <SortableSectionAccordionRow
                key={sec.id}
                item={sec}
                site={site}
                driveLinks={driveLinks}
                settings={settings}
                expanded={expandedKey === sec.id}
                onToggleExpand={() =>
                  setExpandedKey((cur) => (cur === sec.id ? null : sec.id))
                }
                onToggleVisible={handleToggleVisible}
                onUpdateSite={onUpdateSite}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
