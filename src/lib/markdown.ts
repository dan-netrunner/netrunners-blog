import DOMPurify from 'dompurify';
import { marked } from 'marked';

export {
	countWords,
	estimateReadingMinutes,
	isSafeCoverImageUrl,
	isSafeExternalUrl,
	isValidSlug,
	slugify,
} from './url-safety';

marked.setOptions({
	gfm: true,
	breaks: true,
});

const ALLOWED_URI_RE = /^(?:(?:https?:|mailto:|\/(?!\/)|#)[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=%]+)$/i;

const PURIFY_CONFIG = {
	USE_PROFILES: { html: true },
	FORBID_TAGS: [
		'script',
		'style',
		'iframe',
		'object',
		'embed',
		'form',
		'input',
		'textarea',
		'button',
		'meta',
		'link',
		'base',
		'svg',
		'math',
	],
	FORBID_ATTR: [
		'style',
		'onerror',
		'onload',
		'onclick',
		'onmouseover',
		'onfocus',
		'onblur',
		'srcdoc',
		'formaction',
	],
	ALLOWED_URI_REGEXP: ALLOWED_URI_RE,
};

let hooksRegistered = false;

function ensurePurifyHooks() {
	if (hooksRegistered || typeof window === 'undefined') return;
	hooksRegistered = true;
	DOMPurify.addHook('afterSanitizeAttributes', (node) => {
		if (node.tagName === 'A') {
			const href = node.getAttribute('href') || '';
			if (/^https?:\/\//i.test(href)) {
				node.setAttribute('target', '_blank');
				node.setAttribute('rel', 'noopener noreferrer');
			}
		}
		if (node.tagName === 'IMG') {
			node.setAttribute('loading', 'lazy');
			node.setAttribute('decoding', 'async');
		}
	});
}

export function sanitizeRenderedHtml(html: string): string {
	ensurePurifyHooks();
	return DOMPurify.sanitize(html || '', PURIFY_CONFIG);
}

export function renderMarkdownSafe(markdown: string): string {
	const rawHtml = marked.parse(markdown || '', { async: false }) as string;
	return sanitizeRenderedHtml(rawHtml);
}
