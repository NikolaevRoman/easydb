import { Client } from 'pg';

export async function getDatabases() {
  // Connect to the default 'postgres' database to view the cluster catalog
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    password: 'postgres',
    database: 'postgres', 
    port: 5432,
  });

  try {
    await client.connect();

    // Query to fetch database names, excluding system/template databases
    const query = `
      SELECT datname 
      FROM pg_database 
      WHERE datistemplate = false AND datname <> 'postgres';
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

export const baseConnectionString = "postgres://postgres:postgres@localhost:5432"