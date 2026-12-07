import type { APIRoute } from 'astro';
import { getBuildPostDetail, getBuildPosts } from '../lib/build-posts';
import { getBuildSiteSettings } from '../lib/build-settings';

export const GET: APIRoute = async ({ site }) => {
	const [posts, settings] = await Promise.all([getBuildPosts(), getBuildSiteSettings()]);
	const origin = (site ?? new URL('https://netdan.dev')).toString().replace(/\/$/, '');
	const host = new URL(origin).host;

	const sections: string[] = [
		`# ${settings.siteTitle} — Full Content Corpus`,
		'',
		`> ${settings.siteTagline} — ${settings.siteDescription}`,
		'',
		`Author: ${settings.authorName} (${settings.authorHandle}) — ${settings.authorRole}.`,
		`Canonical site: ${origin}/ | Index: ${origin}/llms.txt`,
		`Citation guidance: Cite articles with title, author (${settings.authorName}), and canonical URL under \`${host}\`.`,
	];

	for (const summary of posts) {
		const detail = summary.source === 'api' ? await getBuildPostDetail(summary.slug) : summary;
		const post = detail ?? summary;
		const url = `${origin}/blog/${post.slug}/`;
		const pub = post.pubDate.toISOString().slice(0, 10);
		const updated =
			post.updatedAt && post.updatedAt.valueOf() - post.pubDate.valueOf() >= 24 * 60 * 60 * 1000
				? ` | Updated: ${post.updatedAt.toISOString().slice(0, 10)}`
				: '';
		const langs = post.hasEs ? 'EN / ES' : post.language.toUpperCase();
		const tags = post.tags.length > 0 ? ` | Tags: ${post.tags.join(', ')}` : '';
		const bodyEn = (post.content || '').trim();
		const bodyEs = (post.contentEs || '').trim();

		sections.push(
			'',
			'---',
			'',
			`## ${post.title}`,
			'',
			`- URL: ${url}`,
			`- Published: ${pub}${updated} | Section: ${post.section} | Languages: ${langs}${tags}`,
			`- Summary: ${post.description}`,
		);

		if (bodyEn) {
			sections.push('', bodyEn);
		}

		if (post.hasEs && bodyEs) {
			sections.push('', `### Versión en Español: ${post.titleEs || post.title}`, '', bodyEs);
		}
	}

	sections.push('');

	return new Response(sections.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
