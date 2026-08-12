import { useDatabases, useTables } from "../../store"

export default function TableList() {
  //store
  const currentDatabase = useDatabases((state) => state.currentDatabase);
  const tables = useTables((state) => state.tables);
  const setTableData = useTables((state) => state.setTableData);
  const setCurrentTable = useTables((state) => state.setCurrentTable);

  const handleTableChange = async (event) => {
    const tableName = event.target.value;
    const data = await window.api.getTableData(currentDatabase, tableName);
    console.log(data);
    setCurrentTable(tableName)
    setTableData(data);
  };

  return < div >
    <select onChange={handleTableChange}>
      {tables.map(item => <option value={item}>{item}</option>)}
    </select>
  </div>
}