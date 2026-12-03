import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { sql } from 'drizzle-orm';
import { localSupabase } from '@recap/config/local-supabase';
import { loadServerEnv } from '@recap/config/server';

const status = localSupabase();
const env = loadServerEnv();
if (!env.ALLOWED_EMAIL_DOMAIN) throw new Error('Set ALLOWED_EMAIL_DOMAIN in the ignored root .env');
const pool = new Pool({ connectionString: status.DB_URL });
try {
  const db = drizzle(pool);
  await migrate(db, { migrationsFolder: new URL('../migrations', import.meta.url).pathname });
  await db.execute(
    sql`insert into private.auth_policy (singleton, allowed_email_domain) values (true, ${env.ALLOWED_EMAIL_DOMAIN.toLowerCase()}) on conflict (singleton) do update set allowed_email_domain = excluded.allowed_email_domain`,
  );
  console.log('Local Supabase migrations applied and college domain configured');
} finally {
  await pool.end();
}
