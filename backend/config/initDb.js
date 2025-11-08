// backend/config/initDb.js
const { Client } = require('pg');

async function ensureDatabase() {
  // Conexión a la base de datos "postgres" (siempre existe)
  const client = new Client({
    user: 'postgres',        // tu usuario real
    host: 'localhost',
    database: 'postgres',    // base de datos por defecto
    password: 'Gat_kara12',
    port: 5432,
  });

  const dbName = 'entregaya'; // la base de datos que quieres usar

  try {
    await client.connect();

    // Verificar si existe
    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (res.rowCount === 0) {
      // No existe → crearla
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`Base de datos "${dbName}" creada`);
    } else {
      console.log(`La base de datos "${dbName}" ya existe`);
    }
  } catch (err) {
    console.error("Error validando/creando la base de datos:", err);
  } finally {
    await client.end();
  }
}

module.exports = ensureDatabase;
