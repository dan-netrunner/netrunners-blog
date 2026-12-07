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

function getHeadingLabel(h: HTMLElement): string {
	const clone = h.cloneNode(true) as HTMLElement;
	for (const anchor of clone.querySelectorAll('.heading-anchor')) {
		anchor.remove();
	}
	return (clone.textContent || '').trim();
}

function ensureHeadingAnchor(h: HTMLElement, id: string, label: string): void {
	let anchor = h.querySelector<HTMLAnchorElement>(':scope > a.heading-anchor');
	if (!anchor) {
		anchor = document.createElement('a');
		anchor.className = 'heading-anchor';
		anchor.textContent = '#';
		anchor.addEventListener('click', (ev) => {
			ev.preventDefault();
			const targetUrl = `${window.location.origin}${window.location.pathname}#${h.id}`;
			try {
				window.history.replaceState(null, '', `#${h.id}`);
			} catch {}
			h.scrollIntoView({ behavior: 'smooth', block: 'start' });
			if (navigator.clipboard?.writeText) {
				navigator.clipboard
					.writeText(targetUrl)
					.then(() => {
						anchor!.textContent = '✓';
						anchor!.classList.add('is-copied');
						window.setTimeout(() => {
							anchor!.textContent = '#';
							anchor!.classList.remove('is-copied');
						}, 1400);
					})
					.catch(() => {});
			}
		});
		h.appendChild(anchor);
	}
	anchor.href = `#${id}`;
	anchor.setAttribute('aria-label', `Link to section: ${label}`);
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
		const proseContainers = Array.from(
			document.querySelectorAll<HTMLElement>('.prose[data-prose-lang]'),
		);
		const activeProse =
			proseContainers.find((el) => !el.hidden) || document.querySelector<HTMLElement>('.prose');

		tocList.innerHTML = '';
		if (!activeProse) {
			tocNav.hidden = true;
			return;
		}

		const headings = Array.from(activeProse.querySelectorAll<HTMLElement>('h2, h3')).filter(
			(h) => getHeadingLabel(h).length > 0,
		);

		const usedIds = new Set<string>();
		const linkById = new Map<string, HTMLAnchorElement>();
		const frag = document.createDocumentFragment();

		for (const h of headings) {
			const text = getHeadingLabel(h);
			const id =
				h.id && !usedIds.has(h.id) ? (usedIds.add(h.id), h.id) : slugifyHeading(text, usedIds);
			h.id = id;
			ensureHeadingAnchor(h, id, text);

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

		if (headings.length < 2) {
			tocNav.hidden = true;
			return;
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

	const copyTargets = [
		...(copyBtn ? [copyBtn] : []),
		...Array.from(document.querySelectorAll<HTMLButtonElement>('[data-share-copy]')),
	];
	for (const btn of copyTargets) {
		if (btn.dataset.bound === '1') continue;
		btn.dataset.bound = '1';
		btn.addEventListener('click', async () => {
			const lang = normalizeLang(document.documentElement.lang);
			const targetUrl = btn.dataset.shareUrl || window.location.href;
			try {
				await navigator.clipboard.writeText(targetUrl);
				btn.textContent = t('toc.copied', lang);
				window.setTimeout(() => {
					btn.textContent = t('toc.copyLink', normalizeLang(document.documentElement.lang));
				}, 1800);
			} catch {}
		});
	}

	const progressBar = document.getElementById('reading-progress-bar');
	const progressPct = document.getElementById('toc-progress-pct');
	const articleEl = document.querySelector<HTMLElement>('article.article-wrap');

	let progressRaf = 0;
	const updateReadingProgress = () => {
		progressRaf = 0;
		if (!articleEl) return;
		const rect = articleEl.getBoundingClientRect();
		const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.65);
		const scrolled = Math.max(0, -rect.top);
		const ratio = Math.max(0, Math.min(1, scrolled / total));
		const pct = Math.round(ratio * 100);
		if (progressBar) {
			progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
		}
		if (progressPct) {
			progressPct.textContent = `${pct}%`;
		}
	};

	const onScroll = () => {
		if (!progressRaf) {
			progressRaf = window.requestAnimationFrame(updateReadingProgress);
		}
	};

	if (articleEl && articleEl.dataset.progressBound !== '1') {
		articleEl.dataset.progressBound = '1';
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
	}

	rebuildToc();
	updateReadingProgress();
	document.addEventListener('site-lang-changed', () => {
		rebuildToc();
		updateReadingProgress();
	});
	document.addEventListener('article-content-updated', () => {
		rebuildToc();
		updateReadingProgress();
	});
}
