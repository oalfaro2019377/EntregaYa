const { parse } = require('dotenv');
const pool = require('../config/db');

async function generarReporte(req, res) {
  const { rutaId } = req.params;
  try {
    const puntosResult = await pool.query(
      `SELECT COUNT(*)
         FROM puntos_entrega
        WHERE ruta_id = $1`,
        [rutaId]
    );

    const totalPuntos = parseInt(puntosResult.rows[0].count, 10);

    const result = await pool.query(`
      SELECT p.nombre_punto,
             p.direccion,
             p.producto,
             e.estado,
             e.timestamp,
             e.observaciones
        FROM puntos_entrega p
             INNER JOIN entregas e ON e.punto_id = p.id
       WHERE p.ruta_id=$1
       ORDER BY p.orden
    `, [rutaId]);

    const exitosas = result.rows.filter(r => r.estado === 'exitosa').length;
    const fallidas = result.rows.filter(r => r.estado === 'fallida').length;

    if((exitosas + fallidas) < totalPuntos){
      return res.status(400).json({
        error: 'No se puede generar el reporte, aún hay puntos de entrega sin registrar'
      })
    }

    res.json({
      resumen: { total: result.rows.length, exitosas, fallidas },
      detalle: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al generar reporte' });
  }
}

module.exports = {
  generarReporte
};
