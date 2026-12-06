import { fetchSiteSettings, type NowItem, type ProjectItem, type SiteSettings } from './api';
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
		project.status === 'Production' || project.status === 'Active' || project.status === 'Open Source';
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
