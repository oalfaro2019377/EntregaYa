const pool = require('../config/db');

async function obtenerEntregas(req, res) {
  const { rutaId } = req.params;
  try {
    const result = await pool.query(
      `SELECT e.id, e.estado, e.observaciones, e.timestamp,
              p.id AS punto_id, p.nombre_punto, p.producto, p.orden
       FROM entregas e
       INNER JOIN puntos_entrega p ON e.punto_id = p.id
       WHERE p.ruta_id = $1
       ORDER BY p.orden`,
      [rutaId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error en obtenerEntregas:', err);
    res.status(500).json({ error: 'Error al obtener entregas' });
  }
}

async function eliminarEntregasRutas(req, res) {
  const { rutaId } = req.params;

    try {
      const result = await pool.query(
        `DELETE
           FROM entregas`
      );

      res.json({message: 'Registros Eliminados'});
    } catch (err) {
      console.error('Error en eliminarEntregas: ', err);
      res.status(500).json({error: 'Error al eliminar entregas'});
    }
}

module.exports = {
  obtenerEntregas,
  eliminarEntregasRutas
};