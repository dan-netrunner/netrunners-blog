import DOMPurify from 'dompurify';
import { marked } from 'marked';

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

const RESERVED_SLUGS = new Set([
	'admin',
	'api',
	'health',
	'rss',
	'rss.xml',
	'sitemap',
	'login',
	'static',
	'posts',
	'new',
	'privacy',
	'about',
	'blog',
]);

export function slugify(input: string): string {
	return input
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 120);
}

export function isValidSlug(slug: string): boolean {
	if (!slug || slug.length > 120) return false;
	if (RESERVED_SLUGS.has(slug)) return false;
	return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function estimateReadingMinutes(text: string): number {
	const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

export function countWords(text: string): number {
	return (text || '').trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Validates cover image URLs (mirrors blog-api SSRF/XSS protection).
 * Allows empty string, safe root-relative asset paths (/...), or public https:// URLs.
 */
export function isSafeCoverImageUrl(raw: string): boolean {
	const trimmed = (raw || '').trim();
	if (!trimmed) return true;
	if (trimmed.length > 1000) return false;
	// oxlint-disable-next-line no-control-regex -- intentional security guard against control chars in URLs
	if (/[\s\x00-\x1f\x7f]/.test(trimmed)) return false;

	if (trimmed.startsWith('/')) {
		if (trimmed.startsWith('//')) return false;
		if (trimmed.includes('..') || trimmed.includes('\\')) return false;
		return true;
	}

	try {
		const url = new URL(trimmed);
		if (url.protocol !== 'https:') return false;
		if (url.username || url.password) return false;
		const host = url.hostname.toLowerCase();
		if (!host || !host.includes('.')) return false;
		if (
			host === 'localhost' ||
			host.endsWith('.local') ||
			host.endsWith('.internal') ||
			host.endsWith('.localhost')
		) {
			return false;
		}
		// Reject IPv4 & IPv6 literals
		if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[') || host.includes(':')) {
			return false;
		}
		return true;
	} catch {
		return false;
	}
}

/**
 * Validates public external https:// URLs (social profiles, project links).
 * Empty string is allowed (optional links).
 */
export function isSafeExternalUrl(raw: string): boolean {
	const trimmed = (raw || '').trim();
	if (!trimmed) return true;
	if (trimmed.length > 500) return false;
	// oxlint-disable-next-line no-control-regex -- intentional security guard against control chars in URLs
	if (/[\s\x00-\x1f\x7f]/.test(trimmed)) return false;
	try {
		const url = new URL(trimmed);
		if (url.protocol !== 'https:') return false;
		if (url.username || url.password) return false;
		const host = url.hostname.toLowerCase();
		if (!host || !host.includes('.')) return false;
		if (
			host === 'localhost' ||
			host.endsWith('.local') ||
			host.endsWith('.internal') ||
			host.endsWith('.localhost')
		) {
			return false;
		}
		if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[') || host.includes(':')) {
			return false;
		}
		return true;
	} catch {
		return false;
	}
}
