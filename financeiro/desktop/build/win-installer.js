// Gera dist/AGX-Financeiro-Setup-<versão>.exe com o NSIS (sem Wine) e o latest.yml da atualização automática.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const D = __dirname, P = path.join(D, '..'), ver = require(path.join(P, 'package.json')).version;
// usa o makensis instalado no sistema (apt install nsis) ou o que o electron-builder baixou
const cache = path.join(process.env.HOME || '', '.cache/electron-builder/nsis-3.0.4.1');
const N = fs.existsSync(cache) ? fs.readdirSync(cache).map(x => path.join(cache, x)).find(x => fs.statSync(x).isDirectory()) : null;
const sys = (() => { try { return execFileSync('which', ['makensis']).toString().trim(); } catch (e) { return ''; } })();
const name = `AGX-Financeiro-Setup-${ver}.exe`, out = path.join(P, 'dist', name), src = path.join(P, 'dist', 'win-unpacked');
if (!fs.existsSync(path.join(src, 'AGX Financeiro.exe'))) throw new Error('rode antes: electron-builder --win --dir');
fs.writeFileSync(path.join(src, 'resources', 'app-update.yml'), 'owner: agenilson\nrepo: agx-financeiro\nprovider: github\nupdaterCacheDirName: agx-financeiro-updater\n');
const args = ['-V2', `-DVERSION=${ver}`, `-DOUT=${out}`, `-DSRC=${src}`, path.join(D, 'installer.nsi')];
if (sys) execFileSync(sys, args, { stdio: 'inherit', cwd: D });
else { fs.chmodSync(path.join(N, 'linux', 'makensis'), 0o755); execFileSync(path.join(N, 'linux', 'makensis'), args, { stdio: 'inherit', env: { ...process.env, NSISDIR: N }, cwd: D }); }
const buf = fs.readFileSync(out), sha = crypto.createHash('sha512').update(buf).digest('base64');
fs.writeFileSync(path.join(P, 'dist', 'latest.yml'), `version: ${ver}\nfiles:\n  - url: ${name}\n    sha512: ${sha}\n    size: ${buf.length}\npath: ${name}\nsha512: ${sha}\nreleaseDate: '${new Date().toISOString()}'\n`);
console.log('pronto:', name, (buf.length / 1048576).toFixed(1) + ' MB');
