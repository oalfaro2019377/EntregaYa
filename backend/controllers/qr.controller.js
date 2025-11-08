// backend/controllers/qr.controller.js
const { signPayload, verifyPayload } = require("../utils/qr");
const pool = require("../config/db");
const QRCode = require("qrcode");

// Generar QR para un punto de entrega
async function generarQR(req, res) {
  try {
    const { puntoId, productoId, routeId } = req.body;

    const payload = {
      route_id: routeId,
      punto_id: puntoId,
      producto_id: productoId,
      issued_at: new Date().toISOString(),
    };

    const signature = signPayload(payload);
    const fullPayload = { ...payload, signature };

    // Generar QR como DataURL (imagen base64)
    const qrDataUrl = await QRCode.toDataURL(JSON.stringify(fullPayload));

    res.json({
      payload: fullPayload,
      qr: qrDataUrl, // 👈 aquí está la imagen lista para mostrar
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error generando QR" });
  }
}

// Validar QR escaneado y confirmar entrega
async function validarQRyConfirmar(req, res) {
  try {
    const { puntoId } = req.params;
    const { qrPayload, estado, observaciones } = req.body;

    const { signature, ...payload } = qrPayload;

    // 1. Validar firma
    if (!verifyPayload(payload, signature)) {
      return res.status(400).json({ error: "QR inválido (firma incorrecta)" });
    }

    // 2. Validar que el punto coincida
    if (parseInt(puntoId) !== payload.punto_id) {
      return res.status(400).json({ error: "QR no corresponde a este punto" });
    }

    // 3. Registrar entrega
    const result = await pool.query(
      "INSERT INTO entregas (punto_id, estado, observaciones) VALUES ($1, $2, $3) RETURNING *",
      [puntoId, estado, observaciones]
    );

    res.json({ message: "Entrega confirmada", entrega: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error validando QR y confirmando entrega" });
  }
}

module.exports = { generarQR, validarQRyConfirmar };
