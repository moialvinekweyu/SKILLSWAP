// Electron main process (ESM)
import electron from 'electron'
import path from 'node:path'

const { app, BrowserWindow, shell } = electron

const isDev = !!process.env.VITE_DEV_SERVER_URL
const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173'

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(process.cwd(), '.electron', 'preload.cjs'),
      contextIsolation: true,
    },
  })

  if (isDev) {
    win.loadURL(devUrl)
  } else {
    const indexPath = path.join(process.cwd(), 'dist', 'index.html')
    win.loadFile(indexPath)
  }

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
