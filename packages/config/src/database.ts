import type { ServerEnv } from './env.js';

export function getLocalMigrationUrl(env: ServerEnv): string {
  const url = new URL(env.DATABASE_URL);
  if (
    env.NODE_ENV === 'production' ||
    !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
    !(
      (url.port === '54329' && url.pathname === '/recap') ||
      (url.port === '54322' && url.pathname === '/postgres')
    ) ||
    url.search !== '' ||
    url.hash !== ''
  ) {
    throw new Error(
      'Migrations are restricted to local Recap Postgres (54329) or Supabase (54322)',
    );
  }
  return env.DATABASE_URL;
}
