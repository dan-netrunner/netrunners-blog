import {
	ApiError,
	fetchPostComments,
	fetchPostReactions,
	fetchSiteSettings,
	type PublicComment,
	type ReactionKey,
	submitPostComment,
	togglePostReaction,
} from './api';
import { getSavedLang, t } from './i18n';

const REACTION_KEYS: ReactionKey[] = ['like', 'fire', 'rocket', 'insightful'];
const STORAGE_PREFIX = 'netdan:reactions:';

function loadUserReactions(slug: string): Set<ReactionKey> {
	try {
		const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${slug}`);
		if (!raw) return new Set();
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return new Set();
		return new Set(
			parsed.filter((k): k is ReactionKey => REACTION_KEYS.includes(k as ReactionKey)),
		);
	} catch {
		return new Set();
	}
}

function saveUserReactions(slug: string, active: Set<ReactionKey>): void {
	try {
		window.localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(Array.from(active)));
	} catch {
		// Ignore private browsing quota errors
	}
}

function formatCommentDate(iso: string): string {
	const dt = new Date(iso);
	if (Number.isNaN(dt.getTime())) return '';
	const locale = getSavedLang() === 'es' ? 'es-ES' : 'en-US';
	return dt.toLocaleDateString(locale, {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	});
}

function trackGaEvent(name: string, params: Record<string, string>): void {
	const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
	if (typeof gtag === 'function') {
		gtag('event', name, params);
	}
}

export function initArticleEngagement(slugOverride?: string): void {
	const root = document.querySelector<HTMLElement>('[data-article-engagement]');
	if (!root) return;

	const slug = (slugOverride || root.dataset.postSlug || '').trim();
	if (!slug) return;
	if (root.dataset.initializedSlug === slug) return;
	root.dataset.initializedSlug = slug;
	root.dataset.postSlug = slug;
	root.hidden = false;

	const formLoadedAt = Date.now();
	const activeReactions = loadUserReactions(slug);
	const reactionButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-reaction]'));
	const counts: Record<ReactionKey, number> = {
		like: 0,
		fire: 0,
		rocket: 0,
		insightful: 0,
	};

	const renderReactions = () => {
		for (const btn of reactionButtons) {
			const key = btn.dataset.reaction as ReactionKey | undefined;
			if (!key || !REACTION_KEYS.includes(key)) continue;
			const isActive = activeReactions.has(key);
			btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
			btn.classList.toggle('is-active', isActive);
			const countEl = btn.querySelector<HTMLElement>('[data-reaction-count]');
			if (countEl) {
				countEl.textContent = String(counts[key] ?? 0);
			}
		}
	};

	renderReactions();

	let reactionPending = false;
	for (const btn of reactionButtons) {
		btn.addEventListener('click', async () => {
			const key = btn.dataset.reaction as ReactionKey | undefined;
			if (!key || !REACTION_KEYS.includes(key) || reactionPending) return;

			const wasActive = activeReactions.has(key);
			const delta: 1 | -1 = wasActive ? -1 : 1;

			// Optimistic update
			if (wasActive) {
				activeReactions.delete(key);
				counts[key] = Math.max(0, (counts[key] ?? 0) - 1);
			} else {
				activeReactions.add(key);
				counts[key] = (counts[key] ?? 0) + 1;
			}
			saveUserReactions(slug, activeReactions);
			renderReactions();

			reactionPending = true;
			try {
				const res = await togglePostReaction(slug, key, delta);
				for (const k of REACTION_KEYS) {
					counts[k] = Number(res.counts?.[k] ?? 0);
				}
				renderReactions();
				if (delta === 1) {
					trackGaEvent('article_reaction', { reaction: key, slug });
				}
			} catch {
				// Revert on failure
				if (wasActive) {
					activeReactions.add(key);
					counts[key] = (counts[key] ?? 0) + 1;
				} else {
					activeReactions.delete(key);
					counts[key] = Math.max(0, (counts[key] ?? 0) - 1);
				}
				saveUserReactions(slug, activeReactions);
				renderReactions();
			} finally {
				reactionPending = false;
			}
		});
	}

	// Comments elements
	const listEl = root.querySelector<HTMLElement>('[data-comments-list]');
	const countBadge = root.querySelector<HTMLElement>('[data-comments-count]');
	const emptyEl = root.querySelector<HTMLElement>('[data-comments-empty]');
	const formEl = root.querySelector<HTMLFormElement>('[data-comment-form]');
	const nameInput = root.querySelector<HTMLInputElement>('[data-comment-name]');
	const emailInput = root.querySelector<HTMLInputElement>('[data-comment-email]');
	const bodyInput = root.querySelector<HTMLTextAreaElement>('[data-comment-body]');
	const charCountEl = root.querySelector<HTMLElement>('[data-comment-chars]');
	const hpInput = root.querySelector<HTMLInputElement>('[data-comment-hp]');
	const submitBtn = root.querySelector<HTMLButtonElement>('[data-comment-submit]');
	const modNoteEl = root.querySelector<HTMLElement>('[data-comment-mod-note]');
	const statusEl = root.querySelector<HTMLElement>('[data-comment-status]');
	const replyBanner = root.querySelector<HTMLElement>('[data-reply-banner]');
	const replyTargetName = root.querySelector<HTMLElement>('[data-reply-target-name]');
	const replyCancelBtn = root.querySelector<HTMLButtonElement>('[data-reply-cancel]');

	let replyParentId = '';
	let loadedComments: PublicComment[] = [];

	const setReplyTarget = (parentId: string, authorName: string) => {
		replyParentId = parentId;
		if (replyBanner && replyTargetName) {
			if (parentId) {
				replyTargetName.textContent = authorName;
				replyBanner.hidden = false;
				bodyInput?.focus();
			} else {
				replyTargetName.textContent = '';
				replyBanner.hidden = true;
			}
		}
	};

	replyCancelBtn?.addEventListener('click', () => setReplyTarget('', ''));

	if (bodyInput && charCountEl) {
		const updateChars = () => {
			charCountEl.textContent = `${bodyInput.value.length} / 2000`;
		};
		bodyInput.addEventListener('input', updateChars);
		updateChars();
	}

	const buildCommentArticle = (comment: PublicComment, isReply: boolean): HTMLElement => {
		const lang = getSavedLang();
		const card = document.createElement('article');
		card.className = isReply ? 'comment-card comment-card--reply' : 'comment-card';
		if (comment.isAuthor) card.classList.add('comment-card--author');

		const head = document.createElement('header');
		head.className = 'comment-card__head';

		const authorWrap = document.createElement('div');
		authorWrap.className = 'comment-card__author-wrap';

		const nameEl = document.createElement('strong');
		nameEl.className = 'comment-card__author';
		nameEl.textContent = comment.authorName;
		authorWrap.appendChild(nameEl);

		if (comment.isAuthor) {
			const badge = document.createElement('span');
			badge.className = 'comment-author-badge';
			badge.textContent = t('engagement.authorBadge', lang);
			authorWrap.appendChild(badge);
		}

		const dateEl = document.createElement('time');
		dateEl.className = 'comment-card__date';
		dateEl.dateTime = comment.createdAt;
		dateEl.textContent = formatCommentDate(comment.createdAt);

		head.appendChild(authorWrap);
		head.appendChild(dateEl);

		const bodyEl = document.createElement('p');
		bodyEl.className = 'comment-card__body';
		// Always textContent — zero HTML rendering, 100% XSS-proof
		bodyEl.textContent = comment.body;

		card.appendChild(head);
		card.appendChild(bodyEl);

		if (!isReply) {
			const actions = document.createElement('div');
			actions.className = 'comment-card__actions';
			const replyBtn = document.createElement('button');
			replyBtn.type = 'button';
			replyBtn.className = 'comment-reply-btn';
			replyBtn.textContent = t('engagement.reply', lang);
			replyBtn.addEventListener('click', () => setReplyTarget(comment.id, comment.authorName));
			actions.appendChild(replyBtn);
			card.appendChild(actions);
		}

		return card;
	};

	const renderComments = (comments: PublicComment[]) => {
		loadedComments = comments;
		if (countBadge) countBadge.textContent = String(comments.length);
		if (!listEl) return;

		listEl.innerHTML = '';
		if (comments.length === 0) {
			if (emptyEl) emptyEl.hidden = false;
			return;
		}
		if (emptyEl) emptyEl.hidden = true;

		const roots: PublicComment[] = [];
		const repliesByParent = new Map<string, PublicComment[]>();
		for (const c of comments) {
			if (c.parentId) {
				const arr = repliesByParent.get(c.parentId) ?? [];
				arr.push(c);
				repliesByParent.set(c.parentId, arr);
			} else {
				roots.push(c);
			}
		}

		for (const rootComment of roots) {
			const group = document.createElement('div');
			group.className = 'comment-thread';
			group.appendChild(buildCommentArticle(rootComment, false));

			const replies = repliesByParent.get(rootComment.id) ?? [];
			if (replies.length > 0) {
				const repliesWrap = document.createElement('div');
				repliesWrap.className = 'comment-replies';
				for (const r of replies) {
					repliesWrap.appendChild(buildCommentArticle(r, true));
				}
				group.appendChild(repliesWrap);
			}
			listEl.appendChild(group);
		}
	};

	let requireApproval = false;
	const syncModerationNote = () => {
		if (!modNoteEl) return;
		const key = requireApproval ? 'engagement.moderationNote' : 'engagement.instantNote';
		modNoteEl.setAttribute('data-i18n', key);
		modNoteEl.textContent = t(key, getSavedLang());
	};

	window.addEventListener('netdan:langchange', () => {
		syncModerationNote();
		if (loadedComments.length > 0) renderComments(loadedComments);
	});

	fetchSiteSettings()
		.then((settings) => {
			requireApproval = Boolean(settings.commentsRequireApproval);
			syncModerationNote();
		})
		.catch(() => {});

	// Hydrate reactions + comments asynchronously (non-blocking for PageSpeed)
	fetchPostReactions(slug)
		.then((res) => {
			for (const k of REACTION_KEYS) {
				counts[k] = Number(res.counts?.[k] ?? 0);
			}
			renderReactions();
		})
		.catch(() => {});

	fetchPostComments(slug)
		.then((res) => renderComments(res.comments ?? []))
		.catch(() => {});

	formEl?.addEventListener('submit', async (ev) => {
		ev.preventDefault();
		if (!nameInput || !bodyInput || !submitBtn) return;

		const lang = getSavedLang();
		const authorName = nameInput.value.trim();
		const authorEmail = (emailInput?.value || '').trim();
		const body = bodyInput.value.trim();
		const website = hpInput?.value || '';

		const setStatus = (msg: string, kind: 'ok' | 'err') => {
			if (!statusEl) return;
			statusEl.textContent = msg;
			statusEl.dataset.state = kind;
			statusEl.hidden = false;
		};

		if (authorName.length < 2 || body.length < 3) {
			setStatus(t('engagement.error', lang), 'err');
			return;
		}

		submitBtn.disabled = true;
		submitBtn.textContent = t('engagement.submitting', lang);
		if (statusEl) statusEl.hidden = true;

		try {
			const res = await submitPostComment(slug, {
				authorName,
				...(authorEmail ? { authorEmail } : {}),
				body,
				...(replyParentId ? { parentId: replyParentId } : {}),
				website,
				elapsedMs: Math.max(0, Date.now() - formLoadedAt),
			});
			bodyInput.value = '';
			if (charCountEl) charCountEl.textContent = '0 / 2000';
			setReplyTarget('', '');
			if (res.status === 'approved') {
				if (res.comment) {
					renderComments([...loadedComments, res.comment]);
				} else {
					fetchPostComments(slug)
						.then((fresh) => renderComments(fresh.comments ?? []))
						.catch(() => {});
				}
				setStatus(t('engagement.publishedSuccess', lang), 'ok');
			} else {
				setStatus(t('engagement.pendingSuccess', lang), 'ok');
			}
			trackGaEvent('comment_submitted', { slug });
		} catch (err) {
			if (err instanceof ApiError) {
				if (err.code === 'TOO_FAST') {
					setStatus(t('engagement.tooFast', lang), 'err');
				} else if (err.status === 429 || err.code === 'RATE_LIMITED') {
					setStatus(t('engagement.rateLimit', lang), 'err');
				} else {
					setStatus(err.message || t('engagement.error', lang), 'err');
				}
			} else {
				setStatus(t('engagement.error', lang), 'err');
			}
		} finally {
			submitBtn.disabled = false;
			submitBtn.textContent = t('engagement.submit', getSavedLang());
		}
	});
}
