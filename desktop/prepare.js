// Copia o ERP (index.html, composições, bibliotecas) para desktop/web e troca as fontes da internet por fontes locais.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), WEB = path.join(__dirname, 'web');
fs.rmSync(WEB, { recursive: true, force: true });
fs.mkdirSync(path.join(WEB, 'fonts'), { recursive: true });
for (const f of ['index.html', 'composicoes.json', 'icon-192.png', 'icon-512.png', 'manifest.json']) fs.copyFileSync(path.join(ROOT, f), path.join(WEB, f));
fs.cpSync(path.join(ROOT, 'lib'), path.join(WEB, 'lib'), { recursive: true });
fs.cpSync(path.join(ROOT, 'bases'), path.join(WEB, 'bases'), { recursive: true });
const fonts = [['Source Sans 3', 'source-sans-3', [400, 500, 600, 700]], ['Sora', 'sora', [600, 700]], ['Inter', 'inter', [400, 500, 600]]];
let css = '';
for (const [fam, pkg, ws] of fonts) for (const w of ws) for (const sub of ['latin', 'latin-ext']) {
  const fn = `${pkg}-${sub}-${w}-normal.woff2`, src = path.join(__dirname, 'node_modules/@fontsource', pkg, 'files', fn);
  if (!fs.existsSync(src)) continue;
  fs.copyFileSync(src, path.join(WEB, 'fonts', fn));
  css += `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(${fn}) format('woff2')}\n`;
}
fs.writeFileSync(path.join(WEB, 'fonts', 'fonts.css'), css);
let html = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/, '')
  .replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/, '<link href="fonts/fonts.css" rel="stylesheet">');
if (html.includes('fonts.googleapis.com/css2')) throw new Error('fontes do Google não foram trocadas');
fs.writeFileSync(path.join(WEB, 'index.html'), html);
console.log('web pronto:', fs.readdirSync(WEB).join(', '));
