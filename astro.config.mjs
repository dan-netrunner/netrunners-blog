// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://netdan.dev',
	integrations: [
		mdx(),
		sitemap({
			filter: (page) =>
				!page.includes('/admin') && !page.includes('/post') && !page.includes('/404'),
		}),
	],
});
