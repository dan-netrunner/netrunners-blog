<!-- Lang switch -->

[English](./README.md) · **Español**

# Netrunner Dan — Blog & CMS Editorial (Astro)

[![Live Site](https://img.shields.io/badge/Live-netdan.dev-38BDF8?style=for-the-badge&logo=astro&logoColor=white)](https://netdan.dev)
[![Astro](https://img.shields.io/badge/Astro-7-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![Firebase Hosting](https://img.shields.io/badge/Hosting-Firebase%20Multi--Site-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](./firebase.json)
[![Security](https://img.shields.io/badge/Security-OWASP%20Hardened-10B981?style=for-the-badge&logo=owasp&logoColor=white)](./firebase.json)
[![Ko-fi](https://img.shields.io/badge/Support-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/netdan)

**Netrunner Dan** (`netdan.dev` — _"Living between systems"_) es una publicación técnica editorial estilo Medium/Substack construida con **Astro**, modo claro/oscuro nativo, CMS integrado en `/admin`, pre-renderizado SEO desde la API Go y soporte para **Google AdSense** y **Ko-fi**.

---

## Características Principales

- **Lectura editorial moderna e identidad técnica (Light & Dark mode):** Tipografía serif de lectura larga combinada con metadatos monospace, fondo sutil _dot-grid_ en modo oscuro, bloques de código con estética de terminal, cambio de tema sin parpadeo (FOUC) y sin scripts inline.
- **Descubrimiento, bilingüe y experiencia de lector:**
  - Selector de idioma **`EN / ES`** en el header (traduce interfaz y artículos bilingües al instante) + filtro `All / EN / ES` en `/blog` + traductor bajo demanda únicamente para lectores cuyo navegador no está en inglés ni español (protegiendo bloques de código con `notranslate`).
  - Buscador rápido global (**Search / `⌘K` / `Ctrl+K`**) sobre artículos, etiquetas, proyectos y páginas.
  - Filtrado granular por etiquetas (`#tag` clickables y barra de filtros en `/blog?tag=...`).
  - Sección **Projects & Lab** (`/projects` + bloque destacado en el Home) y perfiles técnicos (**GitHub** y **LinkedIn**) integrados en el Hero, About, Contact y Footer.
  - Suscripción minimalista por correo (**Newsletter**) con protección _honeypot_ y almacenamiento idempotente en Firestore.
- **Documentación para editar el frontend:** consulta [FRONTEND-GUIDE.md](./FRONTEND-GUIDE.md) y [GUIA.md](./GUIA.md).
- **Pre-renderizado SEO + hidratación en vivo:** Durante `astro build`, [build-posts.ts](./src/lib/build-posts.ts) y [build-settings.ts](./src/lib/build-settings.ts) obtienen artículos y ajustes desde `https://api.netdan.dev/blog/v1` para generar HTML estático indexable (`/blog/<slug>/`, `/projects/`, `/rss.xml`, `sitemap-0.xml`), manteniendo sincronización dinámica ante ediciones desde `/admin`.
- **CMS editorial integrado (`/admin`):**
  - Vista pública genérica sin _fingerprinting_ del stack ni exposición de correos.
  - Autenticación exclusiva vía **Google OAuth 2.0** (`browserSessionPersistence` por pestaña + TTL máximo de 8 horas) verificada en servidor por **Ygdra** + **blog-api**.
  - **Posts:** Editor Markdown con pestañas bilingües **English (EN) / Español (ES)**, modos **Write / Preview / Split**, barra de formato + subida directa de portadas e imágenes a Cloud Storage, autoguardado local y gestión de borradores/publicados.
  - **Site Settings:** Edición en vivo del título, tagline, descripción del blog, bio/rol del autor, subida de **Brand & Media Assets** (Avatar, Open Graph y Banner en Cloud Storage), enlaces sociales, Newsletter y tarjetas de **Projects & Lab**.
  - **Newsletter:** Gestión privada de suscriptores y exportación CSV.
  - **Supporters (Ko-fi):** Registro privado de donaciones y membresías recibidas vía webhook.
- **Assets privados fuera de Git:** `src/assets/brand/`, `src/assets/profile-pics/*` y `src/assets/uploads/*` están ignorados en `.gitignore`; los assets reales se cargan desde Cloud Storage vía **Site Settings**, mientras el repo público incluye un fallback SVG ligero (`src/assets/avatar-fallback.svg`) para compilar sin dependencias privadas.
- **Monetización y cumplimiento:**
  - **Google AdSense:** `public/ads.txt`, `public/robots.txt` (`Mediapartners-Google`), páginas legales (`/about`, `/contact`, `/privacy`, `/terms`), cero anuncios en `/admin`, `404`, `/post/` y secciones vacías.
  - **Ko-fi (`https://ko-fi.com/netdan`):** botón de apoyo, tarjeta al pie de cada post y muro público de _Supporters_ alimentado vía webhook sin PII.
- **Endurecimiento OWASP:**
  - **0 scripts inline** en todo el sitio construido; CSP estricto (`script-src 'self'`), HSTS `preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` y `Permissions-Policy`.
  - **0 KB de Firebase SDK** en páginas públicas (solo `@firebase/app` + `@firebase/auth` en `/admin`; `0` vulnerabilidades en `npm audit`).
  - Reglas de Firestore en modo _server-only_ ([`firestore.rules`](./firestore.rules)): bloqueo total de acceso directo desde navegadores (`allow read, write: if false`).

---

## Arquitectura y Ecosistema

| Componente           | Repositorio / Destino                                                                                    | Rol                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Frontend & CMS**   | [dan-netrunner/netrunners-blog](https://github.com/dan-netrunner/netrunners-blog) (`https://netdan.dev`) | Blog Astro en Firebase Hosting (`netdan-blog`)                         |
| **API Gateway**      | [dan-netrunner/ygdra](https://github.com/dan-netrunner/ygdra) (`https://api.netdan.dev`)                 | Borde HTTPS, caché 5m + ETag, CORS, JWT + OIDC privado                 |
| **Backend Blog API** | [dan-netrunner/netrunners-api-blog](https://github.com/dan-netrunner/netrunners-api-blog)                | Microservicio Go 1.27 privado en Cloud Run + Firestore (`blog/data/*`) |

---

## Configuración

Variables de entorno públicas de compilación (ver [`.env.example`](./.env.example); nunca subas `.env` ni secretos):

| Variable                              | Descripción                                                              |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `PUBLIC_API_BASE_URL`                 | URL base del gateway del blog (default `https://api.netdan.dev/blog/v1`) |
| `PUBLIC_FIREBASE_API_KEY`             | API key pública de la Web App de Firebase Auth                           |
| `PUBLIC_FIREBASE_AUTH_DOMAIN`         | Dominio Auth de Firebase (`soul-cloud-tech.firebaseapp.com`)             |
| `PUBLIC_FIREBASE_PROJECT_ID`          | ID del proyecto Firebase (`soul-cloud-tech`)                             |
| `PUBLIC_FIREBASE_STORAGE_BUCKET`      | Bucket de almacenamiento del proyecto                                    |
| `PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de Firebase                                                    |
| `PUBLIC_FIREBASE_APP_ID`              | App ID de la Web App del blog                                            |

---

## Desarrollo Local, Tests y Despliegue

```bash
# Instalar dependencias y levantar en desarrollo
npm ci
cp .env.example .env
npm run dev

# Compilar y auditar dependencias
npm run build
npm audit

# Probar Frontend + blog-api juntos en local (solo 127.0.0.1)
docker compose up --build

# Desplegar exclusivamente al sitio multi-site netdan-blog (sin tocar otros sitios del proyecto)
firebase deploy --only hosting:blog --project soul-cloud-tech
```
