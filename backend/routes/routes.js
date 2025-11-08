const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuario.controller');

router.get('/init', usuarioController.inicializar);
router.post('/', usuarioController.crear);
router.get('/', usuarioController.listar);
router.put('/:id', usuarioController.actualizar);
router.delete('/:id', usuarioController.eliminar);

module.exports = router;
