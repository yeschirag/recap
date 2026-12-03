import { describe, expect, it } from 'vitest';
import { parseServerEnv } from './env.js';

const localDatabaseUrl = 'postgresql://recap@127.0.0.1:54329/recap';

describe('server configuration', () => {
  it('requires an explicit database URL', () => {
    expect(() => parseServerEnv({})).toThrow(/DATABASE_URL/);
  });

  it('starts local development without cloud credentials when database is configured', () => {
    const config = parseServerEnv({ DATABASE_URL: localDatabaseUrl });
    expect(config.NODE_ENV).toBe('development');
    expect(config.PORT).toBe(3001);
    expect(config.DATABASE_URL).toBe(localDatabaseUrl);
    expect(config.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
  });

  it('converts numeric values and treats blank optional settings as unconfigured', () => {
    const config = parseServerEnv({
      DATABASE_URL: localDatabaseUrl,
      PORT: '4010',
      EMBEDDING_DIM: '1024',
      LLM_API_KEY: '',
    });
    expect(config.PORT).toBe(4010);
    expect(config.EMBEDDING_DIM).toBe(1024);
    expect(config.LLM_API_KEY).toBeUndefined();
  });

  it.each([
    { PORT: '0' },
    { PORT: '65536' },
    { PORT: 'abc' },
    { EMBEDDING_DIM: '-1' },
    { EMBEDDING_DIM: '1.5' },
    { ABSTAIN_THRESHOLD: '1.5' },
    { DAILY_QUOTA_ASK: '-1' },
    { DATABASE_URL: 'https://example.com' },
    { SUPABASE_URL: 'invalid' },
    { NODE_ENV: 'staging' },
  ])('rejects invalid settings: %j', (input) => {
    expect(() => parseServerEnv(input)).toThrow();
  });

  it('does not use local database credentials in production', () => {
    expect(() => parseServerEnv({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL/);
  });

  it('names invalid fields without leaking their values', () => {
    const invalidValue = 'not-a-valid-database-url';
    try {
      parseServerEnv({ DATABASE_URL: invalidValue, LLM_API_KEY: invalidValue });
      expect.fail('Expected configuration validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect(String(error)).toContain('DATABASE_URL');
      expect(String(error)).not.toContain(invalidValue);
    }
  });
});
