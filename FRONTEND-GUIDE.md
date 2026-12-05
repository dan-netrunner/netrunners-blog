# Guía de Personalización del Frontend (Astro) — Netrunner Dan

Guía práctica para mover bloques, cambiar estilos, agregar páginas, traducir textos y mantener el sitio (`netdan.dev`) sin romper el CSP ni el SEO.

---

## 1. Lo que puedes cambiar SIN tocar código (`/admin`)

Antes de abrir un archivo, revisa **`https://netdan.dev/admin` → Site Settings**:
- **Título, tagline y descripción del blog**
- **Nombre, handle (`@netrunnerdan`), rol y biografía del autor**
- **Enlaces de GitHub, LinkedIn y Ko-fi**
- **Activar/desactivar Newsletter** y cambiar título/descripción
- **Brand & Media Assets (Cloud Storage):** sube directamente tu Avatar, imagen Open Graph (`og:image`) y Banner social a `gs://netdan-blog-media` sin guardar originales privados en el repositorio público
- **Tarjetas de Projects & Lab** (agregar, editar, reordenar o eliminar proyectos mostrados en el Home y en `/projects`)

> Los cambios guardados en **Site Settings** se aplican en vivo al instante mediante hidratación API (`src/lib/hydrate-settings.ts`). Si además quieres actualizar el HTML estático SEO, corre `npm run build && firebase deploy --only hosting:blog`.

---

## 2. Mapa rápido del proyecto Astro

```text
blog/
├── public/                      # Archivos estáticos servidos tal cual en la raíz (/)
│   ├── ads.txt                  # Verificación Google AdSense
│   ├── robots.txt               # Reglas de crawlers (Mediapartners-Google)
│   ├── favicon.svg / .ico       # Iconos del navegador
│   ├── og-default.png           # Imagen Open Graph por defecto al compartir links
│   ├── theme-init.js            # Script externo anti-FOUC de tema claro/oscuro
│   ├── theme-toggle.js          # Lógica del botón de tema
│   └── archive-search.js        # Buscador + filtros de idioma y #tags en /blog
├── src/
│   ├── consts.ts                # Secciones principales (DevOps & Cloud, Systems Lab) y defaults
│   ├── styles/
│   │   └── global.css           # TODOS los colores, tipografías, grid y estilos de componentes
│   ├── layouts/
│   │   ├── BaseLayout.astro     # Esqueleto HTML global (<Header /> + <main> + <Footer />)
│   │   └── BlogPost.astro       # Layout de artículos/páginas editoriales (About)
│   ├── components/
│   │   ├── BaseHead.astro       # <head>: SEO, Open Graph, hreflang, AdSense
│   │   ├── Header.astro         # Barra superior, menú de navegación, botón EN/ES, Search y tema
│   │   ├── Footer.astro         # Pie de página y enlaces sociales/legales
│   │   ├── SearchModal.astro    # Modal Cmd+K / Ctrl+K + inicialización de i18n y settings
│   │   ├── PostList.astro       # Grid de tarjetas de artículos + hidratación en vivo
│   │   ├── ProjectsGrid.astro   # Tarjetas de Projects & Lab
│   │   ├── NewsletterBox.astro  # Caja de suscripción por correo (con honeypot anti-spam)
│   │   ├── SupportCard.astro    # Tarjeta de apoyo Ko-fi
│   │   ├── SupportersWall.astro # Muro público de supporters Ko-fi
│   │   ├── AuthorAvatar.astro   # Foto de perfil optimizada automáticamente
│   │   └── AuthorBioCard.astro  # Tarjeta del autor al pie de cada artículo
│   ├── lib/
│   │   ├── i18n.ts              # Diccionario EN / ES y lógica del selector de idioma
│   │   ├── api.ts               # Cliente HTTP hacia https://api.netdan.dev/blog/v1
│   │   ├── build-posts.ts       # Obtiene artículos en build time (SSG / SEO)
│   │   ├── build-settings.ts    # Obtiene Site Settings en build time
│   │   ├── hydrate-settings.ts  # Hidrata cambios de /admin -> Site Settings en vivo
│   │   └── markdown.ts          # Sanitización DOMPurify y validación de slugs/URLs
│   └── pages/
│       ├── index.astro          # Home (/)
│       ├── projects.astro       # Proyectos & Lab (/projects)
│       ├── about.astro          # Acerca (/about)
│       ├── contact.astro        # Contacto (/contact)
│       ├── privacy.astro        # Privacidad (/privacy)
│       ├── terms.astro          # Términos (/terms)
│       ├── admin.astro          # CMS privado (/admin)
│       ├── post.astro           # Visor dinámico fallback (/post/?slug=...)
│       ├── 404.astro            # Página 404
│       ├── blog/
│       │   ├── index.astro      # Archivo con filtros por sección, idioma y #tags (/blog)
│       │   └── [...slug].astro  # Páginas estáticas SEO de cada artículo (/blog/<slug>/)
│       └── sections/
│           └── [section].astro  # Páginas por sección (/sections/devops-and-cloud/, etc.)
└── firebase.json                # Headers de seguridad (CSP, HSTS) y destino hosting:blog
```

---

## 3. Recetas rápidas: cómo mover y editar cosas

### A. Reordenar, quitar o añadir bloques en el Home (`src/pages/index.astro`)
Abre `src/pages/index.astro`. Cada bloque visual del Home es una etiqueta `<section>`:
1. `.home-author-strip` — Franja superior con tu avatar, bio, GitHub y LinkedIn.
2. `#hero-feature` — Artículo destacado (`Featured`).
3. `.home-sections` — Tarjetas de `DevOps & Cloud` y `Systems Lab`.
4. `#home-latest` — Lista de artículos recientes (se oculta sola si solo hay 1 post).
5. `.home-projects` — Bloque de `Projects & Lab` (`maxItems={4}`).
6. `<NewsletterBox source="home" />` — Caja de suscripción por email.

Para **mover un bloque arriba o abajo**, simplemente corta y pega el bloque `<section>...</section>` en el orden que prefieras dentro del `<div class="wrap">`.
Para cambiar cuántos proyectos salen en el Home, cambia `maxItems={4}` por `maxItems={2}` o `maxItems={6}`.

### B. Cambiar colores, fuentes, ancho o fondo (`src/styles/global.css`)
Todas las variables están al principio de `src/styles/global.css` dentro de `:root`:
```css
:root {
  --bg-light: #ffffff;
  --bg-dark: #0b101b;          /* Fondo oscuro principal */
  --surface-dark: #111827;     /* Fondo de tarjetas en modo oscuro */
  --accent-light: #0b84d8;     /* Color de acento en modo claro */
  --accent-dark: #38bdf8;      /* Color de acento en modo oscuro (cyan Netrunner) */
  --radius: 8px;               /* Redondeo general de tarjetas y botones */
}
```
- **Ancho del contenido general:** busca `.wrap` (`width: min(1100px, 100% - 2.5rem);`).
- **Ancho de lectura de artículos:** busca `.article-wrap` (`width: min(680px, 100% - 2.5rem);`).
- **Fondo *dot-grid* en modo oscuro:** busca el bloque `background-image: radial-gradient(...)` justo debajo de `body`.

### C. Editar enlaces del menú superior (`src/components/Header.astro`) y Footer (`src/components/Footer.astro`)
- En `src/components/Header.astro`, el arreglo `links` controla los ítems de la barra de navegación:
  ```ts
  const links = [
    { href: '/', label: 'Home', i18nKey: 'nav.home', active: (p: string) => p === '/' },
    { href: '/projects', label: 'Projects', i18nKey: 'nav.projects', active: (p: string) => p.startsWith('/projects') },
    // Agrega aquí una nueva página...
  ];
  ```
- En `src/components/Footer.astro`, agrega o reordena los `<a href="...">` dentro de `<nav class="footer-nav">`.

### D. Crear una página nueva en Astro
En Astro, el enrutamiento es basado en archivos:
1. Crea `src/pages/mi-pagina.astro`:
   ```astro
   ---
   import BaseLayout from '../layouts/BaseLayout.astro';
   import { getBuildSiteSettings } from '../lib/build-settings';

   const settings = await getBuildSiteSettings();
   ---
   <BaseLayout title={`Mi Página — ${settings.siteTitle}`} description="Descripción SEO">
     <div class="wrap">
       <header class="page-head">
         <p class="page-head__kicker">LAB // NUEVA</p>
         <h1 class="page-head__title">Mi Página</h1>
       </header>
       <div class="prose">
         <p>Contenido aquí.</p>
       </div>
     </div>
   </BaseLayout>
   ```
2. Automáticamente estará disponible en `/mi-pagina/` y se agregará al `sitemap-0.xml` al compilar.

### E. Traducciones de la interfaz (`EN ↔ ES`) y posts bilingües
- **Textos de la interfaz:** edita el objeto `DICT` (`en` y `es`) en `src/lib/i18n.ts` y agrega `data-i18n="tu.clave"` al elemento HTML que quieras que cambie al pulsar **`EN / ES`** en el header.
- **Publicar un artículo en ambos idiomas (`EN` y `ES` a la vez):**
  1. En `/admin`, usa las dos pestañas **English (EN)** y **Español (ES)** justo encima del título para redactar ambas versiones dentro del mismo artículo (ambas se autoguardan y publican juntas).
  2. El lector puede alternar al instante entre **EN ↔ ES** desde el header o desde la barra superior del artículo.
  3. Para lectores cuyo navegador esté en un idioma distinto a inglés o español (ej. francés, portugués, alemán, japonés), el artículo muestra automáticamente un aviso discreto para abrir traducción instantánea sin inyectar scripts de terceros ni romper el CSP (y protege bloques de código con `notranslate`).
- **Imágenes en artículos y portada:** usa el botón **Upload cover** o **+ Upload Img** en la barra Markdown de `/admin` para subir PNG/JPEG/WebP/AVIF directamente a Cloud Storage (`gs://netdan-blog-media`) e insertar la URL pública automáticamente.

### F. Cambiar foto de perfil, favicon o portada social
- **Foto de perfil personal:** coloca tu imagen (`.jpg`, `.png`, `.webp`, `.avif`) dentro de `src/assets/profile-pics/`. Astro la detecta automáticamente sin tocar código. *(Está en `.gitignore` para no subir fotos privadas si el repo es público).*
- **Favicon / Open Graph:** reemplaza `public/favicon.svg`, `public/favicon.ico` o `public/og-default.png`.

---

## 4. Regla importante de seguridad (CSP estricto)

El sitio sirve `Content-Security-Policy` **sin `'unsafe-inline'` en `script-src`** (`firebase.json`).
- **NO** agregues `<script is:inline>...</script>` con código embebido dentro de archivos `.astro`.
- Si necesitas JavaScript interactivo, hazlo de una de estas dos formas:
  1. Un `<script>` normal de Astro que importe un módulo de `src/lib/...` (Vite lo empaqueta automáticamente en `/_astro/*.js`).
  2. Un archivo externo en `public/mi-script.js` cargado con `<script is:inline defer src="/mi-script.js"></script>`.

---

## 5. Flujo de trabajo local y despliegue

```bash
# 1. Levantar servidor local en segundo plano (con hot reload)
npx astro dev --background
# Ver logs / detener:
# npx astro dev logs
# npx astro dev stop

# 2. Compilar y verificar que no hay errores ni scripts inline
npm run build

# 3. Desplegar SOLO el blog (nunca sobrescribe Daisy)
npx firebase-tools deploy --only hosting:blog --project soul-cloud-tech --non-interactive
```
