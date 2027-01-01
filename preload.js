const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window:minimize'),
  pin: () => ipcRenderer.send('window:pin'),
  close: () => ipcRenderer.send('window:close'),
  side: (open) => ipcRenderer.invoke('window:side', open),
});

contextBridge.exposeInMainWorld('github', {
  repos: () => ipcRenderer.invoke('github:repos'),
  open: (url) => ipcRenderer.send('github:open', url),
});
