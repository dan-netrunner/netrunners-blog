// Global site metadata for Netrunner Dan

export const SITE_TITLE = 'Netrunner Dan';
export const SITE_TAGLINE = 'Living between systems';
export const SUBSTACK_HANDLE = 'netrunnerdan';
export const GITHUB_URL = 'https://github.com/dan-netrunner';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/danmarqz/';
export const KOFI_URL = 'https://ko-fi.com/netdan';
export const SITE_DESCRIPTION =
	'Living between systems — hands-on DevOps, Kubernetes, cloud infrastructure, and homelab builds explained with real-world setups and clear architecture.';

export const SECTIONS = [
	{
		slug: 'devops-and-cloud',
		name: 'DevOps & Cloud',
		code: 'SEC // 01',
		i18nNameKey: undefined as string | undefined,
		i18nDescKey: 'section.devops.desc',
		description:
			'Deep dives on Kubernetes, GitOps, Cilium networking, CI/CD, Linux, secrets management, and reliable infrastructure.',
	},
	{
		slug: 'systems-lab',
		name: 'Systems Lab',
		code: 'SEC // 02',
		i18nNameKey: undefined as string | undefined,
		i18nDescKey: 'section.systems.desc',
		description:
			'Hands-on homelab builds, Talos Linux, Rook-Ceph, mesh networking, architecture diagrams, and developer tooling.',
	},
	{
		slug: 'pills',
		name: 'Pills',
		code: 'SEC // 03',
		i18nNameKey: undefined as string | undefined,
		i18nDescKey: 'section.pills.desc',
		description:
			'Quick CLI tricks, architecture sketches, Kubernetes study notes, and behind-the-scenes lab experiments.',
	},
] as const;

export type SectionName = (typeof SECTIONS)[number]['name'] | 'General';
