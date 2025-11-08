const express = require('express');
const router = express.Router();
const reporte = require('../controllers/reporte.controller');
const auth = require('../middlewares/auth.middleware');

router.get('/:rutaId', auth, reporte.generarReporte);

module.exports = router;
