const pool = require('../config/db');

// Crear tabla si no existe
async function crearTablaEntregas() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS entregas (
      id SERIAL PRIMARY KEY,
      punto_id INT NOT NULL,
      estado VARCHAR(20) NOT NULL,
      timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
      observaciones TEXT,
      CONSTRAINT fk_entregas_puntos FOREIGN KEY (punto_id) REFERENCES puntos_entrega(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_entregas_punto ON entregas(punto_id);
  `);
}

module.exports = { crearTablaEntregas };
