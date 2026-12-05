export type SiteLang = 'en' | 'es';

const STORAGE_KEY = 'netdan_lang';

const DICT: Record<SiteLang, Record<string, string>> = {
	en: {
		'nav.home': 'Home',
		'nav.archive': 'Archive',
		'nav.projects': 'Projects',
		'nav.about': 'About',
		'nav.contact': 'Contact',
		'nav.privacy': 'Privacy',
		'nav.terms': 'Terms',
		'action.search': 'Search',
		'home.featured': 'Featured',
		'home.sections': 'Sections',
		'home.viewArchive': 'View archive →',
		'home.latest': 'Latest',
		'home.allPosts': 'All posts →',
		'home.projectsLab': 'Projects & Lab',
		'home.allProjects': 'All projects →',
		'home.readPost': 'Read post →',
		'archive.title': 'Archive',
		'archive.all': 'All',
		'archive.filterPlaceholder': 'Filter by keyword or tag...',
		'archive.allTags': 'All tags',
		'archive.allLangs': 'All languages',
		'archive.filteringTag': 'Filtering by tag',
		'archive.clearFilter': 'Clear filter ×',
		'archive.noMatchTitle': 'No matching posts',
		'archive.noMatchDesc': 'Try another keyword, language, or clear the active tag filter.',
		'empty.noPostsTitle': 'No posts published here yet',
		'empty.noPostsDesc': 'New technical guides publish regularly. Explore the full archive, Projects, or RSS.',
		'projects.kicker': 'SYSTEMS // STACK & REPOSITORIES',
		'projects.title': 'Projects & Lab',
		'projects.stackHeading': 'Core Stack & Homelab',
		'article.backArchive': '← Back to archive',
		'article.backHome': '← Back to home',
		'article.top': 'Top ↑',
		'article.readInEs': 'Leer este artículo en Español →',
		'article.readInEn': 'Read this article in English →',
		'article.inlineSwitch': 'Available in English & Español:',
		'newsletter.kicker': 'NEWSLETTER // DISPATCH',
		'newsletter.placeholder': 'you@domain.com',
		'newsletter.subscribe': 'Subscribe',
		'support.kicker': 'Independent technical writing',
		'support.cta': 'Support on Ko-fi',
		'author.writtenBy': 'Written by',
		'author.aboutLink': 'About →',
		'cmdk.placeholder': 'Search posts, tags, projects...',
	},
	es: {
		'nav.home': 'Inicio',
		'nav.archive': 'Archivo',
		'nav.projects': 'Proyectos',
		'nav.about': 'Acerca',
		'nav.contact': 'Contacto',
		'nav.privacy': 'Privacidad',
		'nav.terms': 'Términos',
		'action.search': 'Buscar',
		'home.featured': 'Destacado',
		'home.sections': 'Secciones',
		'home.viewArchive': 'Ver archivo →',
		'home.latest': 'Recientes',
		'home.allPosts': 'Todos los posts →',
		'home.projectsLab': 'Proyectos y Lab',
		'home.allProjects': 'Ver proyectos →',
		'home.readPost': 'Leer artículo →',
		'archive.title': 'Archivo',
		'archive.all': 'Todos',
		'archive.filterPlaceholder': 'Filtrar por palabra o etiqueta...',
		'archive.allTags': 'Todas las etiquetas',
		'archive.allLangs': 'Todos los idiomas',
		'archive.filteringTag': 'Filtrando por etiqueta',
		'archive.clearFilter': 'Limpiar filtro ×',
		'archive.noMatchTitle': 'Sin artículos coincidentes',
		'archive.noMatchDesc': 'Prueba con otra palabra clave, idioma o limpia el filtro de etiqueta.',
		'empty.noPostsTitle': 'Aún no hay artículos publicados aquí',
		'empty.noPostsDesc': 'Nuevas guías técnicas se publican regularmente. Explora el archivo, Proyectos o RSS.',
		'projects.kicker': 'SISTEMAS // STACK Y REPOSITORIOS',
		'projects.title': 'Proyectos y Lab',
		'projects.stackHeading': 'Stack Principal y Homelab',
		'article.backArchive': '← Volver al archivo',
		'article.backHome': '← Volver al inicio',
		'article.top': 'Subir ↑',
		'article.readInEs': 'Leer este artículo en Español →',
		'article.readInEn': 'Read this article in English →',
		'article.inlineSwitch': 'Disponible en English y Español:',
		'newsletter.kicker': 'NEWSLETTER // DESPACHO',
		'newsletter.placeholder': 'tu@correo.com',
		'newsletter.subscribe': 'Suscribirme',
		'support.kicker': 'Escritura técnica independiente',
		'support.cta': 'Apoyar en Ko-fi',
		'author.writtenBy': 'Escrito por',
		'author.aboutLink': 'Acerca →',
		'cmdk.placeholder': 'Buscar artículos, etiquetas, proyectos...',
	},
};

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

function protectCodeBlocksFromTranslation(): void {
	for (const el of document.querySelectorAll('.prose pre, .prose code')) {
		el.classList.add('notranslate');
		el.setAttribute('translate', 'no');
	}
}

function setupOtherLanguageBanner(): void {
	const banner = document.getElementById('other-lang-banner');
	const link = document.getElementById('other-lang-translate-link') as HTMLAnchorElement | null;
	const labelEl = document.getElementById('other-lang-name');
	if (!banner || !link) return;

	const other = detectOtherBrowserLanguage();
	if (!other) {
		banner.hidden = true;
		return;
	}
	const canonical =
		document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || window.location.href;
	if (!/^https?:\/\//i.test(canonical)) return;

	link.href = `https://translate.google.com/translate?sl=en&tl=${encodeURIComponent(other.code)}&u=${encodeURIComponent(canonical)}`;
	if (labelEl) labelEl.textContent = other.label;
	banner.hidden = false;
}

export function applyBilingualArticleState(lang: SiteLang): void {
	// Swap bilingual post cards (Home, Archive, Sections)
	for (const card of document.querySelectorAll<HTMLElement>('[data-bilingual-card]')) {
		const titleEl = card.querySelector<HTMLElement>('[data-bilingual-title]');
		const descEl = card.querySelector<HTMLElement>('[data-bilingual-desc]');
		if (titleEl) {
			const enVal = titleEl.dataset.titleEn || titleEl.textContent || '';
			const esVal = titleEl.dataset.titleEs || '';
			titleEl.textContent = lang === 'es' && esVal ? esVal : enVal;
		}
		if (descEl) {
			const enVal = descEl.dataset.descEn || descEl.textContent || '';
			const esVal = descEl.dataset.descEs || '';
			descEl.textContent = lang === 'es' && esVal ? esVal : enVal;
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
		for (const btn of article.querySelectorAll<HTMLButtonElement>('[data-article-lang-btn]')) {
			const isCurrent = btn.dataset.articleLangBtn === (useEs ? 'es' : 'en');
			btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
		}
	}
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

	const toggle = document.getElementById('lang-toggle');
	if (toggle) {
		toggle.dataset.lang = lang;
		toggle.setAttribute(
			'aria-label',
			lang === 'en' ? 'Switch site interface to Spanish' : 'Cambiar interfaz del sitio a inglés',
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
	setupOtherLanguageBanner();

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
}
