import { getCollection } from 'astro:content';
import type { SectionName } from '../consts';
import { isSafeCoverImageUrl, isValidSlug } from './url-safety';

function sanitizeBuildHtml(html?: string): string {
	if (!html) return '';
	// Defense-in-depth build guard (blog-api already sanitizes with Goldmark + bluemonday UGCPolicy)
	return html
		.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
		.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
		.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(/(href|src)\s*=\s*(['"])\s*(?:javascript|vbscript|data):[^'"]*\2/gi, '$1=$2#$2');
}

export interface BuildPost {
	slug: string;
	title: string;
	description: string;
	titleEs?: string;
	descriptionEs?: string;
	hasEs: boolean;
	section: SectionName;
	language: 'en' | 'es';
	translationSlug?: string;
	tags: string[];
	coverImage?: string;
	coverAlt?: string;
	series?: string;
	seriesOrder?: number;
	featured: boolean;
	pubDate: Date;
	updatedAt?: Date;
	readingMinutes: number;
	authorName: string;
	authorHandle: string;
	content?: string;
	contentEs?: string;
	html?: string;
	htmlEs?: string;
	source: 'api' | 'local';
}

const API_BASE = (import.meta.env.PUBLIC_API_BASE_URL || 'https://api.netdan.dev/blog/v1').replace(
	/\/+$/,
	'',
);

let cachedBuildPosts: Promise<BuildPost[]> | null = null;
const cachedDetails = new Map<string, Promise<BuildPost | null>>();

function parseDateSafe(raw?: string | Date): Date {
	if (raw instanceof Date) return raw;
	if (typeof raw === 'string' && raw.trim()) {
		const d = new Date(raw);
		if (!Number.isNaN(d.getTime())) return d;
	}
	return new Date();
}

async function fetchJsonWithRetry(url: string, attempts = 3): Promise<Response | null> {
	for (let i = 0; i < attempts; i++) {
		try {
			const res = await fetch(url, {
				headers: { Accept: 'application/json' },
				signal: AbortSignal.timeout(12000),
			});
			if (res.ok) return res;
			if (res.status >= 400 && res.status < 500) return res;
		} catch {
			// Retry transient timeout/network errors during static build
		}
	}
	return null;
}

async function fetchRemoteList(): Promise<BuildPost[]> {
	try {
		const res = await fetchJsonWithRetry(`${API_BASE}/posts`);
		if (!res || !res.ok) return [];
		const data = (await res.json()) as {
			posts?: Array<{
				slug: string;
				title: string;
				description: string;
				titleEs?: string;
				descriptionEs?: string;
				hasEs?: boolean;
				section: SectionName;
				language?: string;
				translationSlug?: string;
				tags?: string[];
				coverImage?: string;
				coverAlt?: string;
				series?: string;
				seriesOrder?: number;
				featured?: boolean;
				pubDate?: string;
				updatedAt?: string;
				readingMinutes?: number;
				authorName?: string;
				authorHandle?: string;
			}>;
		};
		return (data.posts || [])
			.filter((p) => isValidSlug(p.slug))
			.map((p) => ({
				slug: p.slug,
				title: p.title,
				description: p.description || '',
				titleEs: p.titleEs || undefined,
				descriptionEs: p.descriptionEs || undefined,
				hasEs: Boolean(p.hasEs || p.titleEs),
				section: p.section || 'General',
				language: p.language === 'es' ? ('es' as const) : ('en' as const),
				translationSlug:
					p.translationSlug && isValidSlug(p.translationSlug) ? p.translationSlug : undefined,
				tags: Array.isArray(p.tags) ? p.tags : [],
				coverImage: p.coverImage && isSafeCoverImageUrl(p.coverImage) ? p.coverImage : undefined,
				coverAlt: p.coverAlt?.trim() || undefined,
				series: p.series?.trim() || undefined,
				seriesOrder:
					typeof p.seriesOrder === 'number' && p.seriesOrder > 0 ? p.seriesOrder : undefined,
				featured: Boolean(p.featured),
				pubDate: parseDateSafe(p.pubDate),
				updatedAt: p.updatedAt ? parseDateSafe(p.updatedAt) : undefined,
				readingMinutes: p.readingMinutes || 1,
				authorName: p.authorName || 'Netrunner Dan',
				authorHandle: p.authorHandle || '@netrunnerdan',
				source: 'api' as const,
			}));
	} catch {
		return [];
	}
}

export function getBuildPosts(): Promise<BuildPost[]> {
	const load = async () => {
		const [remote, localEntries] = await Promise.all([
			fetchRemoteList(),
			getCollection('blog').catch(() => []),
		]);

		const bySlug = new Map<string, BuildPost>();
		for (const entry of localEntries) {
			const words = entry.body?.trim().split(/\s+/).filter(Boolean).length ?? 0;
			bySlug.set(entry.id, {
				slug: entry.id,
				title: entry.data.title,
				description: entry.data.description,
				hasEs: false,
				section: (entry.data.section as SectionName) ?? 'General',
				language: 'en',
				tags: entry.data.tags ?? [],
				featured: false,
				pubDate: entry.data.pubDate,
				updatedAt: entry.data.updatedDate,
				readingMinutes: Math.max(1, Math.ceil(words / 200)),
				authorName: 'Netrunner Dan',
				authorHandle: '@netrunnerdan',
				source: 'local',
			});
		}

		// API/Firestore posts take precedence over any local markdown with the same slug
		for (const post of remote) {
			bySlug.set(post.slug, post);
		}

		return Array.from(bySlug.values()).sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
	};

	if (import.meta.env.DEV) {
		return load();
	}
	if (!cachedBuildPosts) {
		cachedBuildPosts = load();
	}
	return cachedBuildPosts;
}

export function getBuildPostDetail(slug: string): Promise<BuildPost | null> {
	if (!import.meta.env.DEV) {
		const existing = cachedDetails.get(slug);
		if (existing) return existing;
	}

	const promise = (async () => {
		try {
			const res = await fetchJsonWithRetry(`${API_BASE}/posts/${encodeURIComponent(slug)}`);
			if (!res || !res.ok) return null;
			const p = (await res.json()) as {
				slug: string;
				title: string;
				description: string;
				titleEs?: string;
				descriptionEs?: string;
				hasEs?: boolean;
				section: SectionName;
				language?: string;
				translationSlug?: string;
				tags?: string[];
				coverImage?: string;
				coverAlt?: string;
				series?: string;
				seriesOrder?: number;
				featured?: boolean;
				pubDate?: string;
				updatedAt?: string;
				readingMinutes?: number;
				authorName?: string;
				authorHandle?: string;
				content?: string;
				contentEs?: string;
				html?: string;
				htmlEs?: string;
			};
			if (!isValidSlug(p.slug)) return null;
			return {
				slug: p.slug,
				title: p.title,
				description: p.description || '',
				titleEs: p.titleEs || undefined,
				descriptionEs: p.descriptionEs || undefined,
				hasEs: Boolean(p.hasEs || p.titleEs || p.htmlEs),
				section: p.section || 'General',
				language: p.language === 'es' ? ('es' as const) : ('en' as const),
				translationSlug:
					p.translationSlug && isValidSlug(p.translationSlug) ? p.translationSlug : undefined,
				tags: Array.isArray(p.tags) ? p.tags : [],
				coverImage: p.coverImage && isSafeCoverImageUrl(p.coverImage) ? p.coverImage : undefined,
				coverAlt: p.coverAlt?.trim() || undefined,
				series: p.series?.trim() || undefined,
				seriesOrder:
					typeof p.seriesOrder === 'number' && p.seriesOrder > 0 ? p.seriesOrder : undefined,
				featured: Boolean(p.featured),
				pubDate: parseDateSafe(p.pubDate),
				updatedAt: p.updatedAt ? parseDateSafe(p.updatedAt) : undefined,
				readingMinutes: p.readingMinutes || 1,
				authorName: p.authorName || 'Netrunner Dan',
				authorHandle: p.authorHandle || '@netrunnerdan',
				content: p.content?.trim() || undefined,
				contentEs: p.contentEs?.trim() || undefined,
				html: sanitizeBuildHtml(p.html),
				htmlEs: sanitizeBuildHtml(p.htmlEs),
				source: 'api' as const,
			};
		} catch {
			return null;
		}
	})();

	if (!import.meta.env.DEV) {
		cachedDetails.set(slug, promise);
	}
	return promise;
}
