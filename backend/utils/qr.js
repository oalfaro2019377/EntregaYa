// backend/utils/qr.js
const crypto = require("crypto");

const SECRET_KEY = process.env.QR_SECRET || "supersecreto"; // usa variable de entorno

// Generar firma HMAC
function signPayload(payload) {
  const payloadStr = JSON.stringify(payload);
  return crypto.createHmac("sha256", SECRET_KEY).update(payloadStr).digest("hex");
}

// Verificar firma
function verifyPayload(payload, signature) {
  const expected = signPayload(payload);
  return expected === signature;
}

module.exports = { signPayload, verifyPayload };
