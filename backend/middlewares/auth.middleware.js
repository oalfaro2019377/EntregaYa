const jwt = require('jsonwebtoken');
const SECRET = 'mi_secreto_super_seguro';

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'Token requerido' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token inválido' });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; // { id, rol }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token no válido o expirado' });
  }
}

module.exports = authMiddleware;
