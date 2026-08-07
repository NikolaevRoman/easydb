import { ipcMain } from "electron";
import { baseConnectionString, createDatabase, getDatabases, getTablesList } from "./dbWorker";

export const initIpcHandlers = () => {
  ipcMain.handle("getDB", async () => {
    const result = await getDatabases();
    return result;
  })

  ipcMain.handle("getBaseConnectionString", async () => {
    return baseConnectionString;
  })

  ipcMain.handle("createDb", async (event, name) => {
    console.log(event)
    const result = await createDatabase(name);
    return result;
  })

  ipcMain.handle("getDbTables", async (event, db) => {
    const result = await getTablesList(db);
    return result;
  })
}