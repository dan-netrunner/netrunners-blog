import { Editor } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import StarterKit from '@tiptap/starter-kit';
import TurndownService from 'turndown';
import { isSafeCoverImageUrl, isSafeExternalUrl, renderMarkdownSafe } from './markdown';

function createTurndown(): TurndownService {
	const td = new TurndownService({
		headingStyle: 'atx',
		hr: '---',
		bulletListMarker: '-',
		codeBlockStyle: 'fenced',
		fence: '```',
		emDelimiter: '*',
		strongDelimiter: '**',
	});

	// Preserve fenced code blocks with language class (e.g. language-yaml, language-bash)
	td.addRule('fencedCodeBlockWithLang', {
		filter(node) {
			return (
				node.nodeName === 'PRE' && node.firstChild !== null && node.firstChild.nodeName === 'CODE'
			);
		},
		replacement(_content, node) {
			const codeEl = node.firstChild as HTMLElement;
			const className = codeEl.getAttribute('class') || '';
			const match = className.match(/language-([a-z0-9_+-]+)/i);
			const lang = match ? match[1].toLowerCase() : '';
			const rawCode = (codeEl.textContent || '').replace(/\n$/, '');
			return `\n\n\`\`\`${lang}\n${rawCode}\n\`\`\`\n\n`;
		},
	});

	td.addRule('strikethrough', {
		filter: ['del', 's'],
		replacement(content) {
			return content ? `~~${content}~~` : '';
		},
	});

	return td;
}

const turndown = createTurndown();

export function markdownToEditorHtml(markdown: string): string {
	const trimmed = (markdown || '').trim();
	if (!trimmed) return '<p></p>';
	return renderMarkdownSafe(trimmed);
}

export function editorHtmlToMarkdown(html: string): string {
	const cleaned = (html || '').trim();
	if (!cleaned || cleaned === '<p></p>' || cleaned === '<p><br></p>') return '';
	return turndown
		.turndown(cleaned)
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export interface RichPostEditorOptions {
	element: HTMLElement;
	placeholder?: string;
	onUpdate: (markdown: string) => void;
	onSelectionChange: () => void;
	onSaveShortcut: () => void;
}

export interface RichPostEditorController {
	setMarkdown: (md: string) => void;
	getMarkdown: () => string;
	setPlaceholder: (text: string) => void;
	runAction: (kind: string) => void;
	insertImage: (url: string, alt?: string) => void;
	isActive: (kind: string) => boolean;
	focus: () => void;
	destroy: () => void;
}

export function createRichPostEditor(opts: RichPostEditorOptions): RichPostEditorController {
	let suppressUpdate = false;
	let currentPlaceholder = opts.placeholder || 'Write your article...';

	const editor = new Editor({
		element: opts.element,
		extensions: [
			StarterKit.configure({
				heading: { levels: [2, 3, 4] },
				link: {
					openOnClick: false,
					autolink: true,
					HTMLAttributes: {
						rel: 'noopener noreferrer',
						target: '_blank',
					},
				},
			}),
			Image.configure({
				allowBase64: false,
				HTMLAttributes: {
					loading: 'lazy',
				},
			}),
			Placeholder.configure({
				placeholder: () => currentPlaceholder,
			}),
		],
		content: '<p></p>',
		editorProps: {
			attributes: {
				class: 'rich-editor__content prose',
				spellcheck: 'true',
			},
			handleKeyDown(_view, event) {
				if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
					event.preventDefault();
					opts.onSaveShortcut();
					return true;
				}
				return false;
			},
		},
		onUpdate({ editor: ed }) {
			if (suppressUpdate) return;
			opts.onUpdate(editorHtmlToMarkdown(ed.getHTML()));
			opts.onSelectionChange();
		},
		onSelectionUpdate() {
			opts.onSelectionChange();
		},
		onFocus() {
			opts.onSelectionChange();
		},
	});

	return {
		setMarkdown(md: string) {
			suppressUpdate = true;
			try {
				editor.commands.setContent(markdownToEditorHtml(md), { emitUpdate: false });
			} finally {
				suppressUpdate = false;
			}
			opts.onSelectionChange();
		},

		getMarkdown(): string {
			return editorHtmlToMarkdown(editor.getHTML());
		},

		setPlaceholder(text: string) {
			currentPlaceholder = text;
			// Refresh placeholder decoration attribute cleanly without mutating history
			editor.view.dispatch(editor.state.tr);
		},

		runAction(kind: string) {
			switch (kind) {
				case 'h2':
					editor.chain().focus().toggleHeading({ level: 2 }).run();
					break;
				case 'h3':
					editor.chain().focus().toggleHeading({ level: 3 }).run();
					break;
				case 'bold':
					editor.chain().focus().toggleBold().run();
					break;
				case 'italic':
					editor.chain().focus().toggleItalic().run();
					break;
				case 'strike':
					editor.chain().focus().toggleStrike().run();
					break;
				case 'code':
					editor.chain().focus().toggleCode().run();
					break;
				case 'codeblock':
					editor.chain().focus().toggleCodeBlock().run();
					break;
				case 'codefile': {
					const path = window.prompt(
						'Filename / path (e.g. k8s/cilium-values.yaml):',
						'k8s/cilium-values.yaml',
					);
					if (!path || !path.trim()) return;
					const cleanPath = path.trim();
					const ext = (cleanPath.split('.').pop() || '').toLowerCase();
					const langMap: Record<string, string> = {
						yml: 'yaml',
						yaml: 'yaml',
						go: 'go',
						ts: 'ts',
						tsx: 'tsx',
						js: 'js',
						json: 'json',
						sh: 'bash',
						bash: 'bash',
						toml: 'toml',
						sql: 'sql',
						tf: 'hcl',
						dockerfile: 'dockerfile',
					};
					const lang =
						langMap[ext] ||
						(cleanPath.toLowerCase().includes('dockerfile') ? 'dockerfile' : 'yaml');
					const commentPrefix = ['go', 'ts', 'tsx', 'js', 'json', 'rust', 'rs'].includes(lang)
						? '//'
						: '#';
					editor
						.chain()
						.focus()
						.insertContent({
							type: 'codeBlock',
							attrs: { language: lang },
							content: [{ type: 'text', text: `${commentPrefix} file: ${cleanPath}\n` }],
						})
						.run();
					break;
				}
				case 'terminal':
					editor
						.chain()
						.focus()
						.insertContent({
							type: 'codeBlock',
							attrs: { language: 'bash' },
							content: [{ type: 'text', text: 'kubectl get pods -A' }],
						})
						.run();
					break;
				case 'diff':
					editor
						.chain()
						.focus()
						.insertContent({
							type: 'codeBlock',
							attrs: { language: 'diff' },
							content: [{ type: 'text', text: '- replicas: 1\n+ replicas: 3' }],
						})
						.run();
					break;
				case 'mermaid':
					editor
						.chain()
						.focus()
						.insertContent({
							type: 'codeBlock',
							attrs: { language: 'mermaid' },
							content: [
								{
									type: 'text',
									text: 'flowchart LR\n  Client["Client"] --> Gateway["Ygdra Gateway"]\n  Gateway --> Service["Cloud Run API"]',
								},
							],
						})
						.run();
					break;
				case 'quote':
					editor.chain().focus().toggleBlockquote().run();
					break;
				case 'list':
					editor.chain().focus().toggleBulletList().run();
					break;
				case 'ordered':
					editor.chain().focus().toggleOrderedList().run();
					break;
				case 'hr':
					editor.chain().focus().setHorizontalRule().run();
					break;
				case 'undo':
					editor.chain().focus().undo().run();
					break;
				case 'redo':
					editor.chain().focus().redo().run();
					break;
				case 'link': {
					const prev = (editor.getAttributes('link').href as string | undefined) || '';
					const next = window.prompt('Link URL (https://... or /path):', prev || 'https://');
					if (next === null) return;
					const trimmed = next.trim();
					if (!trimmed) {
						editor.chain().focus().extendMarkRange('link').unsetLink().run();
						return;
					}
					if (!trimmed.startsWith('/') && !isSafeExternalUrl(trimmed)) {
						window.alert('Please enter a valid https:// URL or /relative path.');
						return;
					}
					editor.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
					break;
				}
				case 'image': {
					const url = window.prompt('Image URL (https://...):', 'https://');
					if (!url) return;
					const trimmed = url.trim();
					if (!isSafeCoverImageUrl(trimmed)) {
						window.alert('Please enter a valid public https:// image URL or /relative path.');
						return;
					}
					const alt = window.prompt('Alt description (optional):', '') || '';
					editor.chain().focus().setImage({ src: trimmed, alt: alt.trim() }).run();
					break;
				}
			}
			opts.onSelectionChange();
		},

		insertImage(url: string, alt = 'image') {
			if (!isSafeCoverImageUrl(url)) return;
			editor.chain().focus().setImage({ src: url, alt }).run();
			opts.onSelectionChange();
		},

		isActive(kind: string): boolean {
			switch (kind) {
				case 'h2':
					return editor.isActive('heading', { level: 2 });
				case 'h3':
					return editor.isActive('heading', { level: 3 });
				case 'bold':
					return editor.isActive('bold');
				case 'italic':
					return editor.isActive('italic');
				case 'strike':
					return editor.isActive('strike');
				case 'code':
					return editor.isActive('code');
				case 'codeblock':
					return editor.isActive('codeBlock');
				case 'quote':
					return editor.isActive('blockquote');
				case 'list':
					return editor.isActive('bulletList');
				case 'ordered':
					return editor.isActive('orderedList');
				case 'link':
					return editor.isActive('link');
				default:
					return false;
			}
		},

		focus() {
			editor.commands.focus();
		},

		destroy() {
			editor.destroy();
		},
	};
}
