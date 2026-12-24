// ERP AGX — programa de computador (Electron)
// Cada obra é um arquivo .agx na pasta escolhida pelo usuário.
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, protocol, net, session } = require('electron');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const { pathToFileURL } = require('url');

let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { autoUpdater = null; }

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);

const WEB = path.join(__dirname, 'web');
const userFile = n => path.join(app.getPath('userData'), n);
let win = null;
let pending = null;
let closing = false;
let manualCheck = false;

// ---------- configuração do programa (pasta dos orçamentos) ----------
function readCfg() { try { return JSON.parse(fs.readFileSync(userFile('config.json'), 'utf8')); } catch (e) { return {}; } }
function writeCfg(c) { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(userFile('config.json'), JSON.stringify(c, null, 2)); }

// grava sem risco de deixar o arquivo pela metade
async function writeAtomic(p, text) {
  const tmp = p + '.salvando';
  await fsp.writeFile(tmp, text, 'utf8');
  await fsp.rename(tmp, p);
}

function fileArg(argv) {
  return (argv || []).slice(1).find(a => /\.agx$/i.test(a) && fs.existsSync(a)) || null;
}

// ---------- uma janela só: abrir um .agx com dois cliques manda para a janela aberta ----------
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (e, argv) => {
    const f = fileArg(argv);
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
      if (f) win.webContents.send('open-file', f);
    }
  });
}
pending = fileArg(process.argv);
app.on('open-file', (e, p) => { e.preventDefault(); if (win) win.webContents.send('open-file', p); else pending = p; });

function send(ch, ...a) { if (win && !win.isDestroyed()) win.webContents.send(ch, ...a); }

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600, show: false,
    title: 'ERP AGX',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#F8FAFD',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL('app://erp/index.html');

  // links externos abrem no navegador padrão
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:|^mailto:|^tel:/i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  // antes de fechar, termina de gravar os arquivos
  win.on('close', e => {
    if (closing) return;
    e.preventDefault();
    send('flush');
    setTimeout(() => { closing = true; if (win && !win.isDestroyed()) win.close(); }, 5000);
  });
  win.on('closed', () => { win = null; });
}

ipcMain.on('flushed', () => { closing = true; if (win && !win.isDestroyed()) win.close(); });

// ---------- menu em português ----------
function buildMenu() {
  const m = a => () => send('menu', a);
  const tpl = [
    { label: 'Arquivo', submenu: [
      { label: 'Nova obra', accelerator: 'CmdOrCtrl+N', click: m('novo') },
      { label: 'Abrir…', accelerator: 'CmdOrCtrl+O', click: m('abrir') },
      { label: 'Salvar', accelerator: 'CmdOrCtrl+S', click: m('salvar') },
      { label: 'Salvar como…', accelerator: 'CmdOrCtrl+Shift+S', click: m('salvarComo') },
      { type: 'separator' },
      { label: 'Imprimir…', accelerator: 'CmdOrCtrl+P', click: m('imprimir') },
      { label: 'Abrir a pasta dos orçamentos', click: m('pasta') },
      { label: 'Configurações', click: m('config') },
      { type: 'separator' },
      { label: 'Sair', accelerator: 'Alt+F4', role: 'quit' }
    ]},
    { label: 'Editar', submenu: [
      { label: 'Desfazer', role: 'undo' }, { label: 'Refazer', role: 'redo' }, { type: 'separator' },
      { label: 'Recortar', role: 'cut' }, { label: 'Copiar', role: 'copy' }, { label: 'Colar', role: 'paste' },
      { label: 'Selecionar tudo', role: 'selectAll' }
    ]},
    { label: 'Exibir', submenu: [
      { label: 'Recarregar', accelerator: 'F5', click: () => { if (win) win.webContents.reload(); } },
      { type: 'separator' },
      { label: 'Aumentar', role: 'zoomIn', accelerator: 'CmdOrCtrl+=' },
      { label: 'Diminuir', role: 'zoomOut' },
      { label: 'Tamanho normal', role: 'resetZoom' },
      { type: 'separator' },
      { label: 'Tela cheia', role: 'togglefullscreen' },
      { label: 'Ferramentas do desenvolvedor', role: 'toggleDevTools', accelerator: 'CmdOrCtrl+Shift+I' }
    ]},
    { label: 'Ajuda', submenu: [
      { label: 'Verificar atualizações', click: () => checkUpdate(true) },
      { label: 'Sobre o ERP AGX', click: () => dialog.showMessageBox(win, { type: 'info', title: 'ERP AGX', message: 'ERP AGX Engenharia', detail: 'Versão ' + app.getVersion() + '\nOrçamentos e gestão de obras.\nCada obra é salva como arquivo .agx na pasta escolhida.' }) }
    ]}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

// ---------- atualização automática (GitHub Releases) ----------
function checkUpdate(manual) {
  manualCheck = !!manual;
  if (!autoUpdater || !app.isPackaged) { send('update', 'Atualização automática só funciona no programa instalado'); return; }
  if (process.platform === 'linux' && !process.env.APPIMAGE) { send('update', 'Nesta instalação (.deb), atualize baixando a versão nova no GitHub'); return; }
  autoUpdater.checkForUpdates().catch(() => send('update', 'Sem internet: não foi possível procurar atualizações'));
}
function setupUpdater() {
  if (!autoUpdater) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => send('update', 'Procurando atualizações…'));
  autoUpdater.on('update-available', i => send('update', 'Versão ' + i.version + ' encontrada: baixando…'));
  autoUpdater.on('update-not-available', () => {
    send('update', 'Você já está com a versão mais nova');
    if (manualCheck) dialog.showMessageBox(win, { type: 'info', title: 'ERP AGX', message: 'Você já está com a versão mais nova (' + app.getVersion() + ').' });
  });
  autoUpdater.on('download-progress', p => send('update', 'Baixando atualização: ' + Math.round(p.percent || 0) + '%'));
  autoUpdater.on('error', () => send('update', 'Sem internet ou GitHub fora do ar: atualização fica para depois'));
  autoUpdater.on('update-downloaded', async i => {
    send('update', 'Atualização ' + i.version + ' pronta: reinicie para instalar');
    const r = await dialog.showMessageBox(win, {
      type: 'info', buttons: ['Reiniciar e atualizar', 'Depois'], defaultId: 0, cancelId: 1,
      title: 'Atualização do ERP AGX', message: 'A versão ' + i.version + ' do ERP AGX está pronta.',
      detail: 'Seus orçamentos não são alterados. Se escolher "Depois", ela é instalada quando você fechar o programa.'
    });
    if (r.response === 0) installUpdate();
  });
}
function installUpdate() {
  closing = true;
  send('flush');
  setTimeout(() => autoUpdater && autoUpdater.quitAndInstall(true, true), 1500);
}

// ---------- funções chamadas pelo ERP ----------
const okExt = p => /\.(agx|json)$/i.test(p);
ipcMain.handle('version', () => app.getVersion());
ipcMain.handle('getFolder', () => readCfg().folder || '');
ipcMain.handle('isDir', async (e, p) => { try { return (await fsp.stat(p)).isDirectory(); } catch (x) { return false; } });
ipcMain.handle('chooseFolder', async (e, def) => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Pasta dos orçamentos', buttonLabel: 'Usar esta pasta',
    defaultPath: def || app.getPath('documents'),
    properties: ['openDirectory', 'createDirectory', 'promptToCreate']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  const p = r.filePaths[0];
  await fsp.mkdir(p, { recursive: true });
  const c = readCfg(); c.folder = p; writeCfg(c);
  return p;
});
ipcMain.handle('list', async (e, dir) => {
  const out = [];
  for (const d of await fsp.readdir(dir, { withFileTypes: true })) {
    if (d.isFile() && /\.agx$/i.test(d.name)) out.push({ name: d.name, path: path.join(dir, d.name) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
});
ipcMain.handle('exists', (e, p) => fs.existsSync(p));
ipcMain.handle('read', (e, p) => fsp.readFile(p, 'utf8'));
ipcMain.handle('readBytes', async (e, p) => new Uint8Array(await fsp.readFile(p)));
ipcMain.handle('write', async (e, p, text) => {
  if (!okExt(p)) throw new Error('Tipo de arquivo não permitido');
  await fsp.mkdir(path.dirname(p), { recursive: true });
  await writeAtomic(p, text);
  return true;
});
ipcMain.handle('trash', async (e, p) => {
  if (!/\.agx$/i.test(p) || !fs.existsSync(p)) return false;
  const dir = path.join(path.dirname(p), '_Excluidas');
  await fsp.mkdir(dir, { recursive: true });
  let dest = path.join(dir, path.basename(p)), i = 2;
  while (fs.existsSync(dest)) dest = path.join(dir, path.basename(p, '.agx') + ' (' + (i++) + ').agx');
  await fsp.rename(p, dest);
  return dest;
});
ipcMain.handle('readCad', async () => { try { return await fsp.readFile(userFile('cadastros.json'), 'utf8'); } catch (x) { return ''; } });
ipcMain.handle('writeCad', async (e, text) => {
  const f = userFile('cadastros.json');
  try { if (fs.existsSync(f)) await fsp.copyFile(f, userFile('cadastros.anterior.json')); } catch (x) {}
  await writeAtomic(f, text);
  return true;
});
ipcMain.handle('readData', async (e, n) => {
  if (!/^base-[A-Z]+\.json$/.test(n)) return '';
  try { return await fsp.readFile(userFile(n), 'utf8'); } catch (x) { return ''; }
});
ipcMain.handle('writeData', async (e, n, text) => {
  if (!/^base-[A-Z]+\.json$/.test(n)) throw new Error('nome inválido');
  if (!text) { try { await fsp.unlink(userFile(n)); } catch (x) {} return true; }
  await writeAtomic(userFile(n), text); return true;
});
ipcMain.handle('openDialog', async (e, def) => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Abrir obra', defaultPath: def || app.getPath('documents'), properties: ['openFile'],
    filters: [{ name: 'Obra do ERP AGX', extensions: ['agx', 'json', 'pdf'] }]
  });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('saveDialog', async (e, def) => {
  const r = await dialog.showSaveDialog(win, {
    title: 'Salvar obra como', defaultPath: def, filters: [{ name: 'Obra do ERP AGX', extensions: ['agx'] }]
  });
  if (r.canceled || !r.filePath) return null;
  return /\.agx$/i.test(r.filePath) ? r.filePath : r.filePath + '.agx';
});
// impressão: grava o PDF em uma pasta temporária e abre no leitor de PDF do computador
ipcMain.handle('printPdf', async (e, name, bytes) => {
  try {
    const dir = path.join(app.getPath('temp'), 'ERP-AGX-Impressao');
    await fsp.mkdir(dir, { recursive: true });
    for (const n of await fsp.readdir(dir)) await fsp.unlink(path.join(dir, n)).catch(() => {}); // limpa as impressões anteriores que não estiverem abertas
    const base = path.basename(String(name || 'Impressao')).replace(/\.pdf$/i, '').replace(/[^\w .-]/g, '').slice(0, 100).trim() || 'Impressao';
    let p = path.join(dir, base + '.pdf'), i = 2;
    while (fs.existsSync(p)) p = path.join(dir, base + ' ' + (i++) + '.pdf');
    await fsp.writeFile(p, Buffer.from(bytes));
    return !(await shell.openPath(p));
  } catch (x) { return false; }
});
ipcMain.handle('showFolder', (e, p) => shell.openPath(p));
ipcMain.handle('showFile', (e, p) => shell.showItemInFolder(p));
ipcMain.handle('pendingOpen', () => { const p = pending; pending = null; return p; });
ipcMain.handle('checkUpdate', () => checkUpdate(true));
ipcMain.handle('installUpdate', () => installUpdate());

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (!p || p === '/') p = '/index.html';
    const f = path.normalize(path.join(WEB, p));
    if (!f.startsWith(WEB)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(f).toString());
  });
  // downloads (PDF, Excel): pergunta onde salvar, começando em Documentos
  session.defaultSession.on('will-download', (e, item) => {
    item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('documents'), item.getFilename()) });
  });
  buildMenu();
  setupUpdater();
  createWindow();
  if (app.isPackaged) setTimeout(() => checkUpdate(false), 8000);
});

app.on('window-all-closed', () => app.quit());
