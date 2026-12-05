import { normalizeLang, t } from './i18n';

function slugifyHeading(text: string, used: Set<string>): string {
	const base =
		text
			.toLowerCase()
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '') || 'section';
	let id = base;
	let i = 2;
	while (used.has(id)) {
		id = `${base}-${i++}`;
	}
	used.add(id);
	return id;
}

export function initArticleToc(): void {
	if (typeof document === 'undefined') return;
	const tocNav = document.getElementById('article-toc-nav');
	const tocList = document.getElementById('article-toc-list');
	const copyBtn = document.getElementById('article-copy-link');

	let observer: IntersectionObserver | null = null;

	const rebuildToc = () => {
		if (!tocNav || !tocList) return;
		if (observer) {
			observer.disconnect();
			observer = null;
		}

		// Pick the currently visible prose container (EN or ES)
		const proseContainers = Array.from(document.querySelectorAll<HTMLElement>('.prose[data-prose-lang]'));
		const activeProse =
			proseContainers.find((el) => !el.hidden) ||
			document.querySelector<HTMLElement>('.prose');

		tocList.innerHTML = '';
		if (!activeProse) {
			tocNav.hidden = true;
			return;
		}

		const headings = Array.from(activeProse.querySelectorAll<HTMLElement>('h2, h3')).filter(
			(h) => (h.textContent || '').trim().length > 0,
		);

		if (headings.length < 2) {
			tocNav.hidden = true;
			return;
		}

		const usedIds = new Set<string>();
		const linkById = new Map<string, HTMLAnchorElement>();
		const frag = document.createDocumentFragment();

		for (const h of headings) {
			const text = (h.textContent || '').trim();
			const id = h.id && !usedIds.has(h.id) ? (usedIds.add(h.id), h.id) : slugifyHeading(text, usedIds);
			h.id = id;

			const li = document.createElement('li');
			li.className = h.tagName === 'H3' ? 'toc-item toc-item--sub' : 'toc-item';

			const a = document.createElement('a');
			a.className = 'toc-link';
			a.href = `#${id}`;
			a.textContent = text;
			li.appendChild(a);
			frag.appendChild(li);
			linkById.set(id, a);
		}

		tocList.appendChild(frag);
		tocNav.hidden = false;

		const setActive = (activeId: string) => {
			for (const [id, a] of linkById.entries()) {
				a.classList.toggle('is-active', id === activeId);
			}
		};

		if (headings[0]?.id) setActive(headings[0].id);

		if (typeof IntersectionObserver !== 'undefined') {
			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting && entry.target.id) {
							setActive(entry.target.id);
							break;
						}
					}
				},
				{ rootMargin: '-84px 0px -68% 0px', threshold: 0.1 },
			);
			for (const h of headings) observer.observe(h);
		}
	};

	if (copyBtn && copyBtn.dataset.bound !== '1') {
		copyBtn.dataset.bound = '1';
		copyBtn.addEventListener('click', async () => {
			const lang = normalizeLang(document.documentElement.lang);
			try {
				await navigator.clipboard.writeText(window.location.href);
				copyBtn.textContent = t('toc.copied', lang);
				window.setTimeout(() => {
					copyBtn.textContent = t('toc.copyLink', normalizeLang(document.documentElement.lang));
				}, 1800);
			} catch {}
		});
	}

	rebuildToc();
	document.addEventListener('site-lang-changed', rebuildToc);
	document.addEventListener('article-content-updated', rebuildToc);
}
