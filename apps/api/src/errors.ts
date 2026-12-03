import type { ErrorRequestHandler } from 'express';
import type { Logger } from '@recap/config/logger';
import { randomUUID } from 'node:crypto';
import { errorResponseSchema } from '@recap/types';

export class AppError extends Error {
  readonly code: string;
  readonly httpStatus: number;

  constructor(code: string, httpStatus: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    let safeError = new AppError('INTERNAL_ERROR', 500, 'Request failed');
    if (error instanceof AppError) {
      safeError = error;
    } else if (error instanceof Error && 'type' in error) {
      if (error.type === 'entity.parse.failed') {
        safeError = new AppError('INVALID_JSON', 400, 'Request body must be valid JSON');
      } else if (error.type === 'entity.too.large') {
        safeError = new AppError('PAYLOAD_TOO_LARGE', 413, 'Request body exceeds the size limit');
      } else if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
        safeError = new AppError(
          'UNSUPPORTED_MEDIA_TYPE',
          415,
          'Request encoding is not supported',
        );
      }
    }
    const requestId = String(res.getHeader('x-request-id') ?? randomUUID());
    if (safeError.httpStatus >= 500) {
      logger.error({ requestId, code: safeError.code }, 'Request failed');
    }
    res.status(safeError.httpStatus).json(
      errorResponseSchema.parse({
        error: { code: safeError.code, message: safeError.message, requestId },
      }),
    );
  };
}
