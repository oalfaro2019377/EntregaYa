const pool = require('../config/db');

async function crearRuta(req, res) {
  const { usuario_id, fecha } = req.body;
  try {
    const activas = await pool.query(`SELECT id,
                                            fecha,
                                            estado
                                       FROM rutas
                                      WHERE usuario_id=$1
                                        AND estado = 'en_curso'`, [usuario_id]);
    res.json({
      rutas: activas.rows
    });
    if (activas.rowCount > 0) {
      return res.status(404).json({ error: 'Ya hay una ruta en curso' });
    }
    const result = await pool.query(
      'INSERT INTO rutas (usuario_id, fecha) VALUES ($1, $2) RETURNING *',
      [usuario_id, fecha]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear ruta' });
  }
}

async function obtenerRutasActivas(req, res) {
  const { usuarioId } = req.params;
  try {
    const result = await pool.query(`SELECT id,
                                            fecha,
                                            estado
                                       FROM rutas
                                      WHERE usuario_id=$1
                                        AND estado = 'en_curso'`, [usuarioId]);
    res.json({
      rutas: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener ruta' });
  }
}

async function obtenerRutas(req, res) {
  const { usuarioId } = req.params;
  try {
    const result = await pool.query(`SELECT id,
                                            fecha,
                                            estado
                                       FROM rutas
                                      WHERE usuario_id=$1`, [usuarioId]);
    res.json({
      rutas: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener ruta' });
  }
}

async function finalizarRuta(req, res) {
  const { rutaId } = req.params;

  try {
    const result = await pool.query(`UPDATE rutas
                                        SET estado = 'en_curso'
                                      WHERE id = $1`,
                                    [rutaId]);
    res.json({message: 'Ruta finalizada con éxito'});
  } catch (err) {
      res.status(500).json({ error: 'Error al finalizar ruta' });
  }
}

async function eliminaRuta(req, res) {
  const { rutaId } = req.params;

  try {
    const result = await pool.query(`DELETE FROM rutas
                                      WHERE id = $1`,
                                    [rutaId]);
    res.json({message: 'Ruta eliminada con éxito'});
  } catch (err) {
      res.status(500).json({ error: 'Error al eliminar ruta', err });
  }
}

module.exports = {
  crearRuta,
  obtenerRutas,
  obtenerRutasActivas,
  finalizarRuta,
  eliminaRuta
};
