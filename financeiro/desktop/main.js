// AGX Financeiro: programa de computador (Electron)
const { app, BrowserWindow, dialog, shell, Menu, protocol, net, session } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
let atualizador = null; try { atualizador = require('electron-updater').autoUpdater; } catch { }
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setAppUserModelId('br.eng.agx.financeiro');
const WEB = path.join(__dirname, 'web'); let win = null, manual = false;

function externo(url) { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); }
function janela() {
  win = new BrowserWindow({ width: 1360, height: 880, minWidth: 420, minHeight: 560, show: false, title: 'AGX Financeiro', icon: path.join(__dirname, 'build', 'icon.png'), backgroundColor: '#0b1626', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false } });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL('app://financeiro/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { externo(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://financeiro/')) { e.preventDefault(); externo(url); } });
  win.on('closed', () => { win = null; });
}
function procurar(m) { manual = m; if (atualizador && app.isPackaged) atualizador.checkForUpdates().catch(() => { if (m) dialog.showMessageBox(win, { message: 'Não foi possível procurar atualizações agora. Confira a internet.' }); }); }
function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Arquivo', submenu: [{ label: 'Sair', role: 'quit' }] },
    { label: 'Editar', submenu: [{ label: 'Desfazer', role: 'undo' }, { label: 'Refazer', role: 'redo' }, { type: 'separator' }, { label: 'Recortar', role: 'cut' }, { label: 'Copiar', role: 'copy' }, { label: 'Colar', role: 'paste' }, { label: 'Selecionar tudo', role: 'selectAll' }] },
    { label: 'Exibir', submenu: [{ label: 'Recarregar', role: 'reload', accelerator: 'F5' }, { type: 'separator' }, { label: 'Aumentar', role: 'zoomIn', accelerator: 'CmdOrCtrl+=' }, { label: 'Diminuir', role: 'zoomOut' }, { label: 'Tamanho normal', role: 'resetZoom' }, { label: 'Tela cheia', role: 'togglefullscreen' }] },
    { label: 'Ajuda', submenu: [{ label: 'Verificar atualizações', click: () => procurar(true) }, { label: 'Sobre', click: () => dialog.showMessageBox(win, { type: 'info', title: 'AGX Financeiro', message: 'AGX Financeiro', detail: 'Versão ' + app.getVersion() }) }] }
  ]));
}
function atualizar() {
  if (!atualizador) return; atualizador.autoDownload = true; atualizador.autoInstallOnAppQuit = true; atualizador.on('error', () => { });
  atualizador.on('update-not-available', () => { if (manual) dialog.showMessageBox(win, { type: 'info', message: 'Você já está com a versão mais nova (' + app.getVersion() + ').' }); });
  atualizador.on('update-downloaded', async i => { const r = await dialog.showMessageBox(win, { type: 'info', title: 'Atualização', buttons: ['Reiniciar e atualizar', 'Depois'], defaultId: 0, cancelId: 1, message: `A versão ${i.version} está pronta.`, detail: 'Seus dados não são alterados.' }); if (r.response === 0) atualizador.quitAndInstall(true, true); });
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('app', q => { let p = decodeURIComponent(new URL(q.url).pathname); if (p === '/') p = '/index.html'; const f = path.normalize(path.join(WEB, p)); return f.startsWith(WEB + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 403 }); });
    session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(['notifications', 'persistent-storage', 'clipboard-sanitized-write'].includes(p)));
    session.defaultSession.on('will-download', (e, i) => i.setSaveDialogOptions({ defaultPath: path.join(app.getPath('documents'), i.getFilename()) }));
    menu(); atualizar(); janela(); setTimeout(() => procurar(false), 8000);
  });
  app.on('window-all-closed', () => app.quit());
}
