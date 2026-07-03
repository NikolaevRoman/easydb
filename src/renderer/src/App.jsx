import {useCallback, useState, useEffect} from "react"

function App() {

  const [dbList, setDbList] = useState([]);
  const [connectionString, setConnectionString] = useState("");

  const ipcHandle = () => window.electron.ipcRenderer.send('ping')

  const getDB = useCallback(async () => {
    const dbListUp = await window.api.getDatabases();
    console.log(dbListUp)
    setDbList(dbListUp)
  }, [])

  const getConnectionString = async () => {
    const result = await window.api.getConnectionString();
    console.log("Connection string", result)
    setConnectionString(result )
  }

  useEffect(() => {
    getDB()
    getConnectionString()
  }, [])

  return (
    <>
      <select>
        {dbList.map(item => <option value={item}>{item}</option>)}
      </select>
      <div>Current database connection string: {connectionString}</div>
    </>
  )
}

export default App
