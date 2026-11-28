const path = require('path');

const nodeEnv = process.env.NODE_ENV || 'development';

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  ordersFile: process.env.ORDERS_FILE
    ? path.resolve(process.env.ORDERS_FILE)
    : path.join(__dirname, '..', 'data', 'orders.json'),
  adminToken: process.env.ADMIN_TOKEN || 'chocohug-local-dev-token',
  bodyLimit: '32kb'
};
