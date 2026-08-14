import React, { useEffect } from "react";
import { useDatabases, useTables } from "../../store"
import { refreshTable } from "../TableViewer/Functions";

export default function TableList() {
  //store
  const currentDatabase = useDatabases((state) => state.currentDatabase);
  const tables = useTables((state) => state.tables);
  const setTableData = useTables((state) => state.setTableData);
  const setCurrentTable = useTables((state) => state.setCurrentTable);

  const handleTableChange = async (event) => {
    const tableName = event.target.value;
    const tableData = await refreshTable(currentDatabase, tableName);
    setCurrentTable(tableName)
    setTableData(tableData);
  };

  const loadTableData = async (tableName) => {
    const tableData = await refreshTable(currentDatabase, tableName);
    setCurrentTable(tableName)
    setTableData(tableData);
  }

  useEffect(() => {
    if (tables.length > 0) {
      loadTableData(tables[0])
    }
  }, [tables])

  return < div >
    <select onChange={handleTableChange}>
      {tables.map(item => <option value={item}>{item}</option>)}
    </select>
  </div>
}