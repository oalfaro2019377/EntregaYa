// backend/routes/qr.routes.js
const express = require("express");
const router = express.Router();
const { generarQR, validarQRyConfirmar } = require("../controllers/qr.controller");

// Generar QR (ej. para admin o pre-cargar en BD)
router.post("/generar", generarQR);

// Validar QR y confirmar entrega
router.post("/confirmar/:puntoId", validarQRyConfirmar);

module.exports = router;
