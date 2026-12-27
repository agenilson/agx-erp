// Só avisa a página que ela está no programa do computador.
require('electron').contextBridge.exposeInMainWorld('agxDesk', { windows: true });
