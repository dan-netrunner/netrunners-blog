import type { APIRoute } from 'astro';
import { getBuildPosts } from '../lib/build-posts';
import { getBuildSiteSettings } from '../lib/build-settings';

function cleanArticleSummary(title: string, description: string): string {
	const trimmed = description.trim();
	const prefix = `${title.trim()}:`;
	if (trimmed.toLowerCase().startsWith(prefix.toLowerCase())) {
		const rest = trimmed.slice(prefix.length).trim();
		if (rest.length > 0) {
			return rest[0].toUpperCase() + rest.slice(1);
		}
	}
	return trimmed;
}

function ensureTrailingSlashForRoot(rawUrl: string): string {
	try {
		const u = new URL(rawUrl);
		if (u.pathname === '' || u.pathname === '/') {
			return `${u.origin}/`;
		}
		return rawUrl;
	} catch {
		return rawUrl;
	}
}

function ensureSentencePeriod(text: string): string {
	const t = text.trim();
	if (!t) return '';
	return /[.!?]$/.test(t) ? t : `${t}.`;
}

export const GET: APIRoute = async ({ site }) => {
	const [posts, settings] = await Promise.all([getBuildPosts(), getBuildSiteSettings()]);
	const origin = (site ?? new URL('https://netdan.dev')).toString().replace(/\/$/, '');
	const host = new URL(origin).host;
	const sections = settings.sections ?? [];
	const projects = settings.projects ?? [];
	const archiveLabel = settings.archiveLabel || 'Posts';

	const lines: string[] = [
		`# ${settings.siteTitle}`,
		'',
		`> ${settings.siteTagline} — ${settings.siteDescription}`,
		'',
		`Independent technical publication authored by ${settings.authorName} (${settings.authorHandle}), ${settings.authorRole}. ${ensureSentencePeriod(settings.authorBio)} Content is available in English (EN) and Spanish (ES) via the language switcher on each page. Cite articles with title, author, and canonical URL under \`${host}\`.`,
		'',
		'## Core Pages',
		`- [About ${settings.siteTitle}](${origin}/about/): Author background, infrastructure focus areas, and engineering philosophy.`,
		`- [All ${archiveLabel}](${origin}/blog/): Complete chronological archive of technical guides, homelab notes, and architecture pills.`,
		`- [Projects & Lab](${origin}/projects/): Overview of active open-source tools, API gateways, and self-hosted systems.`,
	];

	if (sections.length > 0) {
		lines.push('', '## Sections');
		for (const s of sections) {
			const desc = ensureSentencePeriod(
				s.description || `Technical articles filed under ${s.name}.`,
			);
			lines.push(`- [${s.name}](${origin}/sections/${s.slug}/): ${desc}`);
		}
	}

	if (posts.length > 0) {
		lines.push('', '## Published Articles');
		for (const post of posts) {
			const pub = post.pubDate.toISOString().slice(0, 10);
			const langs = post.hasEs ? 'EN/ES' : post.language.toUpperCase();
			const summary = ensureSentencePeriod(cleanArticleSummary(post.title, post.description));
			const tagPart =
				post.tags.length > 0
					? ` · ${post.tags.length === 1 ? 'Tag' : 'Tags'}: ${post.tags.join(', ')}`
					: '';
			const meta = `Published ${pub} · ${post.section} · ${langs}${tagPart}.`;
			const fullDesc = summary ? `${summary} ${meta}` : meta;
			lines.push(`- [${post.title}](${origin}/blog/${post.slug}/): ${fullDesc}`);
		}
	}

	if (projects.length > 0) {
		lines.push('', '## Projects & Systems Lab');
		for (const p of projects) {
			const href = ensureTrailingSlashForRoot(p.url || `${origin}/projects/`);
			const desc = ensureSentencePeriod(p.description || `${p.name} engineering project.`);
			const stack = p.tech?.length ? ` Stack: ${p.tech.join(', ')}.` : '';
			lines.push(`- [${p.name}](${href}): ${desc}${stack}`);
		}
	}

	const profileLines: string[] = [];
	if (settings.githubUrl) {
		const ghHandle = settings.githubUrl.replace(/\/+$/, '').split('/').pop() || 'dan-netrunner';
		profileLines.push(
			`- [GitHub (@${ghHandle})](${settings.githubUrl}): Open-source repositories, Go services, and infrastructure tooling.`,
		);
	}
	if (settings.linkedinUrl) {
		profileLines.push(
			`- [LinkedIn (${settings.authorName})](${settings.linkedinUrl}): Professional profile and DevOps / Cloud engineering experience.`,
		);
	}
	if (settings.kofiUrl) {
		profileLines.push(
			`- [Ko-fi (${settings.siteTitle})](${settings.kofiUrl}): Independent technical writing support page.`,
		);
	}
	if (profileLines.length > 0) {
		lines.push('', '## Profiles', ...profileLines);
	}

	lines.push(
		'',
		'## Optional',
		`- [Full Markdown Corpus (llms-full.txt)](${origin}/llms-full.txt): Complete Markdown text of all published articles in a single document for full-context ingestion.`,
		`- [RSS Feed](${origin}/rss.xml): XML syndication feed for new articles.`,
		`- [Sitemap](${origin}/sitemap-index.xml): XML sitemap index for crawlers.`,
		`- [Contact](${origin}/contact/): Direct contact channel for technical inquiries.`,
		'',
	);

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
