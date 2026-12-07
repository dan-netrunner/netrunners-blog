import { SITE_TITLE } from '../consts';
import type { RichPostEditorController } from './rich-editor';

export interface PostLangDraft {
	title: string;
	description: string;
	content: string;
}

export interface SeoMeterElements {
	titleInput: HTMLInputElement;
	descInput: HTMLInputElement;
	titleMeter: HTMLElement | null;
	descMeter: HTMLElement | null;
}

export interface AdminEditorBufferElements extends SeoMeterElements {
	contentInput: HTMLTextAreaElement;
}

export function updateSeoMetersDom(
	els: SeoMeterElements,
	siteTitle: string = SITE_TITLE,
): { fullTitleLen: number; descLen: number } {
	const rawTitle = els.titleInput.value.trim();
	const fullTitleLen = rawTitle ? rawTitle.length + ` — ${siteTitle}`.length : 0;
	const descLen = els.descInput.value.trim().length;

	if (els.titleMeter) {
		const state =
			fullTitleLen === 0 ? '' : fullTitleLen >= 45 && fullTitleLen <= 62 ? 'is-ok' : 'is-warn';
		els.titleMeter.className = `seo-meter${state ? ` ${state}` : ''}`;
		els.titleMeter.textContent = `SEO Title: ${fullTitleLen} chars (ideal 50–60)`;
	}
	if (els.descMeter) {
		const state = descLen === 0 ? '' : descLen >= 120 && descLen <= 160 ? 'is-ok' : 'is-warn';
		els.descMeter.className = `seo-meter${state ? ` ${state}` : ''}`;
		els.descMeter.textContent = `Meta Desc: ${descLen} chars (ideal 120–155 · social ≤125)`;
	}

	return { fullTitleLen, descLen };
}

export function applyPostDraftToEditor(
	els: AdminEditorBufferElements,
	draft: PostLangDraft,
	lang: 'en' | 'es',
	editor: RichPostEditorController,
	siteTitle: string = SITE_TITLE,
): void {
	els.titleInput.value = draft.title;
	els.descInput.value = draft.description;
	els.contentInput.value = draft.content;
	els.titleInput.placeholder =
		lang === 'es' ? 'Título del artículo (Español)...' : 'Post title (English)...';
	els.descInput.placeholder =
		lang === 'es'
			? 'Resumen corto o subtítulo (Español)...'
			: 'Add a crisp subtitle or summary (English)...';
	const bodyPlaceholder =
		lang === 'es'
			? 'Escribe la versión en español... (el formato se aplica en vivo)'
			: 'Write your article... (bold, headings, lists and code format live)';
	els.contentInput.placeholder =
		lang === 'es'
			? 'Escribe la versión en español en Markdown...'
			: 'Write your article in Markdown...';

	updateSeoMetersDom(els, siteTitle);
	editor.setPlaceholder(bodyPlaceholder);
	editor.setMarkdown(draft.content);
}
