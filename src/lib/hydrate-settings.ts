import { fetchSiteSettings, type ProjectItem, type SiteSettings } from './api';
import { isSafeExternalUrl } from './markdown';

function setText(selector: string, value?: string): void {
	if (!value) return;
	for (const el of document.querySelectorAll<HTMLElement>(selector)) {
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

function buildProjectCard(project: ProjectItem): HTMLElement {
	const card = document.createElement('article');
	card.className = 'project-card';

	const top = document.createElement('div');
	top.className = 'project-card__top';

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

	const status = document.createElement('span');
	const isLive =
		project.status === 'Production' || project.status === 'Active' || project.status === 'Open Source';
	status.className = isLive ? 'pill pill--mono pill--live' : 'pill pill--mono';
	status.textContent = project.status || 'Active';

	top.append(title, status);

	const desc = document.createElement('p');
	desc.className = 'project-card__desc';
	desc.textContent = project.description || '';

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
		const cta = document.createElement('span');
		cta.className = 'project-card__cta';
		cta.setAttribute('aria-hidden', 'true');
		cta.textContent = 'View ↗';
		foot.appendChild(cta);
	}

	card.append(top, desc, foot);
	return card;
}

export function applySiteSettingsToDom(settings: SiteSettings): void {
	setText('[data-site-title]', settings.siteTitle);
	setText('[data-site-tagline]', settings.siteTagline);
	setText('[data-site-description]', settings.siteDescription);
	setText('[data-site-author-name]', settings.authorName);
	setText('[data-site-author-handle]', settings.authorHandle);
	setText('[data-site-author-role]', settings.authorRole);
	setText('[data-site-author-bio]', settings.authorBio);
	setText('[data-site-newsletter-heading]', settings.newsletterHeading);
	setText('[data-site-newsletter-desc]', settings.newsletterDescription);

	setHref('[data-site-github]', settings.githubUrl);
	setHref('[data-site-linkedin]', settings.linkedinUrl);
	setHref('[data-site-kofi]', settings.kofiUrl);

	if (settings.avatarUrl && isSafeExternalUrl(settings.avatarUrl)) {
		for (const img of document.querySelectorAll<HTMLImageElement>('img[data-site-avatar]')) {
			if (img.dataset.localAvatar !== 'true') {
				img.src = settings.avatarUrl;
			}
		}
	}

	for (const box of document.querySelectorAll<HTMLElement>('[data-newsletter-box]')) {
		box.hidden = !settings.newsletterEnabled;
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
		for (const p of visible) {
			frag.appendChild(buildProjectCard(p));
		}
		grid.appendChild(frag);
	}

	document.dispatchEvent(new CustomEvent('site-settings-hydrated', { detail: settings }));
}

export async function hydrateSiteSettings(): Promise<void> {
	// Skip on /admin so admin view stays isolated and generic when unauthenticated
	if (typeof window === 'undefined' || window.location.pathname.startsWith('/admin')) return;
	try {
		const settings = await fetchSiteSettings();
		applySiteSettingsToDom(settings);
	} catch {
		// Keep build-time pre-rendered values if API is transiently unavailable
	}
}
