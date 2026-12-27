// O AGX Financeiro mudou para /agx-financeiro/. Este arquivo só desliga a versão antiga nos aparelhos.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll({ type: 'window' })).then(l => l.forEach(c => c.navigate('https://agenilson.github.io/agx-financeiro/').catch(() => {})))));
