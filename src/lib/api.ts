import type { SectionName } from '../consts';

export interface BlogPostSummary {
	slug: string;
	title: string;
	description: string;
	titleEs?: string;
	descriptionEs?: string;
	hasEs?: boolean;
	section: SectionName;
	language?: 'en' | 'es';
	translationSlug?: string;
	tags: string[];
	coverImage?: string;
	coverAlt?: string;
	series?: string;
	seriesOrder?: number;
	featured?: boolean;
	published: boolean;
	pubDate: string;
	updatedAt?: string;
	readingMinutes: number;
	authorName: string;
	authorHandle: string;
}

export interface BlogPostDetail extends BlogPostSummary {
	content: string;
	html?: string;
	contentEs?: string;
	htmlEs?: string;
}

export interface PublicPostsResponse {
	posts: BlogPostSummary[];
	total: number;
	sections: Record<string, number>;
}

export interface AdminPostsResponse {
	posts: BlogPostSummary[];
	total: number;
	publishedCount: number;
	draftCount: number;
}

export interface AdminMeResponse {
	uid: string;
	email: string;
	role: string;
	authorName: string;
	authorHandle: string;
}

export interface PublicSupporter {
	fromName: string;
	type: string;
	tierName?: string;
	message?: string;
	timestamp: string;
}

export interface PublicSupportersResponse {
	supporters: PublicSupporter[];
	total: number;
	kofiUrl: string;
}

export interface AdminSupporter {
	messageId: string;
	fromName: string;
	type: string;
	amount: string;
	currency: string;
	tierName?: string;
	isPublic: boolean;
	message?: string;
	timestamp: string;
	isSubscriptionPayment: boolean;
}

export interface AdminSupportersResponse {
	supporters: AdminSupporter[];
	total: number;
	publicCount: number;
	totalsByCurrency: Record<string, number>;
}

export interface ProjectItem {
	name: string;
	description: string;
	url: string;
	tech: string[];
	status: 'Production' | 'Active' | 'Lab' | 'Open Source' | 'Archived' | string;
}

export interface NowItem {
	label: string;
	value: string;
	status?: string;
}

export interface SectionItem {
	slug: string;
	name: string;
	code?: string;
	description?: string;
}

export interface SiteSettings {
	siteTitle: string;
	siteTagline: string;
	siteDescription: string;
	authorName: string;
	authorHandle: string;
	authorRole: string;
	authorBio: string;
	avatarUrl?: string;
	faviconUrl?: string;
	ogImageUrl?: string;
	bannerUrl?: string;
	footerRights?: string;
	footerDomain?: string;
	githubUrl: string;
	linkedinUrl: string;
	kofiUrl: string;
	newsletterEnabled: boolean;
	newsletterKicker?: string;
	newsletterHeading: string;
	newsletterDescription: string;
	commentsRequireApproval?: boolean;
	supportEnabled?: boolean;
	supportKicker?: string;
	supportHeading?: string;
	supportDescription?: string;
	supportCtaLabel?: string;
	configYamlUrl?: string;
	nowKicker?: string;
	nowHeading?: string;
	nowItems?: NowItem[];
	archiveLabel?: string;
	archiveLabelEs?: string;
	sections?: SectionItem[];
	projects: ProjectItem[];
	updatedAt?: string;
}

export interface UploadMediaResponse {
	url: string;
	contentType: string;
	size: number;
}

export interface NewsletterSubscriber {
	id: string;
	email: string;
	subscribedAt: string;
	source: string;
}

export interface AdminNewsletterResponse {
	subscribers: NewsletterSubscriber[];
	total: number;
}

export type ReactionKey = 'like' | 'fire' | 'rocket' | 'insightful';

export interface PostReactionsResponse {
	postSlug: string;
	counts: Record<ReactionKey, number>;
	total: number;
	updatedAt?: string;
}

export interface PublicComment {
	id: string;
	postSlug: string;
	parentId?: string;
	authorName: string;
	isAuthor: boolean;
	body: string;
	createdAt: string;
}

export interface PublicCommentsResponse {
	postSlug: string;
	comments: PublicComment[];
	total: number;
}

export interface AdminComment {
	id: string;
	postSlug: string;
	parentId?: string;
	authorName: string;
	authorEmail?: string;
	isAuthor: boolean;
	body: string;
	status: 'pending' | 'approved' | string;
	createdAt: string;
	approvedAt?: string;
}

export interface AdminCommentsResponse {
	comments: AdminComment[];
	total: number;
	pendingCount: number;
	approvedCount: number;
}

export interface CreateCommentPayload {
	authorName: string;
	authorEmail?: string;
	body: string;
	parentId?: string;
	website?: string;
	elapsedMs: number;
}

export interface UpsertPostPayload {
	slug?: string;
	title: string;
	description: string;
	titleEs?: string;
	descriptionEs?: string;
	section: SectionName;
	language?: 'en' | 'es';
	translationSlug?: string;
	tags: string[];
	coverImage?: string;
	coverAlt?: string;
	series?: string;
	seriesOrder?: number;
	content: string;
	contentEs?: string;
	published: boolean;
	featured: boolean;
	pubDate?: string;
}

export class ApiError extends Error {
	status: number;
	code: string;

	constructor(status: number, code: string, message: string) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.code = code;
	}
}

const CONFIGURED_API_BASE = (
	import.meta.env.PUBLIC_API_BASE_URL || 'https://api.netdan.dev/blog/v1'
).replace(/\/+$/, '');

export const API_BASE_URL =
	import.meta.env.DEV &&
	typeof window !== 'undefined' &&
	!/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i.test(CONFIGURED_API_BASE)
		? '/_dev_api'
		: CONFIGURED_API_BASE;

const PUBLIC_CACHE_PREFIX = 'netdan_blog_api_v1:';
const PUBLIC_CACHE_TTL_MS = 60_000;

interface CacheEnvelope<T> {
	expiresAt: number;
	data: T;
}

function readSessionCache<T>(key: string): T | null {
	if (typeof window === 'undefined' || import.meta.env.DEV) return null;
	try {
		const raw = sessionStorage.getItem(PUBLIC_CACHE_PREFIX + key);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as CacheEnvelope<T>;
		if (!parsed || typeof parsed.expiresAt !== 'number' || Date.now() > parsed.expiresAt) {
			sessionStorage.removeItem(PUBLIC_CACHE_PREFIX + key);
			return null;
		}
		return parsed.data;
	} catch {
		return null;
	}
}

function writeSessionCache<T>(key: string, data: T): void {
	if (typeof window === 'undefined') return;
	try {
		const envelope: CacheEnvelope<T> = {
			expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS,
			data,
		};
		sessionStorage.setItem(PUBLIC_CACHE_PREFIX + key, JSON.stringify(envelope));
	} catch {
		// Ignore quota/private-mode storage errors
	}
}

export function clearPublicApiCache(): void {
	if (typeof window === 'undefined') return;
	try {
		const toRemove: string[] = [];
		for (let i = 0; i < sessionStorage.length; i++) {
			const k = sessionStorage.key(i);
			if (k && k.startsWith(PUBLIC_CACHE_PREFIX)) toRemove.push(k);
		}
		for (const k of toRemove) sessionStorage.removeItem(k);
	} catch {
		// Ignore
	}
}

async function requestJson<T>(
	path: string,
	options: {
		method?: string;
		token?: string;
		body?: unknown;
	} = {},
): Promise<T> {
	const headers: Record<string, string> = {
		Accept: 'application/json',
	};
	if (options.token) {
		headers.Authorization = `Bearer ${options.token}`;
	}
	if (options.body !== undefined) {
		headers['Content-Type'] = 'application/json';
	}

	const res = await fetch(`${API_BASE_URL}${path}`, {
		method: options.method || 'GET',
		headers,
		body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
	});

	if (!res.ok) {
		let code = 'API_ERROR';
		let message = `Request failed (${res.status})`;
		try {
			const errBody = (await res.json()) as { error?: string; message?: string };
			if (errBody.error) code = errBody.error;
			if (errBody.message) message = errBody.message;
		} catch {
			// Fallback to status text
		}
		throw new ApiError(res.status, code, message);
	}

	return (await res.json()) as T;
}

export async function fetchPublishedPosts(params?: {
	section?: string;
	lang?: 'en' | 'es';
	tag?: string;
	q?: string;
	limit?: number;
	bypassCache?: boolean;
}): Promise<PublicPostsResponse> {
	const search = new URLSearchParams();
	if (params?.section) search.set('section', params.section);
	if (params?.lang) search.set('lang', params.lang);
	if (params?.tag) search.set('tag', params.tag);
	if (params?.q) search.set('q', params.q);
	if (params?.limit && params.limit > 0) search.set('limit', String(params.limit));
	const qs = search.toString();
	const path = qs ? `/posts?${qs}` : '/posts';

	const bypass =
		params?.bypassCache ||
		(typeof window !== 'undefined' &&
			new URLSearchParams(window.location.search).get('refresh') === '1');

	if (!bypass) {
		const cached = readSessionCache<PublicPostsResponse>(path);
		if (cached) return cached;
	}

	const data = await requestJson<PublicPostsResponse>(path);
	writeSessionCache(path, data);
	return data;
}

export async function fetchPublishedPostBySlug(
	slug: string,
	bypassCache = false,
): Promise<BlogPostDetail | null> {
	const clean = slug.trim().toLowerCase();
	if (!clean) return null;
	const path = `/posts/${encodeURIComponent(clean)}`;

	if (!bypassCache) {
		const cached = readSessionCache<BlogPostDetail>(path);
		if (cached) return cached;
	}

	try {
		const data = await requestJson<BlogPostDetail>(path);
		writeSessionCache(path, data);
		return data;
	} catch (err) {
		if (err instanceof ApiError && err.status === 404) return null;
		throw err;
	}
}

export async function fetchAdminMe(token: string): Promise<AdminMeResponse> {
	return requestJson<AdminMeResponse>('/admin/me', { token });
}

export async function fetchAdminPosts(
	token: string,
	params?: { status?: 'all' | 'published' | 'draft'; section?: string; q?: string },
): Promise<AdminPostsResponse> {
	const search = new URLSearchParams();
	if (params?.status && params.status !== 'all') search.set('status', params.status);
	if (params?.section) search.set('section', params.section);
	if (params?.q) search.set('q', params.q);
	const qs = search.toString();
	return requestJson<AdminPostsResponse>(qs ? `/admin/posts?${qs}` : '/admin/posts', { token });
}

export async function fetchAdminPostBySlug(token: string, slug: string): Promise<BlogPostDetail> {
	return requestJson<BlogPostDetail>(`/admin/posts/${encodeURIComponent(slug)}`, { token });
}

export async function createAdminPost(
	token: string,
	payload: UpsertPostPayload,
): Promise<BlogPostDetail> {
	const res = await requestJson<BlogPostDetail>('/admin/posts', {
		method: 'POST',
		token,
		body: payload,
	});
	clearPublicApiCache();
	return res;
}

export async function updateAdminPost(
	token: string,
	slug: string,
	payload: UpsertPostPayload,
): Promise<BlogPostDetail> {
	const res = await requestJson<BlogPostDetail>(`/admin/posts/${encodeURIComponent(slug)}`, {
		method: 'PUT',
		token,
		body: payload,
	});
	clearPublicApiCache();
	return res;
}

export async function deleteAdminPost(
	token: string,
	slug: string,
): Promise<{ deleted: boolean; slug: string }> {
	const res = await requestJson<{ deleted: boolean; slug: string }>(
		`/admin/posts/${encodeURIComponent(slug)}`,
		{
			method: 'DELETE',
			token,
		},
	);
	clearPublicApiCache();
	return res;
}

export async function fetchPublicSupporters(
	bypassCache = false,
): Promise<PublicSupportersResponse> {
	const path = '/supporters';
	if (!bypassCache) {
		const cached = readSessionCache<PublicSupportersResponse>(path);
		if (cached) return cached;
	}
	const data = await requestJson<PublicSupportersResponse>(path);
	writeSessionCache(path, data);
	return data;
}

export async function fetchAdminSupporters(token: string): Promise<AdminSupportersResponse> {
	return requestJson<AdminSupportersResponse>('/admin/supporters', { token });
}

export async function fetchSiteSettings(bypassCache = false): Promise<SiteSettings> {
	const path = '/settings';
	const bypass =
		bypassCache ||
		(typeof window !== 'undefined' &&
			new URLSearchParams(window.location.search).get('refresh') === '1');
	if (!bypass) {
		const cached = readSessionCache<SiteSettings>(path);
		if (cached) return cached;
	}
	const data = await requestJson<SiteSettings>(path);
	writeSessionCache(path, data);
	return data;
}

export async function fetchAdminSettings(token: string): Promise<SiteSettings> {
	return requestJson<SiteSettings>('/admin/settings', { token });
}

export async function updateAdminSettings(
	token: string,
	payload: Omit<SiteSettings, 'updatedAt'>,
): Promise<SiteSettings> {
	const res = await requestJson<SiteSettings>('/admin/settings', {
		method: 'PUT',
		token,
		body: payload,
	});
	clearPublicApiCache();
	return res;
}

export async function subscribeNewsletter(
	email: string,
	website = '',
	source = 'blog',
): Promise<{ subscribed: boolean }> {
	return requestJson<{ subscribed: boolean }>('/newsletter/subscribe', {
		method: 'POST',
		body: { email, website, source },
	});
}

export async function fetchAdminNewsletter(token: string): Promise<AdminNewsletterResponse> {
	return requestJson<AdminNewsletterResponse>('/admin/newsletter', { token });
}

export async function deleteAdminNewsletter(
	token: string,
	id: string,
): Promise<{ deleted: boolean; id: string }> {
	return requestJson<{ deleted: boolean; id: string }>(
		`/admin/newsletter/${encodeURIComponent(id)}`,
		{
			method: 'DELETE',
			token,
		},
	);
}

export async function fetchPostReactions(slug: string): Promise<PostReactionsResponse> {
	return requestJson<PostReactionsResponse>(`/reactions/${encodeURIComponent(slug)}`);
}

export async function togglePostReaction(
	slug: string,
	reaction: ReactionKey,
	delta: 1 | -1,
): Promise<PostReactionsResponse> {
	return requestJson<PostReactionsResponse>(`/reactions/${encodeURIComponent(slug)}`, {
		method: 'POST',
		body: { reaction, delta },
	});
}

export async function fetchPostComments(slug: string): Promise<PublicCommentsResponse> {
	return requestJson<PublicCommentsResponse>(`/comments/${encodeURIComponent(slug)}`);
}

export async function submitPostComment(
	slug: string,
	payload: CreateCommentPayload,
): Promise<{ id?: string; status: string; message: string; comment?: PublicComment }> {
	return requestJson<{ id?: string; status: string; message: string; comment?: PublicComment }>(
		`/comments/${encodeURIComponent(slug)}`,
		{
			method: 'POST',
			body: payload,
		},
	);
}

export async function fetchAdminComments(
	token: string,
	status: 'all' | 'pending' | 'approved' = 'all',
): Promise<AdminCommentsResponse> {
	const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
	return requestJson<AdminCommentsResponse>(`/admin/comments${qs}`, { token });
}

export async function approveAdminComment(token: string, id: string): Promise<AdminComment> {
	return requestJson<AdminComment>(`/admin/comments/${encodeURIComponent(id)}/approve`, {
		method: 'POST',
		token,
	});
}

export async function replyAdminComment(
	token: string,
	id: string,
	body: string,
): Promise<AdminComment> {
	return requestJson<AdminComment>(`/admin/comments/${encodeURIComponent(id)}/reply`, {
		method: 'POST',
		token,
		body: { body },
	});
}

export async function deleteAdminComment(token: string, id: string): Promise<{ deleted: string }> {
	return requestJson<{ deleted: string }>(`/admin/comments/${encodeURIComponent(id)}`, {
		method: 'DELETE',
		token,
	});
}

export async function uploadAdminMedia(
	token: string,
	file: File,
	kind: 'avatar' | 'favicon' | 'cover' | 'og' | 'banner' | 'post' = 'post',
): Promise<UploadMediaResponse> {
	const form = new FormData();
	form.append('kind', kind);
	form.append('file', file);

	const res = await fetch(`${API_BASE_URL}/admin/media`, {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			Authorization: `Bearer ${token}`,
		},
		body: form,
	});

	if (!res.ok) {
		let code = 'UPLOAD_ERROR';
		let message = `Upload failed (${res.status})`;
		try {
			const errBody = (await res.json()) as { error?: string; message?: string };
			if (errBody.error) code = errBody.error;
			if (errBody.message) message = errBody.message;
		} catch {}
		throw new ApiError(res.status, code, message);
	}

	return (await res.json()) as UploadMediaResponse;
}
