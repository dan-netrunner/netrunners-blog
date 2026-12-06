(function () {
	var input = document.getElementById('archive-search-input');
	var noMatch = document.getElementById('archive-no-match');
	var tagBar = document.getElementById('archive-tag-bar');
	var langBar = document.getElementById('archive-lang-bar');
	var activeTagWrap = document.getElementById('archive-active-tag');
	var activeTagLabel = document.getElementById('archive-active-tag-label');
	var clearTagBtn = document.getElementById('archive-clear-tag');

	var params = new URLSearchParams(window.location.search);
	var activeTag = (params.get('tag') || '').trim().toLowerCase();
	var activeSectionParam = (params.get('section') || '').trim().toLowerCase();
	var urlLang = (params.get('lang') || '').trim().toLowerCase();
	var activeLang = urlLang === 'en' || urlLang === 'es' ? urlLang : '';

	function resolveSectionName(slugOrName) {
		if (!slugOrName) return '';
		var tab = document.querySelector(
			'[data-site-filter-tabs] a[data-section-slug="' + slugOrName.replace(/"/g, '') + '"]',
		);
		if (tab && tab.getAttribute('data-section-name')) {
			return tab.getAttribute('data-section-name').trim().toLowerCase();
		}
		return slugOrName;
	}

	function syncUrlParams() {
		try {
			var url = new URL(window.location.href);
			if (activeTag) {
				url.searchParams.set('tag', activeTag);
			} else {
				url.searchParams.delete('tag');
			}
			if (activeLang) {
				url.searchParams.set('lang', activeLang);
			} else {
				url.searchParams.delete('lang');
			}
			window.history.replaceState({}, '', url.pathname + url.search);
		} catch (e) {}
	}

	function rebuildTagBar() {
		if (!tagBar) return;
		var cards = document.querySelectorAll('[data-blog-api-feed] .post-card');
		var counts = Object.create(null);
		for (var i = 0; i < cards.length; i++) {
			var raw = cards[i].getAttribute('data-tags') || '';
			var parts = raw.split(',');
			for (var j = 0; j < parts.length; j++) {
				var t = parts[j].trim().toLowerCase();
				if (!t) continue;
				counts[t] = (counts[t] || 0) + 1;
			}
		}
		var tags = Object.keys(counts).sort(function (a, b) {
			return counts[b] - counts[a] || a.localeCompare(b);
		});
		if (activeTag && tags.indexOf(activeTag) === -1) {
			tags.unshift(activeTag);
		}
		if (tags.length === 0) {
			tagBar.hidden = true;
			return;
		}
		tagBar.hidden = false;
		tagBar.innerHTML = '';

		var allBtn = document.createElement('button');
		allBtn.type = 'button';
		allBtn.className = 'tag-filter-pill';
		allBtn.setAttribute('data-i18n', 'archive.allTags');
		allBtn.textContent = document.documentElement.lang === 'es' ? 'Todas las etiquetas' : 'All tags';
		if (!activeTag) allBtn.setAttribute('aria-pressed', 'true');
		allBtn.addEventListener('click', function () {
			activeTag = '';
			syncUrlParams();
			filterCards();
		});
		tagBar.appendChild(allBtn);

		for (var k = 0; k < tags.length; k++) {
			(function (tagName) {
				var btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'tag-filter-pill';
				btn.textContent = '#' + tagName;
				if (activeTag === tagName) btn.setAttribute('aria-pressed', 'true');
				btn.addEventListener('click', function () {
					activeTag = activeTag === tagName ? '' : tagName;
					syncUrlParams();
					filterCards();
				});
				tagBar.appendChild(btn);
			})(tags[k]);
		}
	}

	function syncHighlights() {
		if (tagBar) {
			var buttons = tagBar.querySelectorAll('button.tag-filter-pill');
			for (var i = 0; i < buttons.length; i++) {
				var txt = (buttons[i].textContent || '').trim().toLowerCase();
				var isAll = buttons[i].getAttribute('data-i18n') === 'archive.allTags';
				var isSelected = (!activeTag && isAll) || (activeTag && txt === '#' + activeTag);
				buttons[i].setAttribute('aria-pressed', isSelected ? 'true' : 'false');
			}
		}
		if (langBar) {
			var langBtns = langBar.querySelectorAll('button[data-lang-filter]');
			for (var j = 0; j < langBtns.length; j++) {
				var val = langBtns[j].getAttribute('data-lang-filter') || '';
				langBtns[j].setAttribute('aria-pressed', val === activeLang ? 'true' : 'false');
			}
		}
		if (activeTagWrap && activeTagLabel) {
			activeTagWrap.hidden = !activeTag;
			activeTagLabel.textContent = activeTag ? '#' + activeTag : '';
		}
	}

	function filterCards() {
		var q = (input && 'value' in input ? String(input.value) : '').trim().toLowerCase();
		var resolvedSection = resolveSectionName(activeSectionParam);
		var cards = document.querySelectorAll('[data-blog-api-feed] .post-card');
		var visible = 0;
		for (var i = 0; i < cards.length; i++) {
			var card = cards[i];
			var cardSection = (card.getAttribute('data-section') || '').trim().toLowerCase();
			var sectionMatch =
				!resolvedSection ||
				cardSection === resolvedSection ||
				cardSection.replace(/[^a-z0-9]+/g, '-') === activeSectionParam;
			var cardLang = (card.getAttribute('data-lang') || 'en').toLowerCase();
			var hasEs = card.getAttribute('data-has-es') === 'true';
			var langMatch =
				!activeLang ||
				cardLang === activeLang ||
				(activeLang === 'es' && hasEs) ||
				(activeLang === 'en' && hasEs);

			var cardTags = (card.getAttribute('data-tags') || '')
				.toLowerCase()
				.split(',')
				.map(function (s) {
					return s.trim();
				});
			var tagMatch = !activeTag || cardTags.indexOf(activeTag) !== -1;

			var hay = (
				(card.getAttribute('data-title') || '') +
				' ' +
				(card.getAttribute('data-desc') || '') +
				' ' +
				(card.getAttribute('data-section') || '') +
				' ' +
				(card.getAttribute('data-tags') || '') +
				' ' +
				cardLang
			).toLowerCase();
			var textMatch = !q || hay.indexOf(q) !== -1;

			var match = sectionMatch && langMatch && tagMatch && textMatch;
			card.hidden = !match;
			if (match) visible++;
		}
		if (noMatch) {
			noMatch.hidden = visible > 0 || cards.length === 0;
		}
		syncHighlights();
	}

	if (input) input.addEventListener('input', filterCards);
	if (clearTagBtn) {
		clearTagBtn.addEventListener('click', function () {
			activeTag = '';
			syncUrlParams();
			filterCards();
		});
	}
	if (langBar) {
		var langButtons = langBar.querySelectorAll('button[data-lang-filter]');
		for (var m = 0; m < langButtons.length; m++) {
			(function (btn) {
				btn.addEventListener('click', function () {
					activeLang = btn.getAttribute('data-lang-filter') || '';
					syncUrlParams();
					filterCards();
				});
			})(langButtons[m]);
		}
	}
	document.addEventListener('blog-posts-hydrated', function () {
		rebuildTagBar();
		filterCards();
	});
	document.addEventListener('site-settings-hydrated', function () {
		filterCards();
	});

	rebuildTagBar();
	filterCards();
})();
