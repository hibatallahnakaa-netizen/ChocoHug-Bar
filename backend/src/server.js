const app = require('./app');
const env = require('./config/env');
const repository = require('./repositories/orderRepository');

async function start() {
  try {
    await repository.initialize();
  } catch (error) {
    console.error(`[startup] Order storage could not be initialized: ${error.message}`);
    process.exit(1);
  }

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`[startup] ChocoHug API listening on port ${env.port} (${env.nodeEnv})`);
  });

  function shutdown(signal) {
    console.log(`[shutdown] Received ${signal}, closing server.`);
    server.close(() => process.exit(0));
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();
