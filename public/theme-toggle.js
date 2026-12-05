(function () {
	var KEY = 'color-scheme';
	var meta = document.querySelector('meta[name="color-scheme"]');
	var toggle = document.getElementById('theme-toggle');
	var mq = window.matchMedia('(prefers-color-scheme: dark)');

	function getStored() {
		try {
			var v = localStorage.getItem(KEY);
			return v === 'light' || v === 'dark' ? v : null;
		} catch (e) {
			return null;
		}
	}

	function apply(value) {
		if (meta) meta.setAttribute('content', value || 'light dark');
	}

	if (toggle) {
		toggle.addEventListener('click', function () {
			var system = mq.matches ? 'dark' : 'light';
			var current = getStored() || system;
			var target = current === 'dark' ? 'light' : 'dark';
			var next = target === system ? null : target;
			try {
				if (next) localStorage.setItem(KEY, next);
				else localStorage.removeItem(KEY);
			} catch (e) {}
			apply(next);
		});
	}

	window.addEventListener('storage', function (e) {
		if (e.key === KEY) apply(getStored());
	});
})();
