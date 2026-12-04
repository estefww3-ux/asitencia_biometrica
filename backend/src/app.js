const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { config } = require('./config/env');
const { pool } = require('./config/database');
const { AppError } = require('./utils/AppError');
const personasRoutes = require('./routes/personaRoutes');
const asistenciasRoutes = require('./routes/asistenciaRoutes');
const { asyncHandler, errorHandler, notFoundHandler } = require('./middlewares/errors');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new AppError(403, 'Origen no permitido por CORS.'));
  },
}));
app.use(express.json({ limit: '6mb' }));

app.get('/api/health', asyncHandler(async (req, res) => {
  await pool.execute('SELECT 1');
  res.json({ status: 'ok' });
}));
app.use('/api/personas', personasRoutes);
app.use('/api/asistencias', asistenciasRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;