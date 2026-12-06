import { normalizeLang } from './i18n';

const TERMINAL_LANGS = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'terminal']);

const FILE_HEADER_RE =
	/^(?:#|\/\/|\/\*|<!--|--)\s*(?:file|path|filename):\s*([^\r\n*<>]+?)(?:\s*\*\/|\s*-->)?\s*$/i;

let mermaidCounter = 0;

function getActiveTheme(): 'dark' | 'light' {
	if (typeof document === 'undefined') return 'dark';
	return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function extractLang(codeEl: HTMLElement): string {
	const cls = `${codeEl.className || ''} ${codeEl.parentElement?.className || ''}`;
	const m = cls.match(/(?:language|lang)-([a-z0-9_+-]+)/i);
	return m ? m[1].toLowerCase() : '';
}

function renderDiffLines(codeEl: HTMLElement, rawText: string): void {
	const lines = rawText.split('\n');
	codeEl.textContent = '';
	const frag = document.createDocumentFragment();
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const span = document.createElement('span');
		if (line.startsWith('+') && !line.startsWith('+++')) {
			span.className = 'code-line code-line--add';
		} else if (line.startsWith('-') && !line.startsWith('---')) {
			span.className = 'code-line code-line--del';
		} else if (line.startsWith('@@')) {
			span.className = 'code-line code-line--hunk';
		} else {
			span.className = 'code-line';
		}
		span.textContent = i < lines.length - 1 ? `${line}\n` : line;
		frag.appendChild(span);
	}
	codeEl.appendChild(frag);
}

function enhanceStandardCodeBlock(pre: HTMLPreElement, codeEl: HTMLElement, lang: string): void {
	if (pre.dataset.enhanced === '1') return;
	pre.dataset.enhanced = '1';

	const rawOriginal = (codeEl.textContent || '').replace(/\n$/, '');
	const lines = rawOriginal.split('\n');
	let filename = '';
	let bodyText = rawOriginal;

	if (lines.length > 1) {
		const match = lines[0].trim().match(FILE_HEADER_RE);
		if (match && match[1]) {
			filename = match[1].trim();
			bodyText = lines.slice(1).join('\n');
		}
	}

	const isTerminal = TERMINAL_LANGS.has(lang);
	const isDiff =
		lang === 'diff' ||
		(lang === '' &&
			lines.some((l) => l.startsWith('@@')) &&
			lines.some((l) => l.startsWith('+')));

	if (isDiff) {
		renderDiffLines(codeEl, bodyText);
	} else if (filename) {
		codeEl.textContent = bodyText;
	}

	const wrapper = document.createElement('div');
	wrapper.className = isTerminal
		? 'code-block code-block--terminal'
		: isDiff
			? 'code-block code-block--diff'
			: 'code-block';

	const header = document.createElement('div');
	header.className = 'code-block__head';

	const left = document.createElement('div');
	left.className = 'code-block__meta';

	if (isTerminal) {
		const dots = document.createElement('span');
		dots.className = 'code-block__term-prompt';
		dots.setAttribute('aria-hidden', 'true');
		dots.textContent = '$_';
		left.appendChild(dots);
	}

	const label = document.createElement('span');
	label.className = 'code-block__label';
	if (filename) {
		label.textContent = filename;
	} else if (isTerminal) {
		label.textContent = `TERMINAL // ${(lang || 'sh').toUpperCase()}`;
	} else if (isDiff) {
		label.textContent = 'DIFF // CHANGES';
	} else {
		label.textContent = (lang || 'CODE').toUpperCase();
	}
	left.appendChild(label);

	if (filename && lang) {
		const langTag = document.createElement('span');
		langTag.className = 'code-block__lang';
		langTag.textContent = lang.toUpperCase();
		left.appendChild(langTag);
	}

	const copyBtn = document.createElement('button');
	copyBtn.type = 'button';
	copyBtn.className = 'code-block__copy';
	const getCopyLabel = () => (normalizeLang(document.documentElement.lang) === 'es' ? 'Copiar' : 'Copy');
	const getCopiedLabel = () =>
		normalizeLang(document.documentElement.lang) === 'es' ? 'Copiado ✓' : 'Copied ✓';
	copyBtn.textContent = getCopyLabel();
	copyBtn.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(bodyText);
			copyBtn.textContent = getCopiedLabel();
			copyBtn.classList.add('is-copied');
			window.setTimeout(() => {
				copyBtn.textContent = getCopyLabel();
				copyBtn.classList.remove('is-copied');
			}, 1800);
		} catch {}
	});

	header.append(left, copyBtn);

	pre.parentNode?.insertBefore(wrapper, pre);
	wrapper.append(header, pre);
}

async function renderMermaidFigures(figures: HTMLElement[]): Promise<void> {
	if (figures.length === 0) return;
	const mod = await import('mermaid');
	const mermaid = mod.default;
	const theme = getActiveTheme();

	mermaid.initialize({
		startOnLoad: false,
		securityLevel: 'strict',
		theme: 'base',
		themeVariables:
			theme === 'light'
				? {
						background: '#ffffff',
						primaryColor: '#eef8f6',
						primaryTextColor: '#11161f',
						primaryBorderColor: '#007d6d',
						lineColor: '#007d6d',
						secondaryColor: '#fdecf3',
						tertiaryColor: '#f4f6f9',
						clusterBkg: '#f7fafc',
						clusterBorder: '#c2ccd9',
						fontFamily: 'Rajdhani, system-ui, sans-serif',
					}
				: {
						background: '#0d1017',
						primaryColor: '#161c28',
						primaryTextColor: '#eef2f6',
						primaryBorderColor: '#7cc6ba',
						lineColor: '#7cc6ba',
						secondaryColor: '#241421',
						tertiaryColor: '#121b19',
						clusterBkg: '#111520',
						clusterBorder: '#334057',
						fontFamily: 'Rajdhani, system-ui, sans-serif',
					},
	});

	for (const fig of figures) {
		const src = fig.dataset.mermaidSrc || '';
		const stage = fig.querySelector<HTMLElement>('.diagram-figure__stage');
		if (!src || !stage) continue;
		try {
			mermaidCounter += 1;
			const { svg } = await mermaid.render(`nd_mermaid_${mermaidCounter}`, src);
			stage.innerHTML = svg;
		} catch {
			// Fall back safely to preformatted source text on invalid diagram syntax
			stage.textContent = '';
			const pre = document.createElement('pre');
			const code = document.createElement('code');
			code.textContent = src;
			pre.appendChild(code);
			stage.appendChild(pre);
		}
	}
}

function upgradeMermaidBlock(pre: HTMLPreElement, codeEl: HTMLElement): HTMLElement {
	const src = (codeEl.textContent || '').trim();
	const fig = document.createElement('figure');
	fig.className = 'diagram-figure';
	fig.dataset.mermaidFigure = '1';
	fig.dataset.mermaidSrc = src;

	const head = document.createElement('div');
	head.className = 'code-block__head';

	const label = document.createElement('span');
	label.className = 'code-block__label';
	label.textContent = 'ARCH // DIAGRAM';

	const copyBtn = document.createElement('button');
	copyBtn.type = 'button';
	copyBtn.className = 'code-block__copy';
	const getLabel = () => (normalizeLang(document.documentElement.lang) === 'es' ? 'Copiar código' : 'Copy source');
	const getCopied = () => (normalizeLang(document.documentElement.lang) === 'es' ? 'Copiado ✓' : 'Copied ✓');
	copyBtn.textContent = getLabel();
	copyBtn.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(src);
			copyBtn.textContent = getCopied();
			copyBtn.classList.add('is-copied');
			window.setTimeout(() => {
				copyBtn.textContent = getLabel();
				copyBtn.classList.remove('is-copied');
			}, 1800);
		} catch {}
	});

	head.append(label, copyBtn);

	const stage = document.createElement('div');
	stage.className = 'diagram-figure__stage';
	stage.textContent = 'Rendering diagram...';

	fig.append(head, stage);
	pre.replaceWith(fig);
	return fig;
}

let themeObserverBound = false;

export function enhanceArticleProse(root: ParentNode = document): void {
	if (typeof document === 'undefined') return;
	const pres = Array.from(root.querySelectorAll<HTMLPreElement>('.prose pre'));
	const mermaidFigures: HTMLElement[] = [];

	for (const pre of pres) {
		if (pre.dataset.enhanced === '1') continue;
		const codeEl = pre.querySelector<HTMLElement>('code');
		if (!codeEl) continue;
		const lang = extractLang(codeEl);
		if (lang === 'mermaid') {
			mermaidFigures.push(upgradeMermaidBlock(pre, codeEl));
		} else {
			enhanceStandardCodeBlock(pre, codeEl, lang);
		}
	}

	if (mermaidFigures.length > 0) {
		void renderMermaidFigures(mermaidFigures);
	}

	if (!themeObserverBound && typeof MutationObserver !== 'undefined') {
		themeObserverBound = true;
		const observer = new MutationObserver(() => {
			const allFigs = Array.from(
				document.querySelectorAll<HTMLElement>('[data-mermaid-figure="1"]'),
			);
			if (allFigs.length > 0) {
				void renderMermaidFigures(allFigs);
			}
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme'],
		});
	}
}
