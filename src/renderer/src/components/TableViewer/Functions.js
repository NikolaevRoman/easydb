import { useTables } from "../../store";

export const refreshTable = async (db, table) => {
  const data = await window.api.getTableData(db, table);
  console.log(data);
  return data;
}