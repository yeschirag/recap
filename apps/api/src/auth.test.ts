import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createLogger } from '@recap/config/logger';
import { createErrorHandler } from './errors.js';
import { requireAuth, type AuthUser } from './auth.js';

describe('verified college access', () => {
  it.each([
    { email: 'student@iiits.in', emailConfirmed: true, status: 200 },
    { email: 'STUDENT@IIITS.IN', emailConfirmed: true, status: 200 },
    { email: 'student@iiits.in.evil.example', emailConfirmed: true, status: 403 },
    { email: 'student@other.example', emailConfirmed: true, status: 403 },
    { email: 'student@iiits.in', emailConfirmed: false, status: 403 },
  ])(
    'enforces domain and verification: $email/$emailConfirmed',
    async ({ email, emailConfirmed, status }) => {
      const user: AuthUser = { id: '005367f9-6498-413b-93c5-ad6ff80d02fd', email, emailConfirmed };
      const app = express();
      app.get(
        '/',
        requireAuth(async () => user, 'iiits.in'),
        (_req, res) => res.json({ id: res.locals.user.id }),
      );
      app.use(createErrorHandler(createLogger('test', 'silent')));
      expect(
        (await request(app).get('/').set('Authorization', 'Bearer verified-by-provider')).status,
      ).toBe(status);
    },
  );
});
