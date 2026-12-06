(() => {
	const ADS_SRC =
		'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6445574695035482';
	let loaded = false;

	function loadAds() {
		if (loaded) return;
		loaded = true;
		for (const evt of events) {
			window.removeEventListener(evt, loadAds);
		}
		const s = document.createElement('script');
		s.async = true;
		s.src = ADS_SRC;
		s.crossOrigin = 'anonymous';
		document.head.appendChild(s);
	}

	const events = ['scroll', 'pointerdown', 'keydown', 'touchstart', 'mousemove'];
	for (const evt of events) {
		window.addEventListener(evt, loadAds, { once: true, passive: true });
	}

	window.addEventListener(
		'load',
		() => {
			window.setTimeout(loadAds, 6000);
		},
		{ once: true },
	);
})();
