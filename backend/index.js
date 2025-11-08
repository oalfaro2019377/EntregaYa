const express = require('express');
const app = express();
const routes = require('./routes/routes');
const authRoutes = require('./routes/auth.routes');
const rutaRoutes = require('./routes/ruta.routes');
const puntoEntregaRoutes = require('./routes/puntoEntrega.routes');
const reporteRoutes = require('./routes/reporte.routes');
const entregasRoutes = require('./routes/entrega.routes');
const qrRoutes = require('./routes/qr.routes');
const ensureDatabase = require('./config/initDb');
const UsuarioModel = require('./models/usuario.model');
const RutasModel = require('./models/rutas.model');
const PuntosEntregaModel = require('./models/puntosEntrega.model');
const EntregasModel = require('./models/entregas.model');

app.use(express.json());

(async () => {
  // 1. Validar/crear la base de datos
  await ensureDatabase();

  // 2. Validar/crear tablas necesarias
  await UsuarioModel.crearTablaUsuarios();
  await RutasModel.crearTablaRutas();
  await PuntosEntregaModel.crearTablaPuntosEntrega();
  await EntregasModel.crearTablaEntregas();

  const cors = require('cors');
  app.use(cors());

  // 3. Montar rutas
  app.use('/usuarios', routes);
  app.use('/auth', authRoutes);
  app.use('/rutas', rutaRoutes);
  app.use('/puntosEntrega', puntoEntregaRoutes);
  app.use('/reportes', reporteRoutes);
  app.use('/entregas', entregasRoutes);
  app.use('/qr', qrRoutes);

  // 4. Levantar servidor
  app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
  });
})();
