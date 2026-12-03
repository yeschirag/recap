import { loadServerEnv } from '@recap/config/server';
import { getLocalMigrationUrl } from '@recap/config/database';
import { defineConfig } from 'drizzle-kit';

const env = loadServerEnv();

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './migrations',
  dbCredentials: { url: getLocalMigrationUrl(env) },
  strict: true,
});
