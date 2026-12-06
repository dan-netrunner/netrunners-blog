<!-- Lang switch -->

**English** · [Español](./README.es.md)

# Netrunner Dan — Blog & Editorial CMS (Astro)

[![Live Site](https://img.shields.io/badge/Live-netdan.dev-38BDF8?style=for-the-badge&logo=astro&logoColor=white)](https://netdan.dev)
[![Astro](https://img.shields.io/badge/Astro-7-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![Firebase Hosting](https://img.shields.io/badge/Hosting-Firebase%20Multi--Site-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](./firebase.json)
[![Security](https://img.shields.io/badge/Security-OWASP%20Hardened-10B981?style=for-the-badge&logo=owasp&logoColor=white)](./firebase.json)
[![Ko-fi](https://img.shields.io/badge/Support-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/netdan)

**Netrunner Dan** (`netdan.dev` — _"Living between systems"_) is a Medium/Substack-style technical publication built with **Astro**, featuring native light/dark mode, a built-in CMS at `/admin`, SEO prerendering from the Go API, and support for **Google AdSense** and **Ko-fi**.

---

## Key Features

- **Modern editorial reading experience and technical identity (light & dark mode):** long-form serif typography paired with monospace metadata, a subtle dot-grid background in dark mode, terminal-styled code blocks, and flicker-free theme switching (no FOUC) without inline scripts.
- **Discovery, bilingual support and reading experience:**
  - **`EN / ES`** language switcher in the header (instantly translates the UI and bilingual articles) + an `All / EN / ES` filter on `/blog` + an on-demand translator only for readers whose browser is set to neither English nor Spanish (protecting code blocks with `notranslate`).
  - Global quick search (**Search / `⌘K` / `Ctrl+K`**) across articles, tags, projects and pages.
  - Granular tag filtering (clickable `#tag` chips and a filter bar at `/blog?tag=...`).
  - **Projects & Lab** section (`/projects` + a featured block on the home page) and technical profiles (**GitHub** and **LinkedIn**) integrated into the hero, About, Contact and Footer.
  - Minimalist email subscription (**Newsletter**) with _honeypot_ protection and idempotent Firestore storage.
- **Frontend editing documentation:** see [FRONTEND-GUIDE.md](./FRONTEND-GUIDE.md) and [GUIA.md](./GUIA.md) (Spanish).
- **SEO prerendering + live hydration:** during `astro build`, [build-posts.ts](./src/lib/build-posts.ts) and [build-settings.ts](./src/lib/build-settings.ts) fetch posts and settings from `https://api.netdan.dev/blog/v1` to generate indexable static HTML (`/blog/<slug>/`, `/projects/`, `/rss.xml`, `sitemap-0.xml`), while staying dynamically in sync with edits made in `/admin`.
- **Built-in editorial CMS (`/admin`):**
  - Generic public view with no stack fingerprinting and no exposed email addresses.
  - Authentication exclusively via **Google OAuth 2.0** (`browserSessionPersistence` per tab + a maximum 8-hour TTL), verified server-side by **Ygdra** + **blog-api**.
  - **Posts:** Markdown editor with bilingual **English (EN) / Español (ES)** tabs, **Write / Preview / Split** modes, a formatting toolbar plus direct cover and image upload to Cloud Storage, local autosave, and draft/published management.
  - **Site Settings:** live editing of the title, tagline, blog description, author bio/role, upload of **Brand & Media Assets** (avatar, Open Graph and banner in Cloud Storage), social links, Newsletter, and **Projects & Lab** cards.
  - **Newsletter:** private subscriber management and CSV export.
  - **Supporters (Ko-fi):** private log of donations and memberships received via webhook.
- **Private assets kept out of Git:** `src/assets/brand/`, `src/assets/profile-pics/*` and `src/assets/uploads/*` are ignored in `.gitignore`; the real assets load from Cloud Storage via **Site Settings**, while the public repository ships a lightweight SVG fallback (`src/assets/avatar-fallback.svg`) so it builds without private dependencies.
- **Monetization and compliance:**
  - **Google AdSense:** `public/ads.txt`, `public/robots.txt` (`Mediapartners-Google`), legal pages (`/about`, `/contact`, `/privacy`, `/terms`), and zero ads on `/admin`, `404`, `/post/` and empty sections.
  - **Ko-fi (`https://ko-fi.com/netdan`):** support button, a card at the end of each post, and a public _Supporters_ wall fed via webhook without PII.
- **OWASP hardening:**
  - **0 inline scripts** across the entire built site; strict CSP (`script-src 'self'`), HSTS `preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` and `Permissions-Policy`.
  - **0 KB of Firebase SDK** on public pages (only `@firebase/app` + `@firebase/auth` on `/admin`; `0` vulnerabilities in `npm audit`).
  - Firestore rules in _server-only_ mode ([`firestore.rules`](./firestore.rules)): direct browser access fully blocked (`allow read, write: if false`).

---

## Architecture and Ecosystem

| Component            | Repository / Target                                                                                      | Role                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Frontend & CMS**   | [dan-netrunner/netrunners-blog](https://github.com/dan-netrunner/netrunners-blog) (`https://netdan.dev`) | Astro blog on Firebase Hosting (`netdan-blog`)                        |
| **API Gateway**      | [dan-netrunner/ygdra](https://github.com/dan-netrunner/ygdra) (`https://api.netdan.dev`)                 | HTTPS edge, 5m cache + ETag, CORS, JWT + private OIDC                 |
| **Backend Blog API** | [dan-netrunner/netrunners-api-blog](https://github.com/dan-netrunner/netrunners-api-blog)                | Private Go 1.27 microservice on Cloud Run + Firestore (`blog/data/*`) |

---

## Configuration

Public build-time environment variables (see [`.env.example`](./.env.example); never commit `.env` or secrets):

| Variable                              | Description                                                             |
| ------------------------------------- | ----------------------------------------------------------------------- |
| `PUBLIC_API_BASE_URL`                 | Base URL of the blog gateway (default `https://api.netdan.dev/blog/v1`) |
| `PUBLIC_FIREBASE_API_KEY`             | Public API key of the Firebase Auth web app                             |
| `PUBLIC_FIREBASE_AUTH_DOMAIN`         | Firebase auth domain (`soul-cloud-tech.firebaseapp.com`)                |
| `PUBLIC_FIREBASE_PROJECT_ID`          | Firebase project ID (`soul-cloud-tech`)                                 |
| `PUBLIC_FIREBASE_STORAGE_BUCKET`      | Project storage bucket                                                  |
| `PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID                                                      |
| `PUBLIC_FIREBASE_APP_ID`              | App ID of the blog's web app                                            |

---

## Local Development, Tests and Deployment

```bash
# Install dependencies and start the dev server
npm ci
cp .env.example .env
npm run dev

# Build and audit dependencies
npm run build
npm audit

# Test the frontend + blog-api together locally (127.0.0.1 only)
docker compose up --build

# Deploy only to the netdan-blog multi-site target (leaving other project sites untouched)
firebase deploy --only hosting:blog --project soul-cloud-tech
```
