import {useCallback, useState, useEffect} from "react"
import DbAddDialog from "./components/DbAddDialog";
import Header from "./components/Header";
import { useDatabases, useTables } from "./store";
import TableList from "./components/TableList";
import { TableViewer } from "./components/TableViewer";

function App() {
  //states
  // const [dbList, setDbList] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [connectionString, setConnectionString] = useState("");

  //store
  const dbList = useDatabases((state) => state.databases);
  const setDatabases = useDatabases((state) => state.setDatabases);
  const setCurrentDatabase = useDatabases((state) => state.setCurrentDatabase);
  const tables = useTables((state) => state.tables);
  const setTables = useTables((state) => state.setTables);
  const tableData = useTables(state => state.tableData)

  const ipcHandle = () => window.electron.ipcRenderer.send('ping')

  const getDB = useCallback(async () => {
    const dbListUp = await window.api.getDatabases() ?? [];
    console.log(dbListUp)
    setDatabases(dbListUp)
  }, [])

  const getConnectionString = async () => {
    const result = await window.api.getConnectionString();
    console.log("Connection string", result)
    setConnectionString(result)
  }

  const handleDbCreation = () => {
    setShowAddDialog(prev => !prev)
  }

  const handleDbSelection = async (event) => {
    console.log(event)
    setCurrentDatabase(event.target.value);
    updateTableList(event.target.value)
  }

  const updateTableList = async (db) => {
    const result = await window.api.getDbTables(db);
    console.log(result)
    setTables(result)
  }

  useEffect(() => {
    getDB()
    getConnectionString()
  }, [])

  useEffect(() => {
    if (dbList.length > 0) {
      setCurrentDatabase(dbList[0]);
      updateTableList(dbList[0])
    }
  }, [dbList])

  return (
    <div className="wrapper">
    {/* <Header>
      <button onClick={handleDbCreation}>Добавить базу</button>
    </Header> */}
      <select onChange={handleDbSelection}>
        {dbList.map(item => <option value={item}>{item}</option>)}
      </select>
      <div>Current database connection string: {connectionString}</div>
      {showAddDialog && <DbAddDialog setShowAddDialog={setShowAddDialog} getDB={getDB} />}
      <TableList />
      <TableViewer/>
    </div>
  )
}

export default App
