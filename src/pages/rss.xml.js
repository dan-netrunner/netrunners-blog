import rss from '@astrojs/rss';
import { getBuildPosts } from '../lib/build-posts';
import { getBuildSiteSettings } from '../lib/build-settings';

export async function GET(context) {
	const [posts, settings] = await Promise.all([getBuildPosts(), getBuildSiteSettings()]);
	return rss({
		title: settings.siteTitle,
		description: settings.siteDescription,
		site: context.site,
		items: posts.map((post) => ({
			title: post.title,
			description: post.description,
			pubDate: post.pubDate,
			link: `/blog/${post.slug}/`,
		})),
	});
}
