import type { APIRoute } from 'astro';
import { getBuildPosts } from '../lib/build-posts';
import { getBuildSiteSettings } from '../lib/build-settings';

export const GET: APIRoute = async ({ site }) => {
	const [posts, settings] = await Promise.all([getBuildPosts(), getBuildSiteSettings()]);
	const origin = (site ?? new URL('https://netdan.dev')).toString().replace(/\/$/, '');
	const sections = settings.sections ?? [];
	const projects = settings.projects ?? [];
	const archiveLabel = settings.archiveLabel || 'Posts';

	const lines: string[] = [
		`# ${settings.siteTitle}`,
		'',
		`> ${settings.siteTagline} — ${settings.siteDescription}`,
		'',
		'## Publication & Author',
		`- Website: ${origin}/`,
		`- Author: ${settings.authorName} (${settings.authorHandle}) — ${settings.authorRole}`,
		`- Bio: ${settings.authorBio}`,
		`- Languages: English (EN) & Spanish (ES)`,
		`- All ${archiveLabel}: ${origin}/blog`,
		`- RSS Feed: ${origin}/rss.xml`,
		`- Sitemap: ${origin}/sitemap-index.xml`,
	];

	if (settings.githubUrl) lines.push(`- GitHub: ${settings.githubUrl}`);
	if (settings.linkedinUrl) lines.push(`- LinkedIn: ${settings.linkedinUrl}`);

	if (sections.length > 0) {
		lines.push('', '## Sections');
		for (const s of sections) {
			const desc = s.description ? `: ${s.description}` : '';
			lines.push(`- [${s.name}](${origin}/sections/${s.slug}/)${desc}`);
		}
	}

	if (projects.length > 0) {
		lines.push('', '## Projects & Systems Lab');
		for (const p of projects) {
			const href = p.url || `${origin}/projects`;
			const tech = p.tech?.length ? ` (${p.tech.join(', ')})` : '';
			const desc = p.description ? `: ${p.description}` : '';
			lines.push(`- [${p.name}](${href})${tech}${desc}`);
		}
	}

	lines.push('', '## Published Articles');
	if (posts.length === 0) {
		lines.push('- No published articles yet.');
	} else {
		for (const post of posts) {
			const pub = post.pubDate.toISOString().slice(0, 10);
			const langs = post.hasEs ? 'EN/ES' : post.language.toUpperCase();
			const tags = post.tags.length > 0 ? ` [${post.tags.join(', ')}]` : '';
			lines.push(
				`- [${post.title}](${origin}/blog/${post.slug}/) (${pub} · ${post.section} · ${langs})${tags}: ${post.description}`,
			);
		}
	}

	lines.push('');

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
