// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://netdan.dev',
	build: {
		inlineStylesheets: 'always',
	},
	image: {
		domains: ['storage.googleapis.com'],
	},
	integrations: [
		mdx(),
		sitemap({
			filter: (page) =>
				!page.includes('/admin') && !page.includes('/post') && !page.includes('/404'),
		}),
	],
	vite: {
		server: {
			allowedHosts: ['.trycloudflare.com', '.netdan.dev', 'netdan.dev'],
			proxy: {
				'/_dev_api': {
					target: 'https://api.netdan.dev',
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/_dev_api/, '/blog/v1'),
					configure: (proxy) => {
						proxy.on('proxyReq', (proxyReq) => {
							proxyReq.removeHeader('origin');
							proxyReq.removeHeader('referer');
						});
					},
				},
			},
		},
	},
});
