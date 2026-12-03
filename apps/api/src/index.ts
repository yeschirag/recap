import { loadServerEnv } from '@recap/config/server';
import { createLogger } from '@recap/config/logger';
import { createApp } from './app.js';
import { createServices } from './services.js';

const env = loadServerEnv();
const logger = createLogger('api', env.LOG_LEVEL);
const services = createServices(env);
const server = createApp({ logger, ...(services ? { services } : {}) }).listen(env.PORT, env.HOST);

server.on('listening', () => {
  logger.info({ port: env.PORT, host: env.HOST }, 'API listening');
});

server.on('error', () => {
  logger.error('API could not start');
  process.exitCode = 1;
});

function shutdown() {
  const deadline = setTimeout(() => {
    logger.error('API shutdown timed out');
    server.closeAllConnections();
    process.exitCode = 1;
  }, 10_000).unref();
  server.close(() => {
    clearTimeout(deadline);
    logger.info('API stopped');
    void services?.repository.close();
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
