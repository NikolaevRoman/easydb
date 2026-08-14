import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  getDatabases: () => ipcRenderer.invoke("getDB"),
  getConnectionString: () => ipcRenderer.invoke("getBaseConnectionString"),
  createDb: (name) => ipcRenderer.invoke("createDb", name),
  getDbTables: (db) => ipcRenderer.invoke("getDbTables", db),
  getTableData: (db, table) => ipcRenderer.invoke("getTableData", db, table),
  updateTableData: (db, table, data) => ipcRenderer.invoke("updateTableData", db, table, data),
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
