import { create } from 'zustand'
import { immer } from "zustand/middleware/immer";

export const useDatabases = create(immer((set) => ({
  currentDatabase: null,
  databases: [],
  setDatabases: (dbList) => set(state => {
    state.databases = dbList;
  }),
  setCurrentDatabase: (dbName) => set(state => {
    state.currentDatabase = dbName;
  })
})))

export const useTables = create(immer((set) => ({
  tables: [],
  currentTable: null,
  setTables: (tableList) => set(state => {
    state.tables = tableList;
  }),
  tableData: [],
  setTableData: (data) => set(state => {
    state.tableData = data;
  }),
  setCurrentTable: value => set(state => {
    state.currentTable = value
  })
})))

export const useFilter = create(immer(set => ({
  filterString: "",
  setFilterString: (value) => set(state => {
    state.filterString = value
  })
})))