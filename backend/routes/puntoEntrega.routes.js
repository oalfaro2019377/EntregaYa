const express = require('express');
const auth = require('../middlewares/auth.middleware');

const router = express.Router();
const puntoEntrega = require('../controllers/puntoEntrega.controller');

// Crear puntos de entrega (mínimo 4)
router.post('/', auth, puntoEntrega.agregarPuntos);

// Obtener puntos de una ruta
router.get('/:rutaId', auth, puntoEntrega.obtenerPuntosPorRuta);

//Obtener puntos
router.get('/', auth, puntoEntrega.obtenerPuntos);

// Confirmar entrega en un punto
router.post('/:puntoId/confirmar', auth, puntoEntrega.confirmarEntrega);

module.exports = router;
