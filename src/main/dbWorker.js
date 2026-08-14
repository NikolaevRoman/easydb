import { Client } from 'pg';

const getClient = (db) => new Client({
  host: 'localhost',
  user: 'postgres',
  password: 'postgres', // Replace with your actual password
  port: 5432,
  database: db,     // Must connect to an existing database first
});

export async function getDatabases() {
  // Connect to the default 'postgres' database to view the cluster catalog
  const client = getClient("postgres")

  try {
    await client.connect();

    // Query to fetch database names, excluding system/template databases
    // const query = `
    //   SELECT datname 
    //   FROM pg_database 
    //   WHERE datistemplate = false AND datname <> 'postgres';
    // `;
    const query = `
      SELECT datname 
      FROM pg_database 
      WHERE datistemplate = false;
    `;

    const res = await client.query(query);
    
    // Extract names into an array
    const dbList = res.rows.map(row => row.datname);
    console.log('Databases:', dbList);
    return dbList
  } catch (err) {
    console.error('Error executing query', err.stack);
  } finally {
    await client.end();
  }
}

export async function createDatabase(newDbName) {
  let result = false;
  // 1. Connect to the default 'postgres' database
  const client = getClient("postgres");

  try {
    await client.connect();

    // 2. Check if the database already exists
    const checkDbQuery = `SELECT 1 FROM pg_catalog.pg_database WHERE datname = $1`;
    const res = await client.query(checkDbQuery, [newDbName]);

    if (res.rowCount === 0) {
      // 3. Create the database if it does not exist
      // Note: Database names cannot be parameterized ($1), so safely inject it
      await client.query(`CREATE DATABASE "${newDbName}"`);
      console.log(`Database "${newDbName}" created successfully.`);
      result = true;
    } else {
      console.log(`Database "${newDbName}" already exists.`);
    }
  } catch (err) {
    console.error('Error creating database:', err.stack);
  } finally {
    // 4. Disconnect from the default database
    await client.end();
  }
  return result;
}

export async function getTablesList(db) {
  let tables = [];
  const client = getClient(db)
  try {
    await client.connect();

    // 2. Define the query for user-defined tables
    const query = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;

    // 3. Execute the query
    const res = await client.query(query);
    
    // 4. Extract table names into an array
    tables = res.rows.map(row => row.table_name);
    
    console.log('Tables in database:', tables);
  } catch (err) {
    console.error('Error executing query', err.stack);
  } finally {
    await client.end();
    return tables
  }
}

export async function getTableData(db, table) {
  let data = [];
  const client = getClient(db)

  try {
    await client.connect();

    const query = `SELECT *, ctid FROM ${table}`;
    const res = await client.query(query);

    data = res.rows;
  } catch (err) {
    console.error('Error executing query', err.stack);
  } finally {
    await client.end();
    return data;
  }
}

export async function updateTableData(db, table, data) {
  console.log(`Updating ${table} table...`)
  let ret = [];
  const client = getClient(db)

  try {
    await client.connect();

    const query = `
      UPDATE ${table} 
      SET ${data.column}='${data.value}'
      WHERE ctid='${data.ctid}'
    `;

    console.log("query", query)
    const res = await client.query(query);
    console.log("Query result")

    // data = res.rows;
    console.log(res)
  } catch (err) {
    console.error('Error executing query', err.stack);
  } finally {
    await client.end();
    return ret;
  }
}

export const baseConnectionString = "postgres://postgres:postgres@localhost:5432"