const pool = require('../config/db');

// Crear tabla si no existe
async function crearTablaPuntosEntrega() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS puntos_entrega (
      id SERIAL PRIMARY KEY,
      ruta_id INT NOT NULL,
      nombre_punto VARCHAR(120) NOT NULL,
      direccion TEXT,
      latitud DECIMAL(9,6) NOT NULL,
      longitud DECIMAL(9,6) NOT NULL,
      producto VARCHAR(120) NOT NULL,
      orden INT NOT NULL,
      qr_code VARCHAR(200) UNIQUE,
      creado_en TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT fk_puntos_rutas FOREIGN KEY (ruta_id) REFERENCES rutas(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_puntos_ruta_orden ON puntos_entrega(ruta_id, orden);
  `);
}

module.exports = { crearTablaPuntosEntrega };
