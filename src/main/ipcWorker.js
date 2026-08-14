import { ipcMain } from "electron";
import { baseConnectionString, createDatabase, getDatabases, getTableData, getTablesList, updateTableData } from "./dbWorker";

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

  ipcMain.handle("getTableData", async (event, db, table) => {
    const result = await getTableData(db, table);
    return result;
  })

  ipcMain.handle("updateTableData", async (event, db, table, data) => {
    const result = await updateTableData(db, table, data);
    return result;
  })
}