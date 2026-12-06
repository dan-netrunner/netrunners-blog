import {
	fetchSiteSettings,
	type NowItem,
	type ProjectItem,
	type SectionItem,
	type SiteSettings,
} from './api';
import { isSafeExternalUrl } from './markdown';

export const V2_LOCAL_SETTINGS_KEY = 'netdan_v2_settings_override';

export function readLocalSettingsOverride(): Partial<SiteSettings> | null {
	if (typeof window === 'undefined' || !import.meta.env.DEV) return null;
	try {
		const raw = localStorage.getItem(V2_LOCAL_SETTINGS_KEY);
		if (!raw) return null;
		return JSON.parse(raw) as Partial<SiteSettings>;
	} catch {
		return null;
	}
}

export function writeLocalSettingsOverride(patch: Partial<SiteSettings>): void {
	if (typeof window === 'undefined' || !import.meta.env.DEV) return;
	try {
		localStorage.setItem(V2_LOCAL_SETTINGS_KEY, JSON.stringify(patch));
	} catch {}
}

export function clearLocalSettingsOverride(): void {
	if (typeof window === 'undefined') return;
	try {
		localStorage.removeItem(V2_LOCAL_SETTINGS_KEY);
	} catch {}
}

function setText(selector: string, value?: string): void {
	if (!value) return;
	for (const el of document.querySelectorAll<HTMLElement>(selector)) {
		el.dataset.enOriginal = value.trim();
		el.textContent = value;
	}
}

function setHref(selector: string, url?: string): void {
	const safe = url && isSafeExternalUrl(url) ? url.trim() : '';
	for (const el of document.querySelectorAll<HTMLAnchorElement>(selector)) {
		if (safe) {
			el.href = safe;
			el.hidden = false;
		} else {
			el.hidden = true;
		}
	}
}

function buildProjectCard(project: ProjectItem, index: number): HTMLElement {
	const card = document.createElement('article');
	card.className = 'project-card';

	const eyebrow = document.createElement('div');
	eyebrow.className = 'project-card__eyebrow';

	const indexSpan = document.createElement('span');
	indexSpan.className = 'project-card__index';
	indexSpan.textContent = String(index + 1).padStart(3, '0');

	const status = document.createElement('span');
	const isLive =
		project.status === 'Production' ||
		project.status === 'Active' ||
		project.status === 'Open Source';
	const statusVal = project.status || 'Active';
	status.className = isLive ? 'pill pill--mono pill--live' : 'pill pill--mono';
	status.setAttribute('data-project-status', '');
	status.dataset.enOriginal = statusVal.trim();
	status.textContent = statusVal;

	eyebrow.append(indexSpan, status);

	const title = document.createElement('h3');
	title.className = 'project-card__title';
	const hasUrl = Boolean(project.url && isSafeExternalUrl(project.url));
	if (hasUrl) {
		const link = document.createElement('a');
		link.className = 'card-link';
		link.href = project.url;
		link.target = '_blank';
		link.rel = 'noopener noreferrer';
		link.textContent = project.name;
		title.appendChild(link);
	} else {
		title.textContent = project.name;
	}

	const desc = document.createElement('p');
	const descVal = project.description || '';
	desc.className = 'project-card__desc';
	desc.setAttribute('data-project-desc', '');
	desc.dataset.enOriginal = descVal.trim();
	desc.textContent = descVal;

	const foot = document.createElement('div');
	foot.className = 'project-card__foot';

	const techRow = document.createElement('div');
	techRow.className = 'project-card__tech';
	for (const t of (project.tech || []).slice(0, 8)) {
		const chip = document.createElement('span');
		chip.className = 'tech-chip';
		chip.textContent = t;
		techRow.appendChild(chip);
	}
	foot.appendChild(techRow);

	if (hasUrl) {
		const arrow = document.createElement('span');
		arrow.className = 'project-card__arrow';
		arrow.setAttribute('aria-hidden', 'true');
		arrow.textContent = '↗';
		foot.appendChild(arrow);
	}

	card.append(eyebrow, title, desc, foot);
	return card;
}

function parseStaticSectionSlugs(el: HTMLElement): Set<string> {
	try {
		const arr = JSON.parse(el.dataset.staticSectionSlugs || '[]');
		if (Array.isArray(arr)) return new Set(arr.map((s) => String(s).toLowerCase()));
	} catch {}
	return new Set();
}

function sectionHref(slug: string, staticSlugs: Set<string>): string {
	const clean = encodeURIComponent(slug.trim().toLowerCase());
	return staticSlugs.has(slug.trim().toLowerCase())
		? `/sections/${clean}/`
		: `/blog?section=${clean}`;
}

function hydrateDynamicSections(settings: SiteSettings): void {
	const archiveEn = (settings.archiveLabel || 'Posts').trim() || 'Posts';
	const archiveEs = (settings.archiveLabelEs || archiveEn).trim() || archiveEn;
	const activeLang = document.documentElement.lang === 'es' ? 'es' : 'en';

	for (const el of document.querySelectorAll<HTMLElement>('[data-site-archive-label]')) {
		el.dataset.labelEn = archiveEn;
		el.dataset.labelEs = archiveEs;
		el.textContent = activeLang === 'es' ? archiveEs : archiveEn;
	}

	if (!Array.isArray(settings.sections)) return;
	const sections: SectionItem[] = settings.sections.filter((s) => s && s.slug && s.name);

	// 1. Header Sections dropdown menu
	for (const menu of document.querySelectorAll<HTMLElement>('[data-site-nav-sections]')) {
		const staticSlugs = parseStaticSectionSlugs(menu);
		const pathname = window.location.pathname;
		menu.innerHTML = '';
		const frag = document.createDocumentFragment();
		for (let i = 0; i < sections.length; i++) {
			const s = sections[i];
			const a = document.createElement('a');
			a.className = 'nav-dropdown__item';
			a.setAttribute('role', 'menuitem');
			a.href = sectionHref(s.slug, staticSlugs);
			if (pathname.startsWith(`/sections/${s.slug}`)) {
				a.setAttribute('aria-current', 'page');
			}
			const lbl = document.createElement('span');
			lbl.className = 'nav-dropdown__item-label';
			lbl.textContent = s.name;
			const code = document.createElement('span');
			code.className = 'nav-dropdown__item-code';
			code.textContent = s.code || `SEC // ${String(i + 1).padStart(2, '0')}`;
			a.append(lbl, code);
			frag.appendChild(a);
		}
		if (sections.length > 0) {
			const div = document.createElement('div');
			div.className = 'nav-dropdown__divider';
			div.setAttribute('role', 'separator');
			frag.appendChild(div);
		}
		const allLink = document.createElement('a');
		allLink.className = 'nav-dropdown__item';
		allLink.setAttribute('role', 'menuitem');
		allLink.href = '/blog';
		if (pathname === '/blog' || pathname === '/blog/') {
			allLink.setAttribute('aria-current', 'page');
		}
		const allLbl = document.createElement('span');
		allLbl.className = 'nav-dropdown__item-label';
		allLbl.setAttribute('data-site-archive-label', '');
		allLbl.dataset.labelEn = archiveEn;
		allLbl.dataset.labelEs = archiveEs;
		allLbl.textContent = activeLang === 'es' ? archiveEs : archiveEn;
		const allCode = document.createElement('span');
		allCode.className = 'nav-dropdown__item-code';
		allCode.textContent = 'ALL';
		allLink.append(allLbl, allCode);
		frag.appendChild(allLink);
		menu.appendChild(frag);
	}

	// 2. Footer Sections column
	for (const list of document.querySelectorAll<HTMLElement>('[data-site-footer-sections]')) {
		const staticSlugs = parseStaticSectionSlugs(list);
		list.innerHTML = '';
		const frag = document.createDocumentFragment();
		for (const s of sections) {
			const li = document.createElement('li');
			const a = document.createElement('a');
			a.href = sectionHref(s.slug, staticSlugs);
			a.textContent = s.name;
			li.appendChild(a);
			frag.appendChild(li);
		}
		const rssLi = document.createElement('li');
		const rssA = document.createElement('a');
		rssA.href = '/rss.xml';
		rssA.textContent = 'RSS Feed';
		rssLi.appendChild(rssA);
		frag.appendChild(rssLi);
		list.appendChild(frag);
	}

	// 3. Home INDEX // SECTIONS cards grid
	for (const grid of document.querySelectorAll<HTMLElement>('[data-site-home-sections]')) {
		const staticSlugs = parseStaticSectionSlugs(grid);
		const secBlock = grid.closest<HTMLElement>('.home-sections');
		if (sections.length === 0) {
			if (secBlock) secBlock.hidden = true;
			continue;
		}
		if (secBlock) secBlock.hidden = false;
		// Preserve any already-hydrated section post counts
		const existingCounts = new Map<string, number>();
		for (const pill of grid.querySelectorAll<HTMLElement>('[data-count-section]')) {
			const key = pill.dataset.countSection || '';
			const val = Number(pill.dataset.liveCount ?? pill.dataset.staticCount ?? '0');
			if (key && Number.isFinite(val)) existingCounts.set(key, val);
		}
		grid.innerHTML = '';
		const frag = document.createDocumentFragment();
		for (let i = 0; i < sections.length; i++) {
			const s = sections[i];
			const code = s.code || `SEC // ${String(i + 1).padStart(2, '0')}`;
			const count = existingCounts.get(s.name) ?? 0;
			const card = document.createElement('article');
			card.className = 'section-card';

			const top = document.createElement('div');
			top.className = 'section-card__top';
			const pill = document.createElement('span');
			pill.className = 'pill pill--mono pill--accent';
			pill.dataset.countSection = s.name;
			pill.dataset.staticCount = String(count);
			pill.dataset.countSuffix = 'posts';
			pill.dataset.emptyLabel = code;
			pill.textContent =
				count > 0
					? activeLang === 'es'
						? `${count} ${count === 1 ? 'artículo' : 'artículos'}`
						: `${count} ${count === 1 ? 'post' : 'posts'}`
					: code;
			const arrow = document.createElement('span');
			arrow.className = 'section-card__arrow';
			arrow.setAttribute('aria-hidden', 'true');
			arrow.textContent = '→';
			top.append(pill, arrow);

			const h3 = document.createElement('h3');
			h3.className = 'section-card__title';
			const a = document.createElement('a');
			a.className = 'card-link';
			a.href = sectionHref(s.slug, staticSlugs);
			a.textContent = s.name;
			h3.appendChild(a);

			const p = document.createElement('p');
			p.className = 'section-card__desc';
			p.textContent = s.description || '';

			card.append(top, h3, p);
			frag.appendChild(card);
		}
		grid.appendChild(frag);
	}

	// 4. Archive & Section pages filter tabs
	for (const tabs of document.querySelectorAll<HTMLElement>('[data-site-filter-tabs]')) {
		const staticSlugs = parseStaticSectionSlugs(tabs);
		const currentSlug = (tabs.dataset.currentSectionSlug || '').toLowerCase();
		const urlSection = (
			new URLSearchParams(window.location.search).get('section') || ''
		).toLowerCase();
		const activeSlug = currentSlug || urlSection;
		const allCountEl = tabs.querySelector<HTMLElement>('[data-count-all]');
		const allCount = allCountEl ? allCountEl.textContent || '0' : '0';
		const existingCounts = new Map<string, number>();
		for (const c of tabs.querySelectorAll<HTMLElement>('[data-count-section]')) {
			const key = c.dataset.countSection || '';
			const val = Number(c.dataset.liveCount ?? c.dataset.staticCount ?? '0');
			if (key && Number.isFinite(val)) existingCounts.set(key, val);
		}

		tabs.innerHTML = '';
		const frag = document.createDocumentFragment();
		const allTab = document.createElement('a');
		allTab.className = 'filter-tab';
		allTab.href = '/blog';
		if (!activeSlug) allTab.setAttribute('aria-current', 'page');
		const allSpan = document.createElement('span');
		allSpan.setAttribute('data-i18n', 'archive.all');
		allSpan.textContent = activeLang === 'es' ? 'Todos' : 'All';
		const allCountSpan = document.createElement('span');
		allCountSpan.setAttribute('data-count-all', '');
		allCountSpan.textContent = allCount;
		allTab.append(allSpan, document.createTextNode(' '), allCountSpan);
		frag.appendChild(allTab);

		for (const s of sections) {
			const count = existingCounts.get(s.name) ?? 0;
			const tab = document.createElement('a');
			tab.className = 'filter-tab';
			tab.href = sectionHref(s.slug, staticSlugs);
			tab.dataset.sectionSlug = s.slug;
			tab.dataset.sectionName = s.name;
			if (
				activeSlug &&
				(activeSlug === s.slug.toLowerCase() || activeSlug === s.name.toLowerCase())
			) {
				tab.setAttribute('aria-current', 'page');
			}
			const nameSpan = document.createElement('span');
			nameSpan.textContent = s.name;
			const countSpan = document.createElement('span');
			countSpan.dataset.countSection = s.name;
			countSpan.dataset.staticCount = String(count);
			countSpan.hidden = count === 0;
			countSpan.textContent = String(count);
			tab.append(nameSpan, document.createTextNode(' '), countSpan);
			frag.appendChild(tab);
		}
		tabs.appendChild(frag);
	}
}

export function applySiteSettingsToDom(settings: SiteSettings): void {
	setText('[data-site-title]', settings.siteTitle);
	setText('[data-site-tagline]', settings.siteTagline);
	setText('[data-site-description]', settings.siteDescription);
	setText('[data-site-footer-rights]', settings.footerRights);
	setText('[data-site-footer-domain]', settings.footerDomain);
	setText('[data-site-author-name]', settings.authorName);
	setText('[data-site-author-handle]', settings.authorHandle);
	setText('[data-site-author-role]', settings.authorRole);
	setText('[data-site-author-bio]', settings.authorBio);
	setText('[data-site-newsletter-kicker]', settings.newsletterKicker);
	setText('[data-site-newsletter-heading]', settings.newsletterHeading);
	setText('[data-site-newsletter-desc]', settings.newsletterDescription);
	setText('[data-site-support-kicker]', settings.supportKicker);
	setText('[data-site-support-heading]', settings.supportHeading);
	setText('[data-site-support-desc]', settings.supportDescription);
	setText('[data-site-support-cta]', settings.supportCtaLabel);
	setText('[data-site-now-kicker]', settings.nowKicker);
	setText('[data-site-now-heading]', settings.nowHeading);

	setHref('[data-site-github]', settings.githubUrl);
	setHref('[data-site-linkedin]', settings.linkedinUrl);
	setHref('[data-site-kofi]', settings.kofiUrl);

	if (settings.avatarUrl && isSafeExternalUrl(settings.avatarUrl)) {
		for (const img of document.querySelectorAll<HTMLImageElement>('img[data-site-avatar]')) {
			// Preserve build-time optimized WebP unless admin uploaded a new avatar URL
			if (img.dataset.buildSrc !== settings.avatarUrl) {
				img.src = settings.avatarUrl;
				img.dataset.buildSrc = settings.avatarUrl;
			}
		}
	}

	if (settings.faviconUrl && isSafeExternalUrl(settings.faviconUrl)) {
		for (const link of document.querySelectorAll<HTMLLinkElement>('link[data-site-favicon-link]')) {
			link.href = settings.faviconUrl;
		}
		for (const img of document.querySelectorAll<HTMLImageElement>('img[data-site-favicon]')) {
			img.src = settings.faviconUrl;
		}
	}

	for (const box of document.querySelectorAll<HTMLElement>('[data-newsletter-box]')) {
		box.hidden = !settings.newsletterEnabled;
	}

	for (const box of document.querySelectorAll<HTMLElement>('[data-support-box]')) {
		box.hidden = settings.supportEnabled === false;
	}

	// Update dynamic SYS // NOW telemetry list if present
	if (Array.isArray(settings.nowItems) && settings.nowItems.length > 0) {
		for (const list of document.querySelectorAll<HTMLElement>('[data-site-now-list]')) {
			list.innerHTML = '';
			const frag = document.createDocumentFragment();
			for (const item of settings.nowItems.slice(0, 6) as NowItem[]) {
				const li = document.createElement('li');
				li.className = 'rail-now-item';
				const top = document.createElement('div');
				top.className = 'rail-now-item__top';
				const lbl = document.createElement('span');
				lbl.className = 'rail-now-item__label';
				lbl.textContent = item.label;
				top.appendChild(lbl);
				if (item.status) {
					const st = document.createElement('span');
					st.className = 'rail-now-item__status';
					st.textContent = item.status;
					top.appendChild(st);
				}
				const val = document.createElement('span');
				val.className = 'rail-now-item__value';
				val.textContent = item.value;
				li.append(top, val);
				frag.appendChild(li);
			}
			list.appendChild(frag);
		}
	}

	// Update dynamic Projects grids if present on the page
	const projects = Array.isArray(settings.projects) ? settings.projects : [];
	for (const grid of document.querySelectorAll<HTMLElement>('[data-projects-grid]')) {
		const maxItems = Number(grid.dataset.maxItems || '0');
		const visible = maxItems > 0 ? projects.slice(0, maxItems) : projects;
		const sectionWrap = grid.closest<HTMLElement>('[data-projects-section]');
		if (visible.length === 0) {
			if (sectionWrap) sectionWrap.hidden = true;
			continue;
		}
		if (sectionWrap) sectionWrap.hidden = false;
		grid.innerHTML = '';
		const frag = document.createDocumentFragment();
		for (let i = 0; i < visible.length; i++) {
			frag.appendChild(buildProjectCard(visible[i], i));
		}
		grid.appendChild(frag);
	}

	hydrateDynamicSections(settings);

	document.dispatchEvent(new CustomEvent('site-settings-hydrated', { detail: settings }));
}

export async function hydrateSiteSettings(): Promise<void> {
	// Skip on /admin so admin view stays isolated and generic when unauthenticated
	if (typeof window === 'undefined' || window.location.pathname.startsWith('/admin')) return;
	try {
		const remote = await fetchSiteSettings();
		const localPatch = readLocalSettingsOverride();
		const merged: SiteSettings = localPatch ? { ...remote, ...localPatch } : remote;
		applySiteSettingsToDom(merged);
	} catch {
		const localPatch = readLocalSettingsOverride();
		if (localPatch) {
			applySiteSettingsToDom(localPatch as SiteSettings);
		}
	}
}
