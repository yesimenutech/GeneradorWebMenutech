# Menutech Studio — Generador Web Optimizado

Generador web multi-plantilla y multi-cuenta diseñado para crear, gestionar y exportar páginas web ultrarrápidas para restaurantes, listo para funcionar gratis en **GitHub Pages**.

## Características principales

- **Multi-Cuenta ilimitado + Respaldo JSON + Importador CSV:** Administra decenas o cientos de cuentas de restaurantes en IndexedDB (`Dexie`), clona sitios en 1 clic e importa listas enteras desde CSV.
- **Apartado de Usuarios y Operadores:** Crea administradores, editores o cuentas de cliente y asigna sitios web por operador.
- **4 Plantillas Optimizadas:** *Clásica Editorial*, *Bistró Nocturno*, *Street & Express* y *Minimalista Café*, intercambiables sin perder el contenido.
- **Pedidos Online y Reservas Flexibles:** Soporta tanto **Widget Menutech (`CUID` / `RUID`)** como **Enlace Directo (URL)**, WhatsApp, UberEats/DoorDash o modo oculto.
- **Ahorro de tiempo al máximo:**
  - Auto-relleno inteligente por giro (*Mexicana, Italiana, Cafetería, Burgers, Sushi, Steakhouse*).
  - **Pegado Inteligente (Smart Paste):** pega texto de Google Maps/WhatsApp para rellenar teléfono, dirección, horarios y redes automáticamente.
  - **Compresión WebP automática en el navegador:** reduce el peso de las fotos antes de exportar (con soporte opcional para Cloudinary *Unsigned Upload*).
  - **Reordenamiento Drag & Drop** de secciones y **Fuente Única de Verdad** para dirección, teléfono y horarios.
- **Salida Súper Optimizada (SEO & Rendimiento):**
  - HTML5 semántico + CSS crítico minificado + Schema.org `Restaurant` JSON-LD + Open Graph + Favicon SVG.
  - Exportación en **HTML único** o **ZIP completo** (`index.html`, `assets/*.webp`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`).

## Librerías gratuitas utilizadas

- `react` + `vite` + `tailwindcss`
- `dexie` (IndexedDB para múltiples cuentas y usuarios sin servidor)
- `@dnd-kit/core` + `@dnd-kit/sortable` (arrastrar y reordenar secciones)
- `browser-image-compression` (conversión y compresión WebP en el navegador)
- `jszip` + `file-saver` (empaquetado de sitios listos para hosting)
- `lucide-react` + `sonner`

## Desarrollo local

```bash
npm install
npm run dev
```

## Publicar gratis en GitHub Pages

1. Sube este proyecto a la rama `main` de tu repositorio `yesimenutech/GeneradorWebMenutech`.
2. En GitHub, ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
3. El workflow `.github/workflows/deploy.yml` compilará y publicará el sitio automáticamente.
