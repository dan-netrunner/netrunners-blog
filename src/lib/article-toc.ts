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
			const id =
				h.id && !usedIds.has(h.id) ? (usedIds.add(h.id), h.id) : slugifyHeading(text, usedIds);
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
