const pool = require('../config/db');

async function agregarPuntos(req, res) {
  const { ruta_id, puntos } = req.body;

  if (!Array.isArray(puntos) || puntos.length < 4) {
    return res.status(400).json({ error: 'Debes enviar al menos 4 puntos de entrega' });
  }

  try {
    // Verificar que la ruta exista
    const ruta = await pool.query('SELECT * FROM rutas WHERE id=$1', [ruta_id]);
    if (ruta.rowCount === 0) {
      return res.status(404).json({ error: 'Ruta no encontrada' });
    }

    // Insertar puntos
    const inserted = [];
    for (const p of puntos) {
      const result = await pool.query(
        `INSERT INTO puntos_entrega 
          (ruta_id, nombre_punto, direccion, latitud, longitud, producto, orden, qr_code)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         RETURNING *`,
        [
          ruta_id,
          p.nombre_punto,
          p.direccion,
          p.latitud,
          p.longitud,
          p.producto,
          p.orden,
          p.qr_code
        ]
      );
      inserted.push(result.rows[0]);
    }

    res.json({ mensaje: 'Puntos agregados correctamente', puntos: inserted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al agregar puntos de entrega' });
  }
}

async function obtenerPuntosPorRuta(req, res) {
  const { rutaId } = req.params;
  try {
    const result = await pool.query(
      `SELECT p.id, p.nombre_punto, p.direccion, p.latitud, p.longitud, p.orden,
              e.estado AS entrega_estado
       FROM puntos_entrega p
       LEFT JOIN entregas e ON e.punto_id = p.id
       WHERE p.ruta_id=$1
       ORDER BY p.orden`,
      [rutaId]
    );
    res.json({ puntos: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener puntos' });
  }
}


async function obtenerPuntos(req, res) {
  try {
    const result = await pool.query(
      'SELECT * FROM puntos_entrega ORDER BY orden',
      [rutaId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener puntos', err });
  }
}

async function confirmarEntrega(req, res) {
  const { puntoId } = req.params;
  const { estado, observaciones } = req.body;
  try {
    const exist = await pool.query(
      `SELECT *
         FROM entregas
        WHERE punto_id = $1`,
        [puntoId]
    )
    console.log(exist.rows.length);
    if(exist.rows.length === 0){
      const result = await pool.query(
                                      'INSERT INTO entregas (punto_id, estado, observaciones) VALUES ($1, $2, $3) RETURNING *',
                                      [puntoId, estado, observaciones]
      );
      res.json(result.rows[0]);
    }
    else{
      res.json({message: 'Entrega ya registrada'});
    }
  } catch (err) {
    res.status(500).json({ error: 'Error al confirmar entrega', err });
  }
}

async function listarRutas(req, res) {
  try {
    const result = await pool.query(`
      SELECT r.id, r.usuario_id, u.nombre AS nombre_usuario, r.fecha, r.estado, r.creado_en
      FROM rutas r
      INNER JOIN usuarios u ON r.usuario_id = u.id
      ORDER BY r.fecha DESC, r.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener rutas' });
  }
}

module.exports = {
  agregarPuntos,
  obtenerPuntosPorRuta,
  obtenerPuntos,
  confirmarEntrega,
  listarRutas
};
