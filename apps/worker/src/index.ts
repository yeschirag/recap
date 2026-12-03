import { loadServerEnv } from '@recap/config/server';
import { createLogger } from '@recap/config/logger';

const env = loadServerEnv();
const logger = createLogger('worker', env.LOG_LEVEL);

logger.info({ state: 'idle' }, 'Worker started; ingestion jobs begin in Phase 2');
const keepAlive = setInterval(() => {}, 60_000);

function shutdown() {
  clearInterval(keepAlive);
  logger.info('Worker stopped');
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
