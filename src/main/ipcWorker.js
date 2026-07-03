import { ipcMain } from "electron";
import { baseConnectionString, getDatabases } from "./dbWorker";

export const initIpcHandlers = () => {
  ipcMain.handle("getDB", async () => {
    const result = await getDatabases();
    return result;
  })

  ipcMain.handle("getBaseConnectionString", async () => {
    return baseConnectionString;
  })
}