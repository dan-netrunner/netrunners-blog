import type { ImageMetadata } from 'astro';
import fallbackAvatar from '../assets/avatar-fallback.svg';

export const AUTHOR_NAME = 'Netrunner Dan';
export const AUTHOR_HANDLE = '@netrunnerdan';
export const AUTHOR_ROLE = 'DevOps & Systems Engineer';
export const AUTHOR_BIO =
	'Living between systems — documenting practical Kubernetes, GitOps, Go services, cloud infrastructure, and homelab engineering.';

const profilePicModules = import.meta.glob<{ default: ImageMetadata }>(
	'../assets/profile-pics/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
	{ eager: true },
);

const sortedKeys = Object.keys(profilePicModules).sort();
const firstProfilePic =
	sortedKeys.length > 0 ? profilePicModules[sortedKeys[0]]?.default : undefined;

export const AUTHOR_AVATAR: ImageMetadata = firstProfilePic ?? fallbackAvatar;
export const HAS_CUSTOM_PROFILE_PIC = Boolean(firstProfilePic);
