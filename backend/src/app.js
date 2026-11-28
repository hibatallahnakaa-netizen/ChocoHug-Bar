const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');

const app = express();

app.disable('x-powered-by');

const allowedOrigins = env.corsOrigin.split(',').map((origin) => origin.trim());
app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-admin-token']
  })
);

app.use(express.json({ limit: env.bodyLimit, strict: true }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok', uptime: Number(process.uptime().toFixed(2)), timestamp: new Date().toISOString() }
  });
});

app.use('/api', routes);

app.use((req, _res, next) => {
  next(new AppError(404, 'Endpoint not found.', 'NOT_FOUND'));
});

app.use(errorHandler);

module.exports = app;
