const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  db: {
    load: () => ipcRenderer.invoke('db:load'),
    save: (data) => ipcRenderer.invoke('db:save', data)
  },
  translate: (text, langpair, provider) =>
    ipcRenderer.invoke('translate', { text, langpair, provider }),
  dictionary: (word) => ipcRenderer.invoke('dictionary', { word }),
  aiChat: (payload) => ipcRenderer.invoke('ai:chat', payload),
  win: {
    minimize: () => ipcRenderer.invoke('win:minimize'),
    close: () => ipcRenderer.invoke('win:close'),
    toggleFullscreen: () => ipcRenderer.invoke('win:toggleFullscreen'),
    setFullscreen: (on) => ipcRenderer.invoke('win:setFullscreen', on),
    isFullscreen: () => ipcRenderer.invoke('win:isFullscreen'),
    setZoom: (factor) => ipcRenderer.invoke('win:setZoom', factor)
  },
  app: {
    setLoginItem: (open) => ipcRenderer.invoke('app:setLoginItem', open),
    getLoginItem: () => ipcRenderer.invoke('app:getLoginItem'),
    openExternal: (url) => ipcRenderer.invoke('app:openExternal', url)
  }
});
