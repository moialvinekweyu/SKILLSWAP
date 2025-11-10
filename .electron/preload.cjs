// Minimal preload (no nodeIntegration)
const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  // reserved for future native integrations
})
