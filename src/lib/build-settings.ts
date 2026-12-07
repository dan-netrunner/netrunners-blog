import {
	GITHUB_URL,
	KOFI_URL,
	LINKEDIN_URL,
	SECTIONS,
	SITE_DESCRIPTION,
	SITE_TAGLINE,
	SITE_TITLE,
} from '../consts';
import type { NowItem, ProjectItem, SectionItem, SiteSettings } from './api';
import { AUTHOR_BIO, AUTHOR_HANDLE, AUTHOR_NAME, AUTHOR_ROLE } from './author';
import { isSafeExternalUrl } from './markdown';

export const DEFAULT_PROJECTS: ProjectItem[] = [
	{
		name: 'Ygdra Gateway',
		description:
			'Zero-trust Go API gateway on Cloud Run with Firebase RS256 auth, GCP OIDC forwarding, per-route ETag caching, and rate limiting.',
		url: GITHUB_URL,
		tech: ['Go', 'Cloud Run', 'OIDC', 'Firebase'],
		status: 'Production',
	},
	{
		name: 'Netrunner Dan Blog & CMS',
		description:
			'Static Astro publication backed by a private Go + Firestore CMS, Ko-fi supporter wall, Cmd+K search, and strict CSP.',
		url: 'https://github.com/dan-netrunner/netrunners-blog',
		tech: ['Astro', 'Go', 'Firestore', 'TypeScript'],
		status: 'Production',
	},
	{
		name: 'Night City UI',
		description:
			'Cyberpunk-inspired Kotlin Multiplatform / WASM UI experiment deployed globally on Cloudflare.',
		url: 'https://night-city-ui.netdan.dev/',
		tech: ['Kotlin', 'WASM', 'Cloudflare'],
		status: 'Lab',
	},
	{
		name: 've-price-bcv',
		description:
			'Open-source Go Cloud Function scraping and archiving official BCV USD/EUR exchange rates with Google Sheets persistence.',
		url: 'https://github.com/dan-netrunner/ve-price-bcv',
		tech: ['Go', 'Cloud Functions', 'Google Sheets'],
		status: 'Open Source',
	},
];

export const DEFAULT_SECTIONS: SectionItem[] = SECTIONS.map((s) => ({
	slug: s.slug,
	name: s.name,
	code: s.code,
	description: s.description,
}));

export const DEFAULT_NOW_ITEMS: NowItem[] = [
	{ label: 'CLUSTER', value: 'Talos Linux + Cilium + Flux', status: 'ONLINE' },
	{ label: 'GATEWAY', value: 'Ygdra Go 1.27 · Zero-Trust OIDC', status: 'PROD' },
	{ label: 'DESIGN', value: 'Night City UI · Hyper//Opulence', status: 'ACTIVE' },
	{ label: 'WRITING', value: 'Kubernetes & Homelab Deep Dives', status: 'LIVE' },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
	siteTitle: SITE_TITLE,
	siteTagline: SITE_TAGLINE,
	siteDescription: SITE_DESCRIPTION,
	authorName: AUTHOR_NAME,
	authorHandle: AUTHOR_HANDLE,
	authorRole: AUTHOR_ROLE,
	authorBio: AUTHOR_BIO,
	avatarUrl: 'https://storage.googleapis.com/netdan-blog-media/brand/avatar.png',
	faviconUrl: '',
	ogImageUrl: 'https://storage.googleapis.com/netdan-blog-media/brand/og-default.png',
	bannerUrl: 'https://storage.googleapis.com/netdan-blog-media/brand/banner-social.png',
	footerRights: 'Independent technical publication.',
	footerDomain: 'netdan.dev',
	githubUrl: GITHUB_URL,
	linkedinUrl: LINKEDIN_URL,
	kofiUrl: KOFI_URL,
	newsletterEnabled: true,
	newsletterKicker: 'NEWSLETTER // DISPATCH',
	newsletterHeading: 'Stay in the loop',
	newsletterDescription:
		'New deep dives on Kubernetes, GitOps, Go services, and homelab builds straight to your inbox. No spam, unsubscribe anytime.',
	commentsRequireApproval: false,
	supportEnabled: true,
	supportKicker: 'Independent technical writing',
	supportHeading: `Support ${SITE_TITLE}`,
	supportDescription:
		'If these deep dives on Kubernetes, Go, and homelab systems saved you hours of debugging, you can buy me a coffee on Ko-fi.',
	supportCtaLabel: 'Support on Ko-fi',
	configYamlUrl: 'https://storage.googleapis.com/netdan-blog-media/config/site-config.yaml',
	nowKicker: 'SYS // NOW',
	nowHeading: 'Lab Telemetry',
	nowItems: DEFAULT_NOW_ITEMS,
	archiveLabel: 'Posts',
	archiveLabelEs: 'Artículos',
	sections: DEFAULT_SECTIONS,
	projects: DEFAULT_PROJECTS,
};

const API_BASE = (import.meta.env.PUBLIC_API_BASE_URL || 'https://api.netdan.dev/blog/v1').replace(
	/\/+$/,
	'',
);

let cachedBuildSettings: Promise<SiteSettings> | null = null;

function sanitizeSettings(raw: Partial<SiteSettings>): SiteSettings {
	const cleanUrl = (v: unknown, fallback: string): string => {
		if (typeof v !== 'string') return fallback;
		const trimmed = v.trim();
		if (!trimmed) return '';
		return isSafeExternalUrl(trimmed) ? trimmed : fallback;
	};

	const projects: ProjectItem[] = Array.isArray(raw.projects)
		? raw.projects
				.filter((p): p is ProjectItem => Boolean(p && typeof p.name === 'string' && p.name.trim()))
				.slice(0, 12)
				.map((p) => ({
					name: p.name.trim(),
					description: typeof p.description === 'string' ? p.description.trim() : '',
					url: p.url && isSafeExternalUrl(p.url) ? p.url.trim() : '',
					tech: Array.isArray(p.tech)
						? p.tech
								.filter((t): t is string => typeof t === 'string' && Boolean(t.trim()))
								.slice(0, 8)
						: [],
					status: typeof p.status === 'string' && p.status.trim() ? p.status.trim() : 'Active',
				}))
		: DEFAULT_SITE_SETTINGS.projects;

	return {
		siteTitle: raw.siteTitle?.trim() || DEFAULT_SITE_SETTINGS.siteTitle,
		siteTagline: raw.siteTagline?.trim() || DEFAULT_SITE_SETTINGS.siteTagline,
		siteDescription: raw.siteDescription?.trim() || DEFAULT_SITE_SETTINGS.siteDescription,
		authorName: raw.authorName?.trim() || DEFAULT_SITE_SETTINGS.authorName,
		authorHandle: raw.authorHandle?.trim() || DEFAULT_SITE_SETTINGS.authorHandle,
		authorRole: raw.authorRole?.trim() || DEFAULT_SITE_SETTINGS.authorRole,
		authorBio: raw.authorBio?.trim() || DEFAULT_SITE_SETTINGS.authorBio,
		avatarUrl: cleanUrl(raw.avatarUrl, DEFAULT_SITE_SETTINGS.avatarUrl || ''),
		faviconUrl: cleanUrl(raw.faviconUrl, DEFAULT_SITE_SETTINGS.faviconUrl || ''),
		ogImageUrl: cleanUrl(raw.ogImageUrl, DEFAULT_SITE_SETTINGS.ogImageUrl || ''),
		bannerUrl: cleanUrl(raw.bannerUrl, DEFAULT_SITE_SETTINGS.bannerUrl || ''),
		footerRights: raw.footerRights?.trim() || DEFAULT_SITE_SETTINGS.footerRights,
		footerDomain: raw.footerDomain?.trim() || DEFAULT_SITE_SETTINGS.footerDomain,
		githubUrl: cleanUrl(raw.githubUrl, DEFAULT_SITE_SETTINGS.githubUrl),
		linkedinUrl: cleanUrl(raw.linkedinUrl, DEFAULT_SITE_SETTINGS.linkedinUrl),
		kofiUrl: cleanUrl(raw.kofiUrl, DEFAULT_SITE_SETTINGS.kofiUrl),
		newsletterEnabled:
			typeof raw.newsletterEnabled === 'boolean'
				? raw.newsletterEnabled
				: DEFAULT_SITE_SETTINGS.newsletterEnabled,
		commentsRequireApproval:
			typeof raw.commentsRequireApproval === 'boolean' ? raw.commentsRequireApproval : false,
		newsletterKicker: raw.newsletterKicker?.trim() || DEFAULT_SITE_SETTINGS.newsletterKicker,
		newsletterHeading: raw.newsletterHeading?.trim() || DEFAULT_SITE_SETTINGS.newsletterHeading,
		newsletterDescription:
			raw.newsletterDescription?.trim() || DEFAULT_SITE_SETTINGS.newsletterDescription,
		supportEnabled:
			typeof raw.supportEnabled === 'boolean'
				? raw.supportEnabled
				: DEFAULT_SITE_SETTINGS.supportEnabled,
		supportKicker: raw.supportKicker?.trim() || DEFAULT_SITE_SETTINGS.supportKicker,
		supportHeading: raw.supportHeading?.trim() || DEFAULT_SITE_SETTINGS.supportHeading,
		supportDescription: raw.supportDescription?.trim() || DEFAULT_SITE_SETTINGS.supportDescription,
		supportCtaLabel: raw.supportCtaLabel?.trim() || DEFAULT_SITE_SETTINGS.supportCtaLabel,
		configYamlUrl: cleanUrl(raw.configYamlUrl, DEFAULT_SITE_SETTINGS.configYamlUrl || ''),
		nowKicker: raw.nowKicker?.trim() || DEFAULT_SITE_SETTINGS.nowKicker,
		nowHeading: raw.nowHeading?.trim() || DEFAULT_SITE_SETTINGS.nowHeading,
		nowItems:
			Array.isArray(raw.nowItems) && raw.nowItems.length > 0
				? raw.nowItems
						.filter((n): n is NowItem =>
							Boolean(
								n &&
								typeof n.label === 'string' &&
								n.label.trim() &&
								typeof n.value === 'string' &&
								n.value.trim(),
							),
						)
						.slice(0, 6)
						.map((n) => ({
							label: n.label.trim(),
							value: n.value.trim(),
							status: typeof n.status === 'string' ? n.status.trim() : '',
						}))
				: DEFAULT_NOW_ITEMS,
		archiveLabel: raw.archiveLabel?.trim() || DEFAULT_SITE_SETTINGS.archiveLabel,
		archiveLabelEs: raw.archiveLabelEs?.trim() || DEFAULT_SITE_SETTINGS.archiveLabelEs,
		sections: Array.isArray(raw.sections)
			? raw.sections
					.filter((sec): sec is SectionItem =>
						Boolean(
							sec &&
							typeof sec.slug === 'string' &&
							sec.slug.trim() &&
							typeof sec.name === 'string' &&
							sec.name.trim(),
						),
					)
					.slice(0, 12)
					.map((sec, idx) => ({
						slug: sec.slug.trim().toLowerCase(),
						name: sec.name.trim(),
						code:
							typeof sec.code === 'string' && sec.code.trim()
								? sec.code.trim()
								: `SEC // ${String(idx + 1).padStart(2, '0')}`,
						description: typeof sec.description === 'string' ? sec.description.trim() : '',
					}))
			: DEFAULT_SECTIONS,
		projects,
		updatedAt: raw.updatedAt,
	};
}

export function getBuildSiteSettings(): Promise<SiteSettings> {
	const load = async () => {
		try {
			const res = await fetch(`${API_BASE}/settings`, {
				headers: { Accept: 'application/json' },
				signal: AbortSignal.timeout(6000),
			});
			if (!res.ok) return DEFAULT_SITE_SETTINGS;
			const data = (await res.json()) as Partial<SiteSettings>;
			return sanitizeSettings(data);
		} catch {
			return DEFAULT_SITE_SETTINGS;
		}
	};
	if (import.meta.env.DEV) {
		return load();
	}
	if (!cachedBuildSettings) {
		cachedBuildSettings = load();
	}
	return cachedBuildSettings;
}
