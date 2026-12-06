import type { APIRoute } from 'astro';
import sharp from 'sharp';
import type { SectionItem } from '../../lib/api';
import { type BuildPost, getBuildPosts } from '../../lib/build-posts';
import { getBuildSiteSettings } from '../../lib/build-settings';

export async function getStaticPaths() {
	const posts = await getBuildPosts();
	return posts.map((post) => ({
		params: { slug: post.slug },
		props: { post },
	}));
}

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
	const words = (text || '').trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [];
	const lines: string[] = [];
	let current = '';

	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (candidate.length <= maxChars) {
			current = candidate;
		} else {
			if (current) lines.push(current);
			current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
			if (lines.length >= maxLines - 1) break;
		}
	}
	if (current && lines.length < maxLines) {
		lines.push(current);
	}
	if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
		const last = lines[maxLines - 1];
		lines[maxLines - 1] =
			last.length > maxChars - 1 ? `${last.slice(0, maxChars - 2)}…` : `${last}…`;
	}
	return lines;
}

function buildOgSvg(
	post: BuildPost,
	siteTitle: string,
	siteDomain: string,
	sections: SectionItem[],
): string {
	const matched = sections.find((s) => s.name === post.section);
	const secCode = matched
		? `${matched.code || 'SECTION'} · ${matched.name.toUpperCase()}`
		: post.section.toUpperCase();
	const langLabel = post.hasEs ? 'EN · ES' : post.language.toUpperCase();
	const titleLines = wrapText(post.title, 30, 3);
	const descLines = wrapText(post.description || '', 66, 2);
	const seriesLabel = post.series
		? `SERIES // ${post.series.toUpperCase()}${post.seriesOrder ? ` · PART ${post.seriesOrder}` : ''}`
		: '';

	const titleFontSize = titleLines.length >= 3 ? 52 : 60;
	const titleStartY = seriesLabel ? 238 : 220;
	const titleLineHeight = titleFontSize + 12;

	const titleTspans = titleLines
		.map(
			(line, idx) =>
				`<text x="80" y="${titleStartY + idx * titleLineHeight}" fill="#EEF2F6" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="${titleFontSize}" font-weight="800" letter-spacing="-0.5">${escapeXml(line)}</text>`,
		)
		.join('\n');

	const descStartY = titleStartY + titleLines.length * titleLineHeight + 28;
	const descTspans = descLines
		.map(
			(line, idx) =>
				`<text x="80" y="${descStartY + idx * 34}" fill="#9AA6BD" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="24" font-weight="400">${escapeXml(line)}</text>`,
		)
		.join('\n');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="topBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF4F8B"/>
      <stop offset="55%" stop-color="#7CC6BA"/>
      <stop offset="100%" stop-color="#EEB92A"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#7CC6BA" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="#0B0C0F"/>
  <rect width="1200" height="630" fill="url(#grid)"/>

  <!-- Frame -->
  <rect x="36" y="36" width="1128" height="558" fill="#12151C" fill-opacity="0.92" stroke="#283144" stroke-width="2"/>
  <rect x="36" y="36" width="1128" height="6" fill="url(#topBar)"/>

  <!-- Cyber Corner Brackets -->
  <path d="M 36 86 L 36 36 L 86 36" fill="none" stroke="#7CC6BA" stroke-width="4"/>
  <path d="M 1114 594 L 1164 594 L 1164 544" fill="none" stroke="#FF4F8B" stroke-width="4"/>

  <!-- Section + Language Badges + Reading Meta -->
  <rect x="80" y="92" width="${Math.min(460, secCode.length * 13 + 38)}" height="36" fill="#172426" stroke="#7CC6BA" stroke-width="1.5"/>
  <text x="98" y="116" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700" letter-spacing="1.4">${escapeXml(secCode)}</text>

  <rect x="${Math.min(460, secCode.length * 13 + 38) + 96}" y="92" width="116" height="36" fill="#2A1422" stroke="#FF4F8B" stroke-width="1.5"/>
  <text x="${Math.min(460, secCode.length * 13 + 38) + 114}" y="116" fill="#FF4F8B" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">${escapeXml(langLabel)}</text>

  <text x="1120" y="116" text-anchor="end" fill="#9AA6BD" font-family="DejaVu Sans Mono, monospace" font-size="18">${escapeXml(`${post.readingMinutes} MIN READ · ${siteDomain.replace(/^@/, '').toUpperCase()}`)}</text>

  ${
		seriesLabel
			? `<text x="80" y="166" fill="#EEB92A" font-family="DejaVu Sans Mono, monospace" font-size="19" font-weight="700" letter-spacing="1.2">${escapeXml(seriesLabel)}</text>`
			: ''
	}

  ${titleTspans}
  ${descTspans}

  <!-- Bottom Meta Bar + Conversion CTA -->
  <line x1="80" y1="504" x2="1120" y2="504" stroke="#283144" stroke-width="1.5"/>
  <rect x="80" y="528" width="40" height="40" fill="#0B0C0F" stroke="#7CC6BA" stroke-width="2"/>
  <text x="89" y="555" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="19" font-weight="700">ND</text>

  <text x="136" y="547" fill="#EEF2F6" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" font-weight="700">${escapeXml(siteTitle.toUpperCase())}</text>
  <text x="136" y="569" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="15" letter-spacing="1.5">LIVING BETWEEN SYSTEMS</text>

  <rect x="860" y="522" width="260" height="48" fill="#7CC6BA"/>
  <text x="990" y="553" text-anchor="middle" fill="#0B0C0F" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="1">READ ARTICLE →</text>
</svg>`;
}

export const GET: APIRoute = async ({ props }) => {
	const post = props.post as BuildPost;
	const settings = await getBuildSiteSettings();
	const svg = buildOgSvg(
		post,
		settings.siteTitle,
		settings.footerDomain || 'netdan.dev',
		settings.sections ?? [],
	);
	const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	});
};
