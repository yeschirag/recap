import { randomUUID } from 'node:crypto';
import express, { type Express } from 'express';
import type { Logger } from '@recap/config/logger';
import { healthResponseSchema } from '@recap/types';
import { AppError, createErrorHandler } from './errors.js';
import { createRoutes, type ApiServices } from './routes.js';

export function createApp({
  logger,
  services,
}: {
  logger: Logger;
  services?: ApiServices;
}): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const requestId = randomUUID();
    const startedAt = performance.now();
    res.setHeader('x-request-id', requestId);
    res.on('finish', () => {
      logger.info(
        {
          requestId,
          method: req.method,
          statusCode: res.statusCode,
          latencyMs: Math.round(performance.now() - startedAt),
        },
        'Request completed',
      );
    });
    next();
  });
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => {
    res.json(healthResponseSchema.parse({ status: 'ok', service: 'api' }));
  });
  app.use('/api/v1', createRoutes(services));
  app.use((_req, _res, next) => {
    next(new AppError('NOT_FOUND', 404, 'Route not found'));
  });
  app.use(createErrorHandler(logger));
  return app;
}
