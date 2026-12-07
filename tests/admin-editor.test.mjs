import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function findChromeBinary() {
	for (const bin of ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser']) {
		if (fs.existsSync(bin)) return bin;
	}
	return null;
}

const MIME_TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2',
	'.ico': 'image/x-icon',
};

function startStaticDistServer() {
	return new Promise((resolve, reject) => {
		const server = http.createServer((req, res) => {
			const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
			let filePath = path.join(DIST_DIR, reqPath);
			if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
				filePath = path.join(filePath, 'index.html');
			} else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
				filePath = `${filePath}.html`;
			}
			if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath)) {
				res.writeHead(404);
				res.end('Not Found');
				return;
			}
			const ext = path.extname(filePath).toLowerCase();
			res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
			fs.createReadStream(filePath).pipe(res);
		});
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const addr = server.address();
			resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
		});
	});
}

async function withHeadlessBrowser(fn) {
	const chromeBin = findChromeBinary();
	assert.ok(chromeBin, 'Chromium or Google Chrome must be installed to run admin E2E tests');

	const userDataDir = fs.mkdtempSync(path.join('/tmp', 'netdan-admin-test-'));
	const proc = spawn(
		chromeBin,
		[
			'--headless=new',
			'--no-sandbox',
			'--disable-gpu',
			'--disable-dev-shm-usage',
			'--remote-debugging-port=0',
			`--user-data-dir=${userDataDir}`,
			'about:blank',
		],
		{ stdio: ['ignore', 'pipe', 'pipe'] },
	);

	let wsUrl = '';
	try {
		wsUrl = await new Promise((resolve, reject) => {
			const timeout = setTimeout(
				() => reject(new Error('Timed out starting headless Chromium')),
				15000,
			);
			let stderr = '';
			proc.stderr.on('data', (chunk) => {
				stderr += chunk.toString();
				const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
				if (m) {
					clearTimeout(timeout);
					resolve(m[1]);
				}
			});
			proc.on('exit', (code) => {
				clearTimeout(timeout);
				reject(new Error(`Chromium exited early (${code}): ${stderr}`));
			});
		});

		const targets = await fetch(
			wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '/json/list'),
		).then((r) => r.json());
		const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
		assert.ok(pageTarget?.webSocketDebuggerUrl, 'No CDP page target available');

		const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
		await new Promise((resolve, reject) => {
			ws.addEventListener('open', resolve, { once: true });
			ws.addEventListener('error', reject, { once: true });
		});

		let nextId = 1;
		const pending = new Map();
		const exceptions = [];

		ws.addEventListener('message', (ev) => {
			const msg = JSON.parse(String(ev.data));
			if (msg.id && pending.has(msg.id)) {
				const { resolve, reject } = pending.get(msg.id);
				pending.delete(msg.id);
				if (msg.error) reject(new Error(msg.error.message));
				else resolve(msg.result);
			} else if (msg.method === 'Runtime.exceptionThrown') {
				const d = msg.params?.exceptionDetails;
				exceptions.push(d?.exception?.description || d?.text || 'Uncaught exception');
			}
		});

		const send = (method, params = {}) =>
			new Promise((resolve, reject) => {
				const id = nextId++;
				pending.set(id, { resolve, reject });
				ws.send(JSON.stringify({ id, method, params }));
			});

		await send('Page.enable');
		await send('Runtime.enable');

		const evaluate = async (expression) => {
			const res = await send('Runtime.evaluate', {
				expression,
				awaitPromise: true,
				returnByValue: true,
			});
			if (res.exceptionDetails) {
				throw new Error(
					res.exceptionDetails.exception?.description ||
						res.exceptionDetails.text ||
						'Evaluation failed',
				);
			}
			return res.result?.value;
		};

		const navigate = async (url) => {
			exceptions.length = 0;
			const loaded = new Promise((resolve) => {
				const handler = (ev) => {
					const msg = JSON.parse(String(ev.data));
					if (msg.method === 'Page.loadEventFired') {
						ws.removeEventListener('message', handler);
						resolve();
					}
				};
				ws.addEventListener('message', handler);
			});
			await send('Page.navigate', { url });
			await loaded;
			await new Promise((r) => setTimeout(r, 400));
		};

		try {
			return await fn({ navigate, evaluate, exceptions });
		} finally {
			ws.close();
		}
	} finally {
		proc.kill('SIGKILL');
		fs.rmSync(userDataDir, { recursive: true, force: true });
	}
}

test('oxlint passes with zero errors (including no-undef across all .astro scripts)', () => {
	const bin = path.join(ROOT_DIR, 'node_modules', '.bin', 'oxlint');
	const out = execFileSync(bin, { cwd: ROOT_DIR, encoding: 'utf8' });
	assert.match(out, /0 errors/, `Expected 0 oxlint errors, got:\n${out}`);
});

test('/admin production page loads cleanly with zero ReferenceErrors and exposes editor DOM', async () => {
	assert.ok(
		fs.existsSync(path.join(DIST_DIR, 'admin', 'index.html')),
		'dist/admin/index.html must exist (run npm run build first)',
	);

	const { server, baseUrl } = await startStaticDistServer();
	try {
		await withHeadlessBrowser(async ({ navigate, evaluate, exceptions }) => {
			await navigate(`${baseUrl}/admin/`);
			assert.deepEqual(
				exceptions,
				[],
				`Unexpected uncaught JS exceptions on /admin: ${exceptions.join('; ')}`,
			);

			const domCheck = await evaluate(`(() => ({
				hasTitle: Boolean(document.getElementById('post-title')),
				hasDesc: Boolean(document.getElementById('post-desc')),
				hasContent: Boolean(document.getElementById('post-content')),
				hasRichEditor: Boolean(document.getElementById('rich-editor')),
				hasSeoTitleMeter: Boolean(document.getElementById('seo-meter-title')),
				hasSeoDescMeter: Boolean(document.getElementById('seo-meter-desc')),
				errorToastVisible: Boolean(
					document.getElementById('admin-toast') &&
					!document.getElementById('admin-toast').hidden &&
					document.getElementById('admin-toast').classList.contains('toast--error')
				),
				errorToastText: document.getElementById('admin-toast')?.textContent || '',
			}))()`);

			assert.equal(domCheck.hasTitle, true, '#post-title missing');
			assert.equal(domCheck.hasDesc, true, '#post-desc missing');
			assert.equal(domCheck.hasContent, true, '#post-content missing');
			assert.equal(domCheck.hasRichEditor, true, '#rich-editor missing');
			assert.equal(domCheck.hasSeoTitleMeter, true, '#seo-meter-title missing');
			assert.equal(domCheck.hasSeoDescMeter, true, '#seo-meter-desc missing');
			assert.equal(
				domCheck.errorToastVisible,
				false,
				`Unexpected error toast on /admin: ${domCheck.errorToastText}`,
			);
		});
	} finally {
		server.close();
	}
});

test('/admin post selection populates editable text in visual TipTap editor and Markdown buffer (EN & ES)', async () => {
	const { createServer } = await import('vite');
	const adminHtml = fs.readFileSync(path.join(DIST_DIR, 'admin', 'index.html'), 'utf8');

	const vite = await createServer({
		root: ROOT_DIR,
		logLevel: 'silent',
		server: { host: '127.0.0.1', port: 0 },
		plugins: [
			{
				name: 'admin-editor-test-harness',
				configureServer(srv) {
					srv.middlewares.use('/__test-admin-editor', (_req, res) => {
						// Strip production module script so we mount the real admin DOM directly
						// and drive it with the real admin-editor-core + rich-editor modules.
						const stripped = adminHtml
							.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
							.replace(
								'</body>',
								'<script type="module" src="/__test-harness.js"></script></body>',
							);
						res.setHeader('Content-Type', 'text/html; charset=utf-8');
						res.end(stripped);
					});
					srv.middlewares.use('/__test-harness.js', (_req, res) => {
						res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
						res.end(`
							import { applyPostDraftToEditor } from '/src/lib/admin-editor-core.ts';
							import { createRichPostEditor } from '/src/lib/rich-editor.ts';

							const app = document.getElementById('admin-app');
							if (app) app.hidden = false;

							const editor = createRichPostEditor({
								element: document.getElementById('rich-editor'),
								placeholder: 'Write your article...',
								onUpdate: () => {},
								onSelectionChange: () => {},
								onSaveShortcut: () => {},
							});

							const els = {
								titleInput: document.getElementById('post-title'),
								descInput: document.getElementById('post-desc'),
								contentInput: document.getElementById('post-content'),
								titleMeter: document.getElementById('seo-meter-title'),
								descMeter: document.getElementById('seo-meter-desc'),
							};

							window.__loadDraft = (draft, lang) => {
								applyPostDraftToEditor(els, draft, lang, editor);
								return {
									title: els.titleInput.value,
									desc: els.descInput.value,
									textareaContent: els.contentInput.value,
									visualEditorText: document.querySelector('#rich-editor .ProseMirror')?.textContent?.trim() || '',
									markdownRoundtrip: editor.getMarkdown().trim(),
									seoTitleMeter: els.titleMeter?.textContent?.trim() || '',
									seoDescMeter: els.descMeter?.textContent?.trim() || '',
								};
							};
							window.__harnessReady = true;
						`);
					});
				},
			},
		],
	});

	await vite.listen();
	try {
		const addr = vite.httpServer.address();
		const baseUrl = `http://127.0.0.1:${addr.port}`;

		await withHeadlessBrowser(async ({ navigate, evaluate, exceptions }) => {
			await navigate(`${baseUrl}/__test-admin-editor`);

			// Wait for Vite module harness to finish mounting TipTap
			await evaluate(`new Promise((resolve, reject) => {
				const start = Date.now();
				const tick = () => {
					if (window.__harnessReady) return resolve(true);
					if (Date.now() - start > 10000) return reject(new Error('Harness timed out'));
					setTimeout(tick, 50);
				};
				tick();
			})`);

			assert.deepEqual(
				exceptions,
				[],
				`Unexpected JS errors mounting editor: ${exceptions.join('; ')}`,
			);

			const enResult = await evaluate(
				`window.__loadDraft(${JSON.stringify({
					title: 'Welcome to Living Between Systems',
					description:
						'Welcome to Living Between Systems: hands-on DevOps, Kubernetes, Talos Linux, Go services, and homelab architecture notes.',
					content:
						'## Why this blog exists\n\nHey, I am **Netrunner Dan**, documenting real-world Kubernetes, Talos Linux, and Go systems.',
				})}, 'en')`,
			);

			assert.equal(enResult.title, 'Welcome to Living Between Systems');
			assert.ok(
				enResult.textareaContent.includes('Netrunner Dan'),
				'Markdown textarea must contain post text',
			);
			assert.ok(
				enResult.visualEditorText.length > 40 &&
					enResult.visualEditorText.includes('Why this blog exists') &&
					enResult.visualEditorText.includes('Netrunner Dan'),
				`Visual TipTap editor MUST display editable post text, got: ${JSON.stringify(enResult.visualEditorText)}`,
			);
			assert.ok(
				enResult.markdownRoundtrip.includes('Netrunner Dan'),
				'TipTap getMarkdown() must preserve loaded post text',
			);
			assert.match(
				enResult.seoTitleMeter,
				/SEO Title: 49 chars/,
				'SEO title meter must compute with SITE_TITLE',
			);
			assert.match(
				enResult.seoDescMeter,
				/Meta Desc: 121 chars/,
				'SEO desc meter must compute cleanly',
			);

			// Switch to ES draft and assert Spanish text appears in the visual editor
			const esResult = await evaluate(
				`window.__loadDraft(${JSON.stringify({
					title: 'Bienvenido a Living Between Systems',
					description:
						'Bienvenido a Living Between Systems: guías prácticas de DevOps, Kubernetes, Talos Linux, Go y homelab con casos en vivo.',
					content:
						'## Sobre esta publicación\n\nHola, soy **Netrunner Dan**, compartiendo guías reales de Kubernetes y homelab.',
				})}, 'es')`,
			);

			assert.ok(
				esResult.visualEditorText.includes('Sobre esta publicación') &&
					esResult.visualEditorText.includes('guías reales de Kubernetes'),
				`Visual TipTap editor MUST display Spanish post text, got: ${JSON.stringify(esResult.visualEditorText)}`,
			);
			assert.deepEqual(
				exceptions,
				[],
				`Unexpected JS errors during post editing: ${exceptions.join('; ')}`,
			);
		});
	} finally {
		await vite.close();
	}
});
