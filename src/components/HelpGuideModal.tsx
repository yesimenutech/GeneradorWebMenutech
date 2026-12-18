import {
  Cloud,
  FileCode2,
  FolderTree,
  GitBranch,
  Globe,
  HelpCircle,
  Image,
  Rocket,
  X,
} from 'lucide-react'

interface HelpGuideModalProps {
  open: boolean
  onClose: () => void
}

export function HelpGuideModal({ open, onClose }: HelpGuideModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Guía de Estructura, Imágenes y Publicación
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Todo lo necesario para usar el sistema en menos de 1 minuto y explicárselo a tu equipo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6 text-xs text-slate-600 dark:text-slate-300">
          {/* 1. ¿Dónde se suben las imágenes? */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Image className="h-4 w-4 text-orange-600" />
              1. ¿Qué portal se usa para subir las imágenes?
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-emerald-900 dark:text-emerald-300">
                  <GitBranch className="h-4 w-4" />
                  <span>Opción Recomendada: Mismo GitHub (Gratis)</span>
                </div>
                <p>
                  <strong>No necesitas portal externo.</strong> Al subir las fotos desde tu PC (descargadas del Google Drive del cliente), Menutech Maker Web las comprime automáticamente a formato <strong>WebP</strong>.
                </p>
                <p>
                  Cuando publicas a GitHub o descargas el <strong>ZIP GitHub</strong>, todas las fotos salen listas dentro de la carpeta <code>assets/img-1.webp</code> y GitHub Pages las sirve gratis junto con la web.
                </p>
              </div>

              <div className="rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-sky-900 dark:text-sky-300">
                  <Cloud className="h-4 w-4" />
                  <span>Opción Alternativa: Cloudinary CDN (Gratis)</span>
                </div>
                <p>
                  Si deseas que las imágenes vivan en un portal CDN externo y descargar solo un archivo <code>index.html</code> liviano sin carpeta <code>assets/</code>, configura tu cuenta gratis de <strong>Cloudinary</strong> (botón <em>Cloudinary</em> en <em>Mis Webs</em> con un <em>Upload Preset Unsigned</em>).
                </p>
                <p className="text-[11px] opacity-85">
                  Nota: Los enlaces de carpetas de Google Drive no funcionan directo como <code>&lt;img src&gt;</code>; úsalos como acceso directo para bajar las fotos y arrastrarlas al editor.
                </p>
              </div>
            </div>
          </section>

          {/* 2. Estructura del código exportado */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <FolderTree className="h-4 w-4 text-orange-600" />
              2. Estructura profesional del proyecto generado (para explicar a tu jefe)
            </h3>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 font-mono text-[11px] text-slate-200 space-y-1">
              <div className="text-orange-400 font-bold">nombre-del-dominio.online/</div>
              <div>├── <span className="text-emerald-400">index.html</span> <span className="text-slate-400">→ Estructura HTML5 semántica, SEO, Open Graph y JSON-LD para Google</span></div>
              <div>├── <span className="text-sky-400">css/styles.css</span> <span className="text-slate-400">→ Variables CSS de marca (5 tonos), tipografías y animaciones</span></div>
              <div>├── <span className="text-amber-300">js/main.js</span> <span className="text-slate-400">→ Menú móvil, traductor ES|EN en tiempo real, filtros, Lightbox, reservas y año Menutech</span></div>
              <div>├── <span className="text-purple-300">assets/img-*.webp</span> <span className="text-slate-400">→ Logo, fachada y platillos optimizados en formato WebP</span></div>
              <div>├── <span className="text-pink-300">CNAME</span> <span className="text-slate-400">→ Conecta el repositorio de GitHub Pages con el dominio de GoDaddy</span></div>
              <div>├── <span className="text-slate-300">sitemap.xml + robots.txt</span> <span className="text-slate-400">→ Indexación optimizada para buscadores</span></div>
              <div>└── <span className="text-slate-300">.nojekyll + manifest.webmanifest</span> <span className="text-slate-400">→ Carga directa sin Jekyll y soporte PWA</span></div>
            </div>
          </section>

          {/* 3. Flujo en menos de 1 minuto */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Rocket className="h-4 w-4 text-orange-600" />
              3. Flujo rápido para crear y publicar en menos de 1 minuto
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-4">
              {[
                {
                  step: 'Paso 1',
                  title: 'Conectar GitHub',
                  desc: 'Haz clic arriba en "Conectar GitHub" una sola vez con tu Token.',
                },
                {
                  step: 'Paso 2',
                  title: 'Pegar Ficha',
                  desc: 'En "Nueva Web", pega el brief del cliente (extrae ID, dominio, colores, CUID y redes).',
                },
                {
                  step: 'Paso 3',
                  title: 'Ajustar & Fotos',
                  desc: 'Elige tipografía animada/temática, sube fotos a WebP y traduce ES↔EN en 1 clic.',
                },
                {
                  step: 'Paso 4',
                  title: 'Publicar Repo',
                  desc: 'Pulsa "Publicar en GitHub": crea el repo con el nombre del dominio y activa Pages.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 space-y-1"
                >
                  <span className="text-[10px] font-extrabold uppercase text-orange-600">
                    {s.step}
                  </span>
                  <div className="font-bold text-slate-900 dark:text-white">{s.title}</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <FileCode2 className="h-4 w-4 text-slate-500" />
              <span>Las webs generadas funcionan también 100% sin conexión si descargas el archivo único HTML.</span>
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <Globe className="h-3.5 w-3.5" /> Compatible con GoDaddy DNS
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
