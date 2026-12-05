import { initializeApp, getApps, type FirebaseApp } from '@firebase/app';
import {
	browserPopupRedirectResolver,
	browserSessionPersistence,
	initializeAuth,
	GoogleAuthProvider,
	type Auth,
	type User,
} from '@firebase/auth';

const firebaseConfig = {
	apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
	authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
	firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
	app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
	// Tab-scoped sessionStorage persistence: survives Ctrl+R within the /admin tab
	// while remaining isolated from other tabs (public AdSense pages) and clearing on tab close.
	// Paired with an explicit 8-hour max session TTL enforced in admin.astro.
	auth = initializeAuth(app, {
		persistence: browserSessionPersistence,
		popupRedirectResolver: browserPopupRedirectResolver,
	});
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Client-side pre-check before calling authoritative server /admin/me.
 * Admin email allowlist is intentionally NOT embedded in client JS;
 * Ygdra Gateway + Go blog-api enforce the exact allowlist server-side.
 */
export function hasVerifiedEmail(user: User | null): boolean {
	return Boolean(user && user.emailVerified && user.email);
}

export { app, auth };
