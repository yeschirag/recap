import { describe, expect, it } from 'vitest';
import { parseServerEnv } from './env.js';
import { getLocalMigrationUrl } from './database.js';

describe('migration destination', () => {
  it('allows the local Compose database', () => {
    const env = parseServerEnv({ DATABASE_URL: 'postgresql://recap@127.0.0.1:54329/recap' });
    expect(getLocalMigrationUrl(env)).toBe(env.DATABASE_URL);
  });

  it.each([
    'postgresql://db.example.com:54329/recap',
    'postgresql://127.0.0.1:5432/recap',
    'postgresql://127.0.0.1:54329/another_app',
    'postgresql://127.0.0.1:54329/recap?host=db.example.com',
    'postgresql://127.0.0.1:54329/recap?port=5432',
    'postgresql://127.0.0.1:54329/recap#fragment',
  ])('rejects other targets and connection overrides: %s', (url) => {
    expect(() => getLocalMigrationUrl(parseServerEnv({ DATABASE_URL: url }))).toThrow(/local/i);
  });

  it('rejects production mode even with a local-looking URL', () => {
    const env = parseServerEnv({
      DATABASE_URL: 'postgresql://recap@127.0.0.1:54329/recap',
      NODE_ENV: 'production',
    });
    expect(() => getLocalMigrationUrl(env)).toThrow(/local/i);
  });
});
