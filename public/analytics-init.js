(() => {
	const GA_ID = 'G-S3QB824CNH';
	const GTAG_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
	let loaded = false;

	window.dataLayer = window.dataLayer || [];
	function gtag() {
		// eslint-disable-next-line prefer-rest-params
		window.dataLayer.push(arguments);
	}
	window.gtag = window.gtag || gtag;

	window.gtag('js', new Date());
	window.gtag('config', GA_ID, {
		anonymize_ip: true,
		transport_type: 'beacon',
	});

	function loadGtag() {
		if (loaded) return;
		loaded = true;
		for (const evt of triggerEvents) {
			window.removeEventListener(evt, loadGtag);
		}
		document.removeEventListener('visibilitychange', onVisibilityChange);
		const s = document.createElement('script');
		s.async = true;
		s.src = GTAG_SRC;
		document.head.appendChild(s);
	}

	function onVisibilityChange() {
		if (document.visibilityState === 'hidden') loadGtag();
	}

	// Defer GTM download/evaluation until real user interaction or tab hide
	// so initial FCP/LCP/TBT remain completely unblocked.
	const triggerEvents = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
	for (const evt of triggerEvents) {
		window.addEventListener(evt, loadGtag, { once: true, passive: true });
	}
	document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });

	// Lightweight delegated editorial events (queued in dataLayer until gtag.js flushes)
	document.addEventListener(
		'click',
		(ev) => {
			const target = ev.target instanceof Element ? ev.target : null;
			if (!target) return;

			const copyBtn = target.closest('.code-block__copy');
			if (copyBtn) {
				const block = copyBtn.closest('.code-block, .diagram-figure');
				const label = block?.querySelector('.code-block__label')?.textContent?.trim() || 'code';
				window.gtag('event', 'code_copy', {
					code_label: label.slice(0, 80),
					page_path: window.location.pathname,
				});
				return;
			}

			const langBtn = target.closest('#lang-toggle, [data-article-lang-btn]');
			if (langBtn) {
				const explicit = langBtn.getAttribute('data-article-lang-btn');
				const nextLang = explicit || (document.documentElement.lang === 'es' ? 'en' : 'es');
				window.gtag('event', 'language_switch', {
					language: nextLang,
					page_path: window.location.pathname,
				});
				return;
			}

			const link = target.closest('a[href]');
			if (!link) return;
			const href = link.getAttribute('href') || '';
			if (href.includes('ko-fi.com')) {
				window.gtag('event', 'kofi_click', {
					link_url: href,
					page_path: window.location.pathname,
				});
			} else if (href.includes('github.com') || href.includes('linkedin.com')) {
				window.gtag('event', 'outbound_social_click', {
					network: href.includes('github.com') ? 'github' : 'linkedin',
					link_url: href,
					page_path: window.location.pathname,
				});
			}
		},
		{ passive: true },
	);

	window.addEventListener('netdan:newsletter-subscribed', (ev) => {
		const source = ev && ev.detail && ev.detail.source ? String(ev.detail.source) : 'blog';
		window.gtag('event', 'newsletter_subscribe', {
			source,
			page_path: window.location.pathname,
		});
	});
})();
