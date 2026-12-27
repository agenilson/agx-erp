// Copia o sistema para desktop/web, que vai dentro do programa do Windows.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), W = path.join(__dirname, 'web');
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W);
for (const f of ['index.html', 'app.css', 'core.js', 'demo.js', 'nuvem.js', 'store.js', 'ui.js', 'telas.js', 'acoes.js', 'manifest.json', 'icone-192.png', 'icone-512.png', 'lib', 'fontes']) fs.cpSync(path.join(R, f), path.join(W, f), { recursive: true });
