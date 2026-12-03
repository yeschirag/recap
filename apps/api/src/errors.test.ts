import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createLogger } from '@recap/config/logger';
import { AppError, createErrorHandler } from './errors.js';

describe('error responses', () => {
  it.each([
    {
      error: new Error('secret prompt and token'),
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Request failed',
    },
    {
      error: new AppError('FORBIDDEN', 403, 'Access denied'),
      status: 403,
      code: 'FORBIDDEN',
      message: 'Access denied',
    },
  ])('maps errors to safe JSON: $code', async ({ error, status, code, message }) => {
    const app = express();
    app.get('/failure', (_req, res) => {
      res.setHeader('x-request-id', 'a3580f13-00e3-4dfd-9d79-2d868033d00e');
      throw error;
    });
    app.use(createErrorHandler(createLogger('test', 'silent')));
    const response = await request(app).get('/failure');
    expect(response.status).toBe(status);
    expect(response.body).toEqual({
      error: { code, message, requestId: 'a3580f13-00e3-4dfd-9d79-2d868033d00e' },
    });
    expect(response.text).not.toContain('secret');
    expect(response.text).not.toContain('stack');
  });
});
