import { Writable } from 'node:stream';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createLogger } from '@recap/config/logger';
import { createApp } from './app.js';

function setup() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      lines.push(chunk.toString());
      callback();
    },
  });
  const logger = createLogger('api-test', 'info', stream);
  return { app: createApp({ logger }), lines };
}

describe('API boundaries', () => {
  it('returns a health response without database or provider credentials', async () => {
    const { app } = setup();
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'api' });
    expect(response.headers['x-request-id']).toMatch(/^[a-f0-9-]{36}$/);
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  it('returns a structured 404 without reflecting the URL', async () => {
    const { app } = setup();
    const response = await request(app).get('/private-value?token=secret');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      error: { code: 'NOT_FOUND', message: 'Route not found' },
    });
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
    expect(response.text).not.toContain('private-value');
    expect(response.text).not.toContain('secret');
  });

  it('returns a safe error for malformed JSON', async () => {
    const { app } = setup();
    const response = await request(app)
      .post('/api/v1/missing')
      .set('Content-Type', 'application/json')
      .send('{"private":');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
    expect(response.text).not.toContain('private');
    expect(response.text).not.toContain('SyntaxError');
  });

  it('rejects oversized JSON without reflecting its content', async () => {
    const { app } = setup();
    const response = await request(app)
      .post('/api/v1/missing')
      .send({ privateText: 'x'.repeat(110_000) });
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
    expect(response.text).not.toContain('privateText');
  });

  it.each([
    { contentType: 'application/json; charset=iso-8859-1', encoding: 'identity' },
    { contentType: 'application/json', encoding: 'unsupported' },
  ])(
    'treats unsupported JSON media settings as client errors: %j',
    async ({ contentType, encoding }) => {
      const { app, lines } = setup();
      const response = await request(app)
        .post('/api/v1/missing')
        .set('Content-Type', contentType)
        .set('Content-Encoding', encoding)
        .send('{}');
      expect(response.status).toBe(415);
      expect(response.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
      expect(lines.join('')).not.toContain('"level":50');
    },
  );

  it('logs a generated request id and status without request contents', async () => {
    const { app, lines } = setup();
    const response = await request(app)
      .post('/private-email@example.com?token=secret-query')
      .set('Authorization', 'Bearer secret-header')
      .set('X-Request-Id', 'secret-incoming-id')
      .send({ text: 'secret-document', email: 'private-email@example.com' });
    const logs = lines.join('');
    expect(logs).toContain(response.headers['x-request-id']);
    expect(logs).toContain('"statusCode":404');
    for (const secret of [
      'secret-query',
      'secret-header',
      'secret-incoming-id',
      'secret-document',
      'private-email@example.com',
    ]) {
      expect(logs).not.toContain(secret);
    }
  });
});
