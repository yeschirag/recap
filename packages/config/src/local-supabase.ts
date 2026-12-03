import { execFileSync } from 'node:child_process';
import { z } from 'zod';

export function localSupabase() {
  const status = z
    .object({
      DB_URL: z.url(),
      API_URL: z.url(),
      ANON_KEY: z.string(),
      SERVICE_ROLE_KEY: z.string(),
    })
    .parse(
      JSON.parse(
        execFileSync('supabase', ['status', '-o', 'json'], {
          cwd: new URL('../../../', import.meta.url),
          stdio: ['ignore', 'pipe', 'pipe'],
          encoding: 'utf8',
        }),
      ),
    );
  const url = new URL(status.DB_URL);
  if (url.hostname !== '127.0.0.1' || url.port !== '54322' || url.pathname !== '/postgres')
    throw new Error('Expected the local Supabase database');
  return status;
}

export const databaseTestsEnabled = process.env.RECAP_DB_TESTS === '1';
