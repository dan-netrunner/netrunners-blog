import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { getBuildSiteSettings } from '../../lib/build-settings';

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

export const GET: APIRoute = async () => {
	const settings = await getBuildSiteSettings();
	const siteTitle = settings.siteTitle || 'Netrunner Dan';
	const siteTagline = settings.siteTagline || 'Living between systems';
	const siteDesc = settings.siteDescription || '';
	const siteDomain = (settings.footerDomain || 'netdan.dev').replace(/^@/, '').toUpperCase();
	const descLines = wrapText(siteDesc, 62, 3);

	const descTspans = descLines
		.map(
			(line, idx) =>
				`<text x="80" y="${364 + idx * 36}" fill="#9AA6BD" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="25" font-weight="400">${escapeXml(line)}</text>`,
		)
		.join('\n');

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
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

  <!-- Status & Topics Badges -->
  <rect x="80" y="92" width="192" height="36" fill="#172426" stroke="#7CC6BA" stroke-width="1.5"/>
  <text x="98" y="116" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700" letter-spacing="1.4">SYS // ONLINE</text>

  <rect x="288" y="92" width="320" height="36" fill="#2A1422" stroke="#FF4F8B" stroke-width="1.5"/>
  <text x="306" y="116" fill="#FF4F8B" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700" letter-spacing="1">DEVOPS · K8S · HOMELAB</text>

  <text x="1120" y="116" text-anchor="end" fill="#9AA6BD" font-family="DejaVu Sans Mono, monospace" font-size="18">${escapeXml(siteDomain)}</text>

  <!-- Main Brand Headline -->
  <text x="80" y="236" fill="#EEF2F6" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-0.8">${escapeXml(siteTitle.toUpperCase())}</text>
  <text x="80" y="294" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="28" font-weight="700" letter-spacing="2">// ${escapeXml(siteTagline.toUpperCase())}</text>

  ${descTspans}

  <!-- Bottom Meta Bar + Conversion CTA -->
  <line x1="80" y1="504" x2="1120" y2="504" stroke="#283144" stroke-width="1.5"/>
  <rect x="80" y="528" width="40" height="40" fill="#0B0C0F" stroke="#7CC6BA" stroke-width="2"/>
  <text x="89" y="555" fill="#7CC6BA" font-family="DejaVu Sans Mono, monospace" font-size="19" font-weight="700">ND</text>

  <text x="136" y="547" fill="#EEF2F6" font-family="DejaVu Sans, Arial, sans-serif" font-size="21" font-weight="700">EN · ES TECHNICAL BLOG</text>
  <text x="136" y="569" fill="#9AA6BD" font-family="DejaVu Sans Mono, monospace" font-size="15" letter-spacing="1.2">REAL-WORLD SYSTEMS &amp; ARCHITECTURE</text>

  <rect x="844" y="522" width="276" height="48" fill="#7CC6BA"/>
  <text x="982" y="553" text-anchor="middle" fill="#0B0C0F" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="1">EXPLORE GUIDES →</text>
</svg>`;

	const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	});
};
