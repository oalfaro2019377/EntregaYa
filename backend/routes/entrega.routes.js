const express = require('express');
const auth = require('../middlewares/auth.middleware');

const router = express.Router();
const entrega = require('../controllers/entrega.controller');

router.get('/:rutaId', auth, entrega.obtenerEntregas);

router.delete('/:rutaId', auth, entrega.eliminarEntregasRutas);

module.exports = router;