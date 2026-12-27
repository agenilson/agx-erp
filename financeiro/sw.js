// AGX Financeiro: guarda o aplicativo no aparelho para abrir sem internet.
const CACHE = 'agx-financeiro-v1.0.0';
const ARQ = ['./', 'index.html', 'app.css', 'core.js', 'demo.js', 'nuvem.js', 'store.js', 'ui.js', 'telas.js', 'acoes.js', 'manifest.json', 'icone-192.png', 'icone-512.png', 'fontes/fontes.css', ...[400, 600, 700].flatMap(p => ['latin', 'latin-ext'].map(s => `fontes/inter-${s}-${p}-normal.woff2`)), 'lib/jspdf.umd.min.js', 'lib/jspdf.plugin.autotable.min.js', 'lib/xlsx.full.min.js', 'lib/qrcode.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('agx-financeiro-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Outro aplicativo do mesmo endereço pode apagar esta cópia. Ao abrir o sistema, o que faltar é guardado de novo.
self.addEventListener('message', e => { if (e.data === 'conferir') e.waitUntil(caches.open(CACHE).then(async c => { for (const u of ARQ) if (!await c.match(u)) await c.add(u); }).catch(() => { })); });
// Só arquivos do próprio aplicativo. Todos vêm da mesma versão guardada, para nunca misturar versões.
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(CACHE).then(x => x.put(e.request, c)).catch(() => { }); } return n; }))); });
