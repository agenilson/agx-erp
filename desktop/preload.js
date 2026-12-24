// Ponte segura entre o ERP (página) e o computador (arquivos .agx)
const { contextBridge, ipcRenderer } = require('electron');
const inv = (ch, ...a) => ipcRenderer.invoke(ch, ...a);

contextBridge.exposeInMainWorld('agxDesk', {
  version: () => inv('version'),
  getFolder: () => inv('getFolder'),
  isDir: p => inv('isDir', p),
  chooseFolder: def => inv('chooseFolder', def),
  list: dir => inv('list', dir),
  exists: p => inv('exists', p),
  read: p => inv('read', p),
  readBytes: p => inv('readBytes', p),
  write: (p, text) => inv('write', p, text),
  trash: p => inv('trash', p),
  readCad: () => inv('readCad'),
  writeCad: text => inv('writeCad', text),
  readData: n => inv('readData', n),
  writeData: (n, text) => inv('writeData', n, text),
  openDialog: def => inv('openDialog', def),
  saveDialog: def => inv('saveDialog', def),
  printPdf: (name, bytes) => inv('printPdf', name, bytes),
  showFolder: p => inv('showFolder', p),
  showFile: p => inv('showFile', p),
  pendingOpen: () => inv('pendingOpen'),
  checkUpdate: () => inv('checkUpdate'),
  installUpdate: () => inv('installUpdate'),
  flushed: () => ipcRenderer.send('flushed'),
  on: (ch, cb) => {
    if (!['menu', 'open-file', 'flush', 'update'].includes(ch)) return;
    ipcRenderer.on(ch, (e, ...a) => cb(...a));
  }
});
