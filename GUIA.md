# Guía de Operación — Netrunner Dan (`netdan.dev`)

Guía práctica del día a día para escribir artículos, actualizar tu foto de perfil, recibir apoyos de Ko-fi y desplegar cambios sin afectar a Daisy (`soul-cloud-tech.web.app`).

---

## 1. Publicar y editar artículos en `/admin`

1. Entra a **`https://netdan.dev/admin`** e inicia sesión con tu cuenta de Google autorizada (la sesión dura hasta 8 horas en esa pestaña y se cierra al cerrarla).
2. Crea o selecciona un post, escribe en Markdown con vista **Write / Preview / Split** y pulsa **Save draft** o **Publish**.
3. Al publicar, `blog-api` guarda el artículo en `blog/data/posts` (Firestore) e invalida automáticamente la caché de Ygdra (`https://api.netdan.dev/blog/v1/posts`).

- **Editor Markdown y soporte bilingüe (`EN / ES`):** en `/admin`, elige `Language` (`en` o `es`) y opcionalmente vincula el `Translation slug` del artículo hermano para activar el banner de cambio de idioma y las etiquetas SEO `hreflang`.
- **Site Settings y Newsletter:** personaliza título, descripción, bio, enlaces sociales y tarjetas de **Projects & Lab** sin tocar código desde `/admin` → **Site Settings**.
- **Personalización del frontend con Astro:** consulta la guía dedicada [FRONTEND-GUIDE.md](./FRONTEND-GUIDE.md) para mover secciones, cambiar colores/fuentes, añadir páginas y editar traducciones.

---

## 2. Cambiar tu foto de perfil

Coloca tu foto (`.jpg`, `.png`, `.webp` o `.avif`) dentro de `src/assets/profile-pics/` y despliega:

```bash
npm run build
firebase deploy --only hosting:blog --project soul-cloud-tech
```

Astro detecta automáticamente la imagen, la optimiza a WebP y la actualiza en el Home, bylines, tarjeta de autor, `/about` y `/admin`.

---

## 3. Desarrollo local

```bash
cp .env.example .env
npm ci
npm run dev

# O levantar Astro + blog-api juntos en 127.0.0.1
docker compose up --build
```

---

## 4. Ko-fi & Google AdSense

- **Ko-fi Webhook:** configurado en `https://api.netdan.dev/blog/v1/webhooks/kofi` (solo `POST`, autenticado por `KOFI_WEBHOOK_TOKEN` en Cloud Run). Las donaciones públicas aparecen en `/about` y todas se ven en `/admin` → **Supporters**.
- **Google AdSense:** `public/ads.txt`, `public/robots.txt`, `/about`, `/contact`, `/privacy`, `/terms` y `sitemap-index.xml` ya están configurados. Recuerda activar el banner de consentimiento UE/Reino Unido en **AdSense → Privacidad y mensajes → Reglamentos europeos** y contar con suficientes artículos originales en todas las secciones antes de solicitar revisión.
