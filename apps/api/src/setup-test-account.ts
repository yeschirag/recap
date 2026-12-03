import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { Pool } from 'pg';
import { localSupabase } from '@recap/config/local-supabase';
import { loadServerEnv } from '@recap/config/server';

const status = localSupabase();
const env = loadServerEnv();
if (
  env.NODE_ENV !== 'development' ||
  !env.ALLOWED_EMAIL_DOMAIN ||
  status.API_URL !== 'http://127.0.0.1:54321'
)
  throw new Error('Test accounts require local development Supabase');
const email = `recap.demo@${env.ALLOWED_EMAIL_DOMAIN}`;
const password = randomBytes(18).toString('base64url') + '!aA1';
const admin = createClient(status.API_URL, status.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const existing = await admin.auth.admin.listUsers({ perPage: 1000 });
if (existing.error) throw new Error('Could not inspect local test users');
const user = existing.data.users.find((u) => u.email === email);
if (user && user.app_metadata.recap_local_demo !== true)
  throw new Error('An unrelated account already uses the test email');
const result = user
  ? await admin.auth.admin.updateUserById(user.id, { password, email_confirm: true })
  : await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { recap_local_demo: true },
    });
if (result.error) throw new Error('Could not create local test account');
const pool = new Pool({ connectionString: status.DB_URL });
try {
  const termLabel = 'Local demo term (not an academic offering)';
  const term = (
    await pool.query(
      'insert into terms (label) values ($1) on conflict (label) do update set label=excluded.label returning id',
      [termLabel],
    )
  ).rows[0];
  let instructor = (
    await pool.query('select id from instructors where name=$1 limit 1', ['Local demo instructor'])
  ).rows[0];
  if (!instructor)
    instructor = (
      await pool.query('insert into instructors (name) values ($1) returning id', [
        'Local demo instructor',
      ])
    ).rows[0];
  await pool.query(
    'insert into sections (course_id,instructor_id,term_id,label) select id,$1,$2,$3 from courses on conflict (course_id,term_id,label) do nothing',
    [instructor.id, term.id, 'Demo'],
  );
} finally {
  await pool.end();
}
const root = new URL('../../../', import.meta.url);
const envPath = new URL('.env', root);
const current = await readFile(envPath, 'utf8');
await writeFile(
  envPath,
  current.replace(/^DEV_PASSWORD_LOGIN_ENABLED=.*\n?/gm, '') +
    '\nDEV_PASSWORD_LOGIN_ENABLED=true\n',
  { mode: 0o600 },
);
await writeFile(
  new URL('.recap-test-login.json', root),
  JSON.stringify({ email, password }, null, 2) + '\n',
  { mode: 0o600 },
);
console.log(
  JSON.stringify({
    email,
    password,
    url: 'http://127.0.0.1:5173',
    note: 'Local-only student account and clearly labeled demo sections',
  }),
);
