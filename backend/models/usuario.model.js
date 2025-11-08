const pool = require('../config/db');
const bcrypt = require('bcrypt');

// Crear tabla si no existe
async function crearTablaUsuarios() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      email VARCHAR(120) UNIQUE NOT NULL,
      password_hash VARCHAR(200) NOT NULL,
      rol VARCHAR(30) DEFAULT 'repartidor',
      creado_en TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
  `);

  const result = await pool.query('SELECT COUNT(*) FROM usuarios');
  if (parseInt(result.rows[0].count, 10) === 0) {
    const hashedPassword = await bcrypt.hash('123456', 10);
    await pool.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol)
       VALUES ($1, $2, $3, $4)`,
      ['Oscar Alfaro', 'oscar@demo.com', hashedPassword, 'repartidor']
    );
    console.log('Usuario inicial creado ✅');
  } else {
    console.log('Ya existen usuarios, no se crea usuario inicial');
  }
}

module.exports = { crearTablaUsuarios };
