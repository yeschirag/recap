import { writeFile } from 'node:fs/promises';
import { localSupabase } from './local-supabase.js';

const local = localSupabase();
const file = new URL('../../../.env', import.meta.url);
await writeFile(
  file,
  [
    'NODE_ENV=development',
    'HOST=127.0.0.1',
    'PORT=3001',
    `DATABASE_URL=${local.DB_URL}`,
    `SUPABASE_URL=${local.API_URL}`,
    `SUPABASE_ANON_KEY=${local.ANON_KEY}`,
    'ALLOWED_EMAIL_DOMAIN=iiits.in',
    '',
  ].join('\n'),
  { flag: 'wx', mode: 0o600 },
);
console.log('Created ignored .env for local Supabase; verify ALLOWED_EMAIL_DOMAIN before use');
