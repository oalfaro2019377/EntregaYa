const pool = require('../config/db');

// Crear tabla si no existe
async function crearTablaRutas() {
   await pool.query(`
    CREATE TABLE IF NOT EXISTS rutas (
      id SERIAL PRIMARY KEY,
      usuario_id INT NOT NULL,
      fecha DATE NOT NULL,
      estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
      creado_en TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT fk_rutas_usuarios FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_rutas_usuario_fecha ON rutas(usuario_id, fecha);
  `);
}

module.exports = { crearTablaRutas };
