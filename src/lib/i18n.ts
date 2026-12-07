export type SiteLang = 'en' | 'es';

const STORAGE_KEY = 'netdan_lang';

const DICT: Record<SiteLang, Record<string, string>> = {
	en: {
		'skip.content': 'Skip to content',
		'nav.home': 'Home',
		'nav.sections': 'Sections',
		'nav.archive': 'Posts',
		'nav.projects': 'Projects',
		'nav.about': 'About Me',
		'nav.contact': 'Contact',
		'nav.privacy': 'Privacy',
		'nav.terms': 'Terms',
		'action.search': 'Search',
		'home.featured': 'Latest',
		'home.featuredKicker': '01 // LATEST ARTICLE',
		'home.latestKicker': '02 // MORE ARTICLES',
		'home.sectionsKicker': 'INDEX // SECTIONS',
		'home.projectsKicker': 'LAB // SELECTED PROJECTS',
		'home.sections': 'Sections',
		'home.viewArchive': 'All posts →',
		'home.latest': 'Latest',
		'home.allPosts': 'All posts →',
		'home.projectsLab': 'Projects & Lab',
		'home.allProjects': 'All projects →',
		'home.readPost': 'Read post →',
		'rail.searchPlaceholder': 'Search articles, tags...',
		'rail.topics': 'Sections & Topics',
		'rail.tags': 'Popular Tags',
		'rail.supportTitle': 'Support the Lab',
		'rail.supportDesc': 'Independent DevOps & homelab guides. Buy me a coffee on Ko-fi.',
		'toc.title': 'On this page',
		'toc.copyLink': 'Copy link',
		'toc.copied': 'Link copied!',
		'footer.explore': 'Explore',
		'footer.sections': 'Sections',
		'footer.connect': 'Connect & Legal',
		'footer.rights': 'Independent technical publication.',
		'section.devops.desc':
			'Deep dives on Kubernetes, GitOps, Cilium networking, CI/CD, Linux, secrets management, and reliable infrastructure.',
		'section.systems.desc':
			'Hands-on homelab builds, Talos Linux, Rook-Ceph, mesh networking, architecture diagrams, and developer tooling.',
		'section.pills.desc':
			'Quick CLI tricks, architecture sketches, Kubernetes study notes, and behind-the-scenes lab experiments.',
		'archive.title': 'Posts',
		'archive.all': 'All',
		'archive.filterPlaceholder': 'Filter by keyword or tag...',
		'archive.allTags': 'All tags',
		'archive.allLangs': 'All languages',
		'archive.filteringTag': 'Filtering by tag',
		'archive.clearFilter': 'Clear filter ×',
		'archive.noMatchTitle': 'No matching posts',
		'archive.noMatchDesc': 'Try another keyword, language, or clear the active tag filter.',
		'empty.noPostsTitle': 'No posts published here yet',
		'empty.noPostsDesc':
			'New technical guides publish regularly. Explore the full archive, Projects, or RSS.',
		'projects.kicker': 'SYSTEMS // STACK & REPOSITORIES',
		'projects.title': 'Projects & Lab',
		'projects.stackHeading': 'Core Stack & Homelab',
		'projects.viewCta': 'View ↗',
		'projects.stack1.kicker': 'PLATFORM // 01',
		'projects.stack1.title': 'Kubernetes & GitOps',
		'projects.stack1.desc':
			'Talos Linux, Flux CD, Cilium eBPF & Gateway API, ExternalDNS, cert-manager, and Rook-Ceph distributed storage.',
		'projects.stack2.kicker': 'SECURITY // 02',
		'projects.stack2.title': 'Zero-Trust & Identity',
		'projects.stack2.desc':
			'HashiCorp Vault, External Secrets Operator, ZITADEL OIDC, NetBird / Tailscale mesh networking, and Cloud Run private IAM.',
		'projects.stack3.kicker': 'RUNTIME // 03',
		'projects.stack3.title': 'Backend & Automation',
		'projects.stack3.desc':
			'Go microservices, Python FastAPI, Terraform IaC, Tekton CI/CD, VictoriaMetrics & Vector observability pipelines.',
		'article.backArchive': '← Back to posts',
		'article.backHome': '← Back to home',
		'article.top': 'Top ↑',
		'article.updated': 'Updated',
		'article.shareLabel': 'Share this guide',
		'article.shareX': 'Share on X',
		'article.shareLinkedIn': 'LinkedIn',
		'article.prevPost': '← Previous article',
		'article.nextPost': 'Next article →',
		'article.relatedKicker': 'NEXT // RELATED READING',
		'article.relatedTitle': 'Related Articles',
		'engagement.reactionsLabel': 'Did this guide help?',
		'engagement.reactionLike': 'Helpful',
		'engagement.reactionFire': 'Fire',
		'engagement.reactionRocket': 'Ship it',
		'engagement.reactionInsightful': 'Insightful',
		'engagement.commentsKicker': 'DISCUSSION // ZERO-LOGIN',
		'engagement.commentsTitle': 'Comments',
		'engagement.empty': 'No comments yet. Start the discussion below!',
		'engagement.formTitle': 'Leave a comment',
		'engagement.nameLabel': 'Name',
		'engagement.namePlaceholder': 'Your name or handle',
		'engagement.emailLabel': 'Email (optional · private)',
		'engagement.emailPlaceholder': 'you@domain.com',
		'engagement.emailHint': 'Never shown publicly — visible only to the author.',
		'engagement.bodyLabel': 'Comment',
		'engagement.bodyPlaceholder': 'Share a thought, question, or lab setup note...',
		'engagement.submit': 'Post comment',
		'engagement.submitting': 'Sending...',
		'engagement.instantNote': 'No login required · Comments appear right away.',
		'engagement.moderationNote': 'No login required · Comments are moderated before appearing.',
		'engagement.reply': 'Reply',
		'engagement.cancelReply': 'Cancel reply',
		'engagement.replyingTo': 'Replying to',
		'engagement.authorBadge': 'AUTHOR',
		'engagement.publishedSuccess': 'Comment published! Thanks for joining the discussion.',
		'engagement.pendingSuccess':
			'Thanks! Your comment has been received and will appear once approved.',
		'engagement.tooFast': 'Please take a couple seconds before submitting your comment.',
		'engagement.rateLimit': 'Too many comments sent recently. Please try again in a few minutes.',
		'engagement.error': 'Could not submit your comment right now. Please try again.',
		'article.readInEs': 'Leer este artículo en Español →',
		'article.readInEn': 'Read this article in English →',
		'article.inlineSwitch': 'Available in English & Español:',
		'article.esFallbackNotice': 'This article is currently written in English.',
		'article.esFallbackCta': 'Translate to Spanish with Google Translate ↗',
		'article.enFallbackNotice': 'This article is currently written in Spanish.',
		'article.enFallbackCta': 'Translate to English with Google Translate ↗',
		'article.loading': 'Loading post...',
		'article.notFoundTitle': 'Post not found',
		'newsletter.kicker': 'NEWSLETTER // DISPATCH',
		'newsletter.placeholder': 'you@domain.com',
		'newsletter.subscribe': 'Subscribe',
		'newsletter.subscribing': 'Subscribing...',
		'newsletter.invalidEmail': 'Please enter a valid email address.',
		'newsletter.success': 'Subscribed. Thanks for following along!',
		'newsletter.rateLimit': 'Too many attempts. Please try again in a minute.',
		'newsletter.error': 'Unable to subscribe right now. Please try again later.',
		'support.kicker': 'Independent technical writing',
		'support.headingDefault': 'Support Netrunner Dan',
		'support.descDefault':
			'If these deep dives on Kubernetes, Go, and homelab systems saved you hours of debugging, you can buy me a coffee on Ko-fi.',
		'support.cta': 'Support on Ko-fi',
		'supporters.title': 'Recent Supporters',
		'supporters.subPrefix': 'Thank you to everyone backing this publication on',
		'author.writtenBy': 'Written by',
		'author.aboutLink': 'About →',
		'about.projectsCta': 'Projects & Lab →',
		'contact.badge': 'Contact',
		'contact.title': 'Contact',
		'contact.subtitle':
			'Questions about an article, architecture review requests, corrections, or collaboration inquiries.',
		'legal.badge': 'Legal',
		'legal.updated': 'Last updated: December 2026',
		'privacy.title': 'Privacy Policy',
		'terms.title': 'Terms of Use',
		'notFound.title': '404 — Page not found',
		'cmdk.placeholder': 'Search posts, tags, projects...',
		'cmdk.nav': 'Navigate',
		'cmdk.open': 'Open',
		'cmdk.close': 'Close',
		'cmdk.indexing': 'Indexing posts and projects...',
	},
	es: {
		'skip.content': 'Ir al contenido',
		'nav.home': 'Inicio',
		'nav.sections': 'Secciones',
		'nav.archive': 'Artículos',
		'nav.projects': 'Proyectos',
		'nav.about': 'Sobre mí',
		'nav.contact': 'Contacto',
		'nav.privacy': 'Privacidad',
		'nav.terms': 'Términos',
		'action.search': 'Buscar',
		'home.featured': 'Reciente',
		'home.featuredKicker': '01 // ÚLTIMO ARTÍCULO',
		'home.latestKicker': '02 // MÁS ARTÍCULOS',
		'home.sectionsKicker': 'ÍNDICE // SECCIONES',
		'home.projectsKicker': 'LAB // PROYECTOS DESTACADOS',
		'home.sections': 'Secciones',
		'home.viewArchive': 'Ver artículos →',
		'home.latest': 'Recientes',
		'home.allPosts': 'Todos los posts →',
		'home.projectsLab': 'Proyectos y Lab',
		'home.allProjects': 'Ver proyectos →',
		'home.readPost': 'Leer artículo →',
		'rail.searchPlaceholder': 'Buscar artículos, etiquetas...',
		'rail.topics': 'Secciones y Temas',
		'rail.tags': 'Etiquetas',
		'rail.supportTitle': 'Apoya el Lab',
		'rail.supportDesc': 'Guías independientes de DevOps y homelab. Invítame un café en Ko-fi.',
		'toc.title': 'En este artículo',
		'toc.copyLink': 'Copiar enlace',
		'toc.copied': '¡Enlace copiado!',
		'footer.explore': 'Explorar',
		'footer.sections': 'Secciones',
		'footer.connect': 'Contacto y Legal',
		'footer.rights': 'Publicación técnica independiente.',
		'section.devops.desc':
			'Guías prácticas sobre Kubernetes, GitOps, redes con Cilium, CI/CD, Linux, gestión de secretos e infraestructura confiable.',
		'section.systems.desc':
			'Proyectos de homelab, Talos Linux, Rook-Ceph, redes mesh, diagramas de arquitectura y herramientas para desarrolladores.',
		'section.pills.desc':
			'Trucos rápidos de la interfaz de línea de comandos, esquemas de arquitectura, notas de estudio de Kubernetes y experimentos de laboratorio entre bastidores.',
		'archive.title': 'Artículos',
		'archive.all': 'Todos',
		'archive.filterPlaceholder': 'Filtrar por palabra o etiqueta...',
		'archive.allTags': 'Todas las etiquetas',
		'archive.allLangs': 'Todos los idiomas',
		'archive.filteringTag': 'Filtrando por etiqueta',
		'archive.clearFilter': 'Limpiar filtro ×',
		'archive.noMatchTitle': 'Sin artículos coincidentes',
		'archive.noMatchDesc': 'Prueba con otra palabra clave, idioma o limpia el filtro de etiqueta.',
		'empty.noPostsTitle': 'Aún no hay artículos publicados aquí',
		'empty.noPostsDesc':
			'Nuevas guías técnicas se publican regularmente. Explora el archivo, Proyectos o RSS.',
		'projects.kicker': 'SISTEMAS // STACK Y REPOSITORIOS',
		'projects.title': 'Proyectos y Lab',
		'projects.stackHeading': 'Stack Principal y Homelab',
		'projects.viewCta': 'Ver ↗',
		'projects.stack1.kicker': 'PLATAFORMA // 01',
		'projects.stack1.title': 'Kubernetes y GitOps',
		'projects.stack1.desc':
			'Talos Linux, Flux CD, Cilium eBPF y Gateway API, ExternalDNS, cert-manager y almacenamiento distribuido con Rook-Ceph.',
		'projects.stack2.kicker': 'SEGURIDAD // 02',
		'projects.stack2.title': 'Zero-Trust e Identidad',
		'projects.stack2.desc':
			'HashiCorp Vault, External Secrets Operator, ZITADEL OIDC, redes mesh con NetBird / Tailscale e IAM privado en Cloud Run.',
		'projects.stack3.kicker': 'EJECUCIÓN // 03',
		'projects.stack3.title': 'Backend y Automatización',
		'projects.stack3.desc':
			'Microservicios en Go, Python FastAPI, Terraform IaC, Tekton CI/CD y pipelines de observabilidad con VictoriaMetrics y Vector.',
		'article.backArchive': '← Volver a artículos',
		'article.backHome': '← Volver al inicio',
		'article.top': 'Subir ↑',
		'article.updated': 'Actualizado',
		'article.shareLabel': 'Comparte esta guía',
		'article.shareX': 'Compartir en X',
		'article.shareLinkedIn': 'LinkedIn',
		'article.prevPost': '← Artículo anterior',
		'article.nextPost': 'Siguiente artículo →',
		'article.relatedKicker': 'SIGUIENTE // LECTURAS RELACIONADAS',
		'article.relatedTitle': 'Artículos relacionados',
		'engagement.reactionsLabel': '¿Te sirvió esta guía?',
		'engagement.reactionLike': 'Útil',
		'engagement.reactionFire': 'Brutal',
		'engagement.reactionRocket': 'A prod',
		'engagement.reactionInsightful': 'Buen dato',
		'engagement.commentsKicker': 'DISCUSIÓN // SIN REGISTRO',
		'engagement.commentsTitle': 'Comentarios',
		'engagement.empty': 'Aún no hay comentarios. ¡Inicia la conversación abajo!',
		'engagement.formTitle': 'Dejar un comentario',
		'engagement.nameLabel': 'Nombre',
		'engagement.namePlaceholder': 'Tu nombre o alias',
		'engagement.emailLabel': 'Correo (opcional · privado)',
		'engagement.emailPlaceholder': 'tu@correo.com',
		'engagement.emailHint': 'Nunca se publica — solo visible para el autor.',
		'engagement.bodyLabel': 'Comentario',
		'engagement.bodyPlaceholder': 'Comparte una duda, idea o experiencia de tu lab...',
		'engagement.submit': 'Enviar comentario',
		'engagement.submitting': 'Enviando...',
		'engagement.instantNote': 'Sin login · Tu comentario aparece al instante.',
		'engagement.moderationNote': 'Sin login · Los comentarios se moderan antes de publicarse.',
		'engagement.reply': 'Responder',
		'engagement.cancelReply': 'Cancelar respuesta',
		'engagement.replyingTo': 'Respondiendo a',
		'engagement.authorBadge': 'AUTOR',
		'engagement.publishedSuccess': '¡Comentario publicado! Gracias por participar.',
		'engagement.pendingSuccess':
			'¡Gracias! Tu comentario quedó en cola de moderación y aparecerá al ser aprobado.',
		'engagement.tooFast': 'Espera un par de segundos antes de enviar tu comentario.',
		'engagement.rateLimit': 'Enviaste varios comentarios recientes. Intenta en unos minutos.',
		'engagement.error': 'No se pudo enviar tu comentario ahora. Intenta nuevamente.',
		'article.readInEs': 'Leer este artículo en Español →',
		'article.readInEn': 'Read this article in English →',
		'article.inlineSwitch': 'Disponible en English y Español:',
		'article.esFallbackNotice': 'Este artículo aún está redactado solo en inglés.',
		'article.esFallbackCta': 'Traducir al español con Google Translate ↗',
		'article.enFallbackNotice': 'Este artículo está redactado en español.',
		'article.enFallbackCta': 'Translate to English with Google Translate ↗',
		'article.loading': 'Cargando artículo...',
		'article.notFoundTitle': 'Artículo no encontrado',
		'newsletter.kicker': 'NEWSLETTER // DESPACHO',
		'newsletter.placeholder': 'tu@correo.com',
		'newsletter.subscribe': 'Suscribirme',
		'newsletter.subscribing': 'Suscribiendo...',
		'newsletter.invalidEmail': 'Ingresa un correo electrónico válido.',
		'newsletter.success': '¡Suscripción confirmada! Gracias por leer el blog.',
		'newsletter.rateLimit': 'Demasiados intentos. Intenta nuevamente en un minuto.',
		'newsletter.error': 'No se pudo completar la suscripción ahora. Intenta más tarde.',
		'support.kicker': 'Escritura técnica independiente',
		'support.headingDefault': 'Apoya a Netrunner Dan',
		'support.descDefault':
			'Si estas guías sobre Kubernetes, Go y sistemas de homelab te ahorraron horas de depuración, puedes invitarme un café en Ko-fi.',
		'support.cta': 'Apoyar en Ko-fi',
		'supporters.title': 'Seguidores recientes',
		'supporters.subPrefix': 'Gracias a todos los que apoyan esta publicación en',
		'author.writtenBy': 'Escrito por',
		'author.aboutLink': 'Sobre mí →',
		'about.projectsCta': 'Proyectos y Lab →',
		'contact.badge': 'Contacto',
		'contact.title': 'Contacto',
		'contact.subtitle':
			'Preguntas sobre algún artículo, solicitudes de revisión de arquitectura, correcciones o propuestas de colaboración.',
		'legal.badge': 'Legal',
		'legal.updated': 'Última actualización: diciembre de 2026',
		'privacy.title': 'Política de Privacidad',
		'terms.title': 'Términos de Uso',
		'notFound.title': '404 — Página no encontrada',
		'cmdk.placeholder': 'Buscar artículos, etiquetas, proyectos...',
		'cmdk.nav': 'Navegar',
		'cmdk.open': 'Abrir',
		'cmdk.close': 'Cerrar',
		'cmdk.indexing': 'Indexando artículos y proyectos...',
	},
};

/**
 * Idiomatic Spanish translations for default English copy stored in SiteSettings
 * and default Projects cards. Custom user-authored text is preserved untouched.
 */
const EN_COPY_TO_ES: Record<string, string> = {
	'DevOps & Systems Engineer': 'Ingeniero DevOps y de Sistemas',
	'Living between systems — hands-on DevOps, Kubernetes, cloud infrastructure, and homelab builds explained with real-world setups and clear architecture.':
		'Living between systems — DevOps práctico, Kubernetes, infraestructura en la nube y proyectos de homelab explicados con entornos reales y arquitectura clara.',
	'Living between systems. Hands-on DevOps, Kubernetes, cloud infrastructure, and homelab builds explained with real-world setups and clear architecture.':
		'Living between systems. DevOps práctico, Kubernetes, infraestructura en la nube y proyectos de homelab explicados con entornos reales y arquitectura clara.',
	'Living between systems — documenting practical Kubernetes, GitOps, Go services, cloud infrastructure, and homelab engineering.':
		'Living between systems — documentando Kubernetes práctico, GitOps, servicios en Go, infraestructura en la nube e ingeniería de homelab.',
	'Living between systems, documenting practical Kubernetes, GitOps, Go services, cloud infrastructure, and homelab engineering.':
		'Living between systems, documentando Kubernetes práctico, GitOps, servicios en Go, infraestructura en la nube e ingeniería de homelab.',
	'Stay in the loop': 'Mantente al día',
	'NEWSLETTER // DISPATCH': 'NEWSLETTER // DESPACHO',
	'New deep dives on Kubernetes, GitOps, Go services, and homelab builds straight to your inbox. No spam, unsubscribe anytime.':
		'Nuevas guías sobre Kubernetes, GitOps, servicios en Go y proyectos de homelab directo a tu correo. Sin spam, puedes cancelar cuando quieras.',
	'Independent technical publication.': 'Publicación técnica independiente.',
	'Independent technical writing': 'Escritura técnica independiente',
	'Support Netrunner Dan': 'Apoya a Netrunner Dan',
	'If these deep dives on Kubernetes, Go, and homelab systems saved you hours of debugging, you can buy me a coffee on Ko-fi.':
		'Si estas guías sobre Kubernetes, Go y sistemas de homelab te ahorraron horas de depuración, puedes invitarme un café en Ko-fi.',
	'Support on Ko-fi': 'Apoyar en Ko-fi',
	Production: 'Producción',
	Active: 'Activo',
	Lab: 'Laboratorio',
	'Open Source': 'Open Source',
	Archived: 'Archivado',
	'Lightweight Go API gateway powering api.netdan.dev with private Cloud Run OIDC proxying, rate limiting, and zero-trust routing.':
		'API gateway ligero en Go que impulsa api.netdan.dev con proxy OIDC privado en Cloud Run, rate limiting y enrutamiento zero-trust.',
	'Zero-trust Go API gateway on Cloud Run with Firebase RS256 auth, GCP OIDC forwarding, per-route ETag caching, and rate limiting.':
		'API gateway zero-trust en Go sobre Cloud Run con autenticación Firebase RS256, reenvío GCP OIDC, caché ETag por ruta y rate limiting.',
	'Engineering publication and headless CMS built with Astro, Go, Firebase Auth, and Cloud Firestore.':
		'Publicación técnica y CMS headless construido con Astro, Go, Firebase Auth y Cloud Firestore.',
	'Static Astro publication backed by a private Go + Firestore CMS, Ko-fi supporter wall, Cmd+K search, and strict CSP.':
		'Publicación estática en Astro respaldada por un CMS privado en Go + Firestore, muro de seguidores de Ko-fi, búsqueda Cmd+K y CSP estricto.',
	'High-contrast cyberpunk design system and component toolkit crafted for developer documentation and dashboards.':
		'Sistema de diseño cyberpunk de alto contraste y kit de componentes creado para documentación técnica y dashboards.',
	'Cyberpunk-inspired Kotlin Multiplatform / WASM UI experiment deployed globally on Cloudflare.':
		'Experimento de interfaz cyberpunk en Kotlin Multiplatform / WASM desplegado globalmente en Cloudflare.',
	'Automated Venezuelan Central Bank (BCV) exchange rate fetcher and lightweight API utility.':
		'Extractor automatizado de tasas de cambio del Banco Central de Venezuela (BCV) y utilidad API ligera.',
	'Open-source Go Cloud Function scraping and archiving official BCV USD/EUR exchange rates with Google Sheets persistence.':
		'Cloud Function open-source en Go que recopila y archiva las tasas oficiales USD/EUR del BCV con persistencia en Google Sheets.',
};

const AUTO_COPY_SELECTOR = [
	'[data-site-description]',
	'[data-site-footer-rights]',
	'[data-site-author-role]',
	'[data-site-author-bio]',
	'[data-site-newsletter-kicker]',
	'[data-site-newsletter-heading]',
	'[data-site-newsletter-desc]',
	'[data-site-support-kicker]',
	'[data-site-support-heading]',
	'[data-site-support-desc]',
	'[data-site-support-cta]',
	'[data-project-status]',
	'[data-project-desc]',
].join(', ');

export function normalizeLang(raw?: string | null): SiteLang {
	return raw?.trim().toLowerCase() === 'es' ? 'es' : 'en';
}

export function getSavedLang(): SiteLang {
	if (typeof window === 'undefined') return 'en';
	try {
		const urlLang = new URLSearchParams(window.location.search).get('lang');
		if (urlLang === 'en' || urlLang === 'es') {
			localStorage.setItem(STORAGE_KEY, urlLang);
			return urlLang;
		}
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'en' || saved === 'es') return saved;
		// First visit: auto-select Spanish if browser locale is Spanish
		const browserLang = (navigator.language || '').toLowerCase();
		if (browserLang.startsWith('es')) return 'es';
		return 'en';
	} catch {
		return 'en';
	}
}

export function setSavedLang(lang: SiteLang): void {
	if (typeof window === 'undefined') return;
	try {
		localStorage.setItem(STORAGE_KEY, lang);
	} catch {}
}

export function t(key: string, lang: SiteLang = 'en'): string {
	return DICT[lang]?.[key] ?? DICT.en[key] ?? key;
}

export function translateKnownCopy(raw: string, lang: SiteLang): string {
	if (lang !== 'es') return raw;
	return EN_COPY_TO_ES[raw.trim()] ?? raw;
}

/**
 * Returns browser locale info ONLY when the visitor's preferred browser language
 * is neither English nor Spanish (e.g., fr, pt, de, ja, zh), so we can offer
 * an unobtrusive instant-translation helper strictly for non-EN/ES readers.
 */
export function detectOtherBrowserLanguage(): { code: string; label: string } | null {
	if (typeof navigator === 'undefined') return null;
	const raw = (navigator.language || '').trim();
	if (!raw) return null;
	const base = raw.split('-')[0].toLowerCase();
	if (!base || base === 'en' || base === 'es') return null;
	if (!/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,4})?$/.test(raw)) return null;

	const code = raw.toLowerCase().startsWith('zh') ? raw : base;
	let label = code.toUpperCase();
	try {
		if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
			const dn = new Intl.DisplayNames([raw, 'en'], { type: 'language' });
			label = dn.of(code) || label;
		}
	} catch {}
	return { code, label };
}

function getCanonicalArticleUrl(): string {
	const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
	let canonical = canonicalEl?.href || window.location.href;
	// Preserve query string on /post/?slug=... so Google Translate opens the exact article
	if (window.location.pathname.startsWith('/post') && window.location.search) {
		try {
			const u = new URL(canonical);
			u.search = window.location.search;
			canonical = u.toString();
		} catch {}
	}
	return canonical;
}

function protectCodeBlocksFromTranslation(): void {
	for (const el of document.querySelectorAll('.prose pre, .prose code')) {
		el.classList.add('notranslate');
		el.setAttribute('translate', 'no');
	}
}

function updateArticleFallbackBanner(lang: SiteLang): boolean {
	const banner = document.getElementById('article-translate-fallback');
	const msgEl = document.getElementById('article-translate-fallback-msg');
	const linkEl = document.getElementById(
		'article-translate-fallback-link',
	) as HTMLAnchorElement | null;
	const article = document.querySelector<HTMLElement>('[data-bilingual-article="true"]');
	if (!banner || !linkEl || !article) return false;

	const hasEs = article.dataset.hasEs === 'true';
	const postLang = article.dataset.postLang === 'es' ? 'es' : 'en';
	const siblingBanner =
		document.getElementById('post-translation-banner') ||
		document.getElementById('dyn-translation-banner');
	const hasSiblingTranslation = Boolean(siblingBanner && !siblingBanner.hidden);

	const canonical = getCanonicalArticleUrl();
	if (!/^https?:\/\//i.test(canonical)) {
		banner.hidden = true;
		return false;
	}

	if (lang === 'es' && postLang === 'en' && !hasEs && !hasSiblingTranslation) {
		if (msgEl) msgEl.textContent = DICT.es['article.esFallbackNotice'];
		linkEl.textContent = DICT.es['article.esFallbackCta'];
		linkEl.href = `https://translate.google.com/translate?sl=en&tl=es&u=${encodeURIComponent(canonical)}`;
		banner.hidden = false;
		return true;
	}

	if (lang === 'en' && postLang === 'es' && !hasEs && !hasSiblingTranslation) {
		if (msgEl) msgEl.textContent = DICT.en['article.enFallbackNotice'];
		linkEl.textContent = DICT.en['article.enFallbackCta'];
		linkEl.href = `https://translate.google.com/translate?sl=es&tl=en&u=${encodeURIComponent(canonical)}`;
		banner.hidden = false;
		return true;
	}

	banner.hidden = true;
	return false;
}

function setupOtherLanguageBanner(fallbackVisible = false): void {
	const banner = document.getElementById('other-lang-banner');
	const link = document.getElementById('other-lang-translate-link') as HTMLAnchorElement | null;
	const labelEl = document.getElementById('other-lang-name');
	if (!banner || !link) return;

	if (fallbackVisible) {
		banner.hidden = true;
		return;
	}

	const other = detectOtherBrowserLanguage();
	if (!other) {
		banner.hidden = true;
		return;
	}
	const canonical = getCanonicalArticleUrl();
	if (!/^https?:\/\//i.test(canonical)) return;

	link.href = `https://translate.google.com/translate?sl=en&tl=${encodeURIComponent(other.code)}&u=${encodeURIComponent(canonical)}`;
	if (labelEl) labelEl.textContent = other.label;
	banner.hidden = false;
}

function applyLocalizedAutoCopy(lang: SiteLang): void {
	for (const el of document.querySelectorAll<HTMLElement>(AUTO_COPY_SELECTOR)) {
		if (!el.dataset.enOriginal) {
			el.dataset.enOriginal = (el.textContent || '').trim();
		}
		const orig = el.dataset.enOriginal;
		if (!orig) continue;
		el.textContent = lang === 'es' ? translateKnownCopy(orig, 'es') : orig;
	}
}

function applyLocalizedMeta(lang: SiteLang): void {
	const locale = lang === 'es' ? 'es-ES' : 'en-US';

	for (const timeEl of document.querySelectorAll<HTMLTimeElement>('time[datetime]')) {
		const iso = timeEl.getAttribute('datetime');
		if (!iso) continue;
		const dt = new Date(iso);
		if (Number.isNaN(dt.getTime())) continue;
		timeEl.textContent = dt.toLocaleDateString(locale, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC',
		});
	}

	for (const el of document.querySelectorAll<HTMLElement>('[data-read-minutes]')) {
		const mins = Number(el.dataset.readMinutes || '0');
		if (!Number.isFinite(mins) || mins <= 0) continue;
		el.textContent = lang === 'es' ? `${mins} min de lectura` : `${mins} min read`;
	}

	for (const countEl of document.querySelectorAll<HTMLElement>('[data-count-suffix="posts"]')) {
		const rawCount = countEl.dataset.liveCount ?? countEl.dataset.staticCount ?? '0';
		const n = Number(rawCount);
		if (!Number.isFinite(n) || n <= 0) continue;
		countEl.textContent =
			lang === 'es'
				? `${n} ${n === 1 ? 'artículo' : 'artículos'}`
				: `${n} ${n === 1 ? 'post' : 'posts'}`;
	}
}

export function applyBilingualArticleState(lang: SiteLang): void {
	// Swap bilingual post cards (Home, Archive, Sections)
	for (const card of document.querySelectorAll<HTMLElement>('[data-bilingual-card]')) {
		const titleEl = card.querySelector<HTMLElement>('[data-bilingual-title]');
		const descEl = card.querySelector<HTMLElement>('[data-bilingual-desc]');
		const moreEl = card.querySelector<HTMLAnchorElement>('[data-i18n="home.readPost"]');
		let shownTitle = '';
		if (titleEl) {
			const enVal = titleEl.dataset.titleEn || titleEl.textContent || '';
			const esVal = titleEl.dataset.titleEs || '';
			shownTitle = lang === 'es' && esVal ? esVal : enVal;
			titleEl.textContent = shownTitle;
		}
		if (descEl) {
			const enVal = descEl.dataset.descEn || descEl.textContent || '';
			const esVal = descEl.dataset.descEs || '';
			descEl.textContent = lang === 'es' && esVal ? esVal : enVal;
		}
		if (moreEl && shownTitle) {
			moreEl.setAttribute(
				'aria-label',
				lang === 'es' ? `Leer artículo: ${shownTitle}` : `Read post: ${shownTitle}`,
			);
		}
	}

	// Swap inline bilingual article content on /blog/[slug]/ and /post/
	const article = document.querySelector<HTMLElement>('[data-bilingual-article="true"]');
	if (article) {
		const useEs = lang === 'es' && article.dataset.hasEs === 'true';
		const titleEl = article.querySelector<HTMLElement>('[data-article-title]');
		const descEl = article.querySelector<HTMLElement>('[data-article-desc]');
		const proseEn = article.querySelector<HTMLElement>('[data-prose-lang="en"]');
		const proseEs = article.querySelector<HTMLElement>('[data-prose-lang="es"]');

		if (titleEl) {
			const enVal = titleEl.dataset.titleEn || '';
			const esVal = titleEl.dataset.titleEs || '';
			if (enVal || esVal) titleEl.textContent = useEs && esVal ? esVal : enVal;
		}
		if (descEl) {
			const enVal = descEl.dataset.descEn || '';
			const esVal = descEl.dataset.descEs || '';
			const nextDesc = useEs && esVal ? esVal : enVal;
			descEl.textContent = nextDesc;
			descEl.hidden = !nextDesc;
		}
		if (proseEn && proseEs) {
			proseEn.hidden = useEs;
			proseEs.hidden = !useEs;
		}
		for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-article-lang-btn]')) {
			const isCurrent = btn.dataset.articleLangBtn === (useEs ? 'es' : 'en');
			btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
		}
	}

	const fallbackVisible = updateArticleFallbackBanner(lang);
	setupOtherLanguageBanner(fallbackVisible);
	applyLocalizedMeta(lang);
}

export function applyLanguageToDom(lang: SiteLang): void {
	if (typeof document === 'undefined') return;
	document.documentElement.lang = lang;

	for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
		const key = el.dataset.i18n;
		if (key && DICT[lang][key]) {
			el.textContent = DICT[lang][key];
		}
	}

	for (const el of document.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]')) {
		const key = el.dataset.i18nPlaceholder;
		if (key && DICT[lang][key]) {
			el.placeholder = DICT[lang][key];
		}
	}

	for (const block of document.querySelectorAll<HTMLElement>('[data-lang-block]')) {
		block.hidden = block.dataset.langBlock !== lang;
	}

	for (const badge of document.querySelectorAll<HTMLElement>('[data-bilingual-badge]')) {
		const mode = badge.dataset.bilingualBadge;
		if (mode === 'both') {
			badge.textContent = lang === 'es' ? 'Disponible en EN · ES' : 'Available in EN · ES';
		} else if (mode === 'es') {
			badge.textContent = 'ES';
		} else if (mode === 'en') {
			badge.textContent = 'EN';
		}
	}

	applyLocalizedAutoCopy(lang);

	for (const el of document.querySelectorAll<HTMLElement>('[data-site-archive-label]')) {
		const enVal = el.dataset.labelEn || 'Posts';
		const esVal = el.dataset.labelEs || enVal;
		el.textContent = lang === 'es' ? esVal : enVal;
	}

	const toggle = document.getElementById('lang-toggle');
	if (toggle) {
		toggle.dataset.lang = lang;
		toggle.setAttribute(
			'aria-label',
			lang === 'en' ? 'EN / ES — Switch language to Spanish' : 'EN / ES — Cambiar idioma a inglés',
		);
		const enChip = toggle.querySelector<HTMLElement>('[data-lang-chip="en"]');
		const esChip = toggle.querySelector<HTMLElement>('[data-lang-chip="es"]');
		enChip?.classList.toggle('is-active', lang === 'en');
		esChip?.classList.toggle('is-active', lang === 'es');
	}

	applyBilingualArticleState(lang);
	protectCodeBlocksFromTranslation();
	document.dispatchEvent(new CustomEvent('site-lang-changed', { detail: { lang } }));
}

export function initI18n(): void {
	if (typeof window === 'undefined') return;
	let current = getSavedLang();
	applyLanguageToDom(current);

	const switchTo = (next: SiteLang) => {
		current = next;
		setSavedLang(current);
		applyLanguageToDom(current);
	};

	const toggle = document.getElementById('lang-toggle');
	if (toggle && toggle.dataset.bound !== '1') {
		toggle.dataset.bound = '1';
		toggle.addEventListener('click', () => {
			switchTo(current === 'en' ? 'es' : 'en');
		});
	}

	for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-article-lang-btn]')) {
		if (btn.dataset.bound === '1') continue;
		btn.dataset.bound = '1';
		btn.addEventListener('click', () => {
			switchTo(btn.dataset.articleLangBtn === 'es' ? 'es' : 'en');
		});
	}

	document.addEventListener('blog-posts-hydrated', () => {
		applyBilingualArticleState(current);
		protectCodeBlocksFromTranslation();
	});

	document.addEventListener('site-settings-hydrated', () => {
		applyLanguageToDom(current);
	});
}
