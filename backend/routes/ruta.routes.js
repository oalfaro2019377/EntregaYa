const express = require('express');
const router = express.Router();
const rutas = require('../controllers/ruta.controller');
const auth = require('../middlewares/auth.middleware');

router.post('/', auth, rutas.crearRuta);
router.get('/:usuarioId', auth, rutas.obtenerRutas);
router.get('/:usuarioId/activas', auth, rutas.obtenerRutasActivas);
router.put('/:rutaId', auth, rutas.finalizarRuta);
router.delete('/:rutaId', auth, rutas.eliminaRuta);

module.exports = router;
