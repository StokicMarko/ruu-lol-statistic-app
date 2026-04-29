const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ruu', {
  getConfig: () => ipcRenderer.invoke('ruu:get-config'),
});
