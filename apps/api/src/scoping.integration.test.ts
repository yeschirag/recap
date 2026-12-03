import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createClient } from '@supabase/supabase-js';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { databaseTestsEnabled, localSupabase } from '@recap/config/local-supabase';
import { createLogger } from '@recap/config/logger';
import { createRepository } from '@recap/db';
import { createApp } from './app.js';
import type { ApiServices } from './routes.js';

describe.skipIf(!databaseTestsEnabled)('real Auth, API and Postgres RLS', () => {
  let pool: Pool;
  let services: ApiServices;
  let app: ReturnType<typeof createApp>;
  let oldDomain: string | undefined;
  const users: string[] = [];
  const tokens: string[] = [];
  const courseId = randomUUID();
  const otherCourseId = randomUUID();
  const instructorId = randomUUID();
  const termId = randomUUID();
  const sectionId = randomUUID();
  const otherSectionId = randomUUID();
  const domain = 'recap-test.example';

  beforeAll(async () => {
    const status = localSupabase();
    pool = new Pool({ connectionString: status.DB_URL });
    await migrate(drizzle(pool), {
      migrationsFolder: new URL('../../../packages/db/migrations', import.meta.url).pathname,
    });
    oldDomain = (await pool.query('select allowed_email_domain from private.auth_policy')).rows[0]
      ?.allowed_email_domain;
    await pool.query(
      'insert into private.auth_policy values (true, $1) on conflict (singleton) do update set allowed_email_domain = $1',
      [domain],
    );
    const admin = createClient(status.API_URL, status.SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const verifier = createClient(status.API_URL, status.ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    services = {
      repository: createRepository(status.DB_URL),
      config: {
        supabaseUrl: status.API_URL,
        supabaseKey: status.ANON_KEY,
        allowedEmailDomain: domain,
      },
      async verifyToken(token) {
        const { data, error } = await verifier.auth.getUser(token);
        if (error || !data.user?.email) return null;
        return {
          id: data.user.id,
          email: data.user.email,
          emailConfirmed: Boolean(data.user.email_confirmed_at),
        };
      },
    };
    for (let i = 0; i < 2; i++) {
      const email = `test-${randomUUID()}@${domain}`;
      const password = randomUUID() + 'aA1!';
      const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (created.error || !created.data.user) throw new Error('Local test user creation failed');
      users.push(created.data.user.id);
      const session = await verifier.auth.signInWithPassword({ email, password });
      if (session.error || !session.data.session) throw new Error('Local test sign-in failed');
      tokens.push(session.data.session.access_token);
    }
    await pool.query('insert into courses (id, code, title) values ($1, $2, $3), ($4, $5, $6)', [
      courseId,
      `TEST-${courseId}`,
      'Isolation test A',
      otherCourseId,
      `TEST-${otherCourseId}`,
      'Isolation test B',
    ]);
    await pool.query('insert into instructors (id, name) values ($1, $2)', [
      instructorId,
      'Test instructor',
    ]);
    await pool.query('insert into terms (id, label) values ($1, $2)', [termId, `TEST-${termId}`]);
    await pool.query(
      'insert into sections (id, course_id, instructor_id, term_id, label) values ($1,$2,$3,$4,$5),($6,$7,$3,$4,$5)',
      [sectionId, courseId, instructorId, termId, 'A', otherSectionId, otherCourseId],
    );
    app = createApp({ logger: createLogger('integration', 'silent'), services });
  }, 60_000);

  afterAll(async () => {
    if (!pool) return;
    await pool.query('delete from sections where id = any($1::uuid[])', [
      [sectionId, otherSectionId],
    ]);
    await pool.query('delete from courses where id = any($1::uuid[])', [[courseId, otherCourseId]]);
    await pool.query('delete from instructors where id = $1', [instructorId]);
    await pool.query('delete from terms where id = $1', [termId]);
    await pool.query('delete from auth.users where id = any($1::uuid[])', [users]);
    if (oldDomain)
      await pool.query('update private.auth_policy set allowed_email_domain = $1', [oldDomain]);
    else await pool.query('delete from private.auth_policy');
    await services?.repository.close();
    await pool.end();
  });

  const api = (method: 'get' | 'post' | 'delete', path: string, user = 0) =>
    request(app)[method](`/api/v1${path}`).set('Authorization', `Bearer ${tokens[user]}`);

  it('rejects missing and forged tokens', async () => {
    expect((await request(app).get('/api/v1/me')).status).toBe(401);
    expect(
      (await request(app).get('/api/v1/me').set('Authorization', 'Bearer forged')).status,
    ).toBe(401);
  });
  it('rejects non-college account creation at the Auth boundary', async () => {
    const status = localSupabase();
    const client = createClient(status.API_URL, status.ANON_KEY, {
      auth: { persistSession: false },
    });
    const email = `rejected-${randomUUID()}@outside.example`;
    const result = await client.auth.signUp({ email, password: randomUUID() + 'aA1!' });
    expect(result.error?.status).toBe(403);
    expect((await pool.query('select id from auth.users where email = $1', [email])).rowCount).toBe(
      0,
    );
  });
  it('does not authenticate an unproven college address from public signup', async () => {
    const status = localSupabase();
    const client = createClient(status.API_URL, status.ANON_KEY, {
      auth: { persistSession: false },
    });
    const email = `unproven-${randomUUID()}@${domain}`;
    const password = randomUUID() + 'aA1!';
    const signup = await client.auth.signUp({ email, password });
    if (signup.data.user) users.push(signup.data.user.id);
    expect(signup.error).toBeNull();
    expect(Boolean(signup.data.session)).toBe(false);
    expect(signup.data.user?.email_confirmed_at).toBeFalsy();
    expect(Boolean((await client.auth.signInWithPassword({ email, password })).data.session)).toBe(
      false,
    );
  });
  it('hides catalog data from existing external and unverified identities under direct RLS', async () => {
    for (const email of [
      `legacy-${randomUUID()}@outside.example`,
      `unverified-${randomUUID()}@${domain}`,
    ]) {
      const id = randomUUID();
      users.push(id);
      await pool.query('insert into auth.users (id, email, email_confirmed_at) values ($1,$2,$3)', [
        id,
        email,
        email.endsWith('@outside.example') ? new Date() : null,
      ]);
      const client = await pool.connect();
      try {
        await client.query('begin');
        await client.query('set local role authenticated');
        await client.query("select set_config('request.jwt.claims', $1, true)", [
          JSON.stringify({ sub: id }),
        ]);
        expect((await client.query('select * from courses')).rows).toEqual([]);
      } finally {
        await client.query('rollback');
        client.release();
      }
    }
  });
  it('provisions only the authenticated profile with student privileges', async () => {
    const response = await api('get', '/me');
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(users[0]);
    expect(response.body.role).toBe('student');
    await api('get', '/me', 1).expect(200);
  });
  it('lists catalog metadata and validates filters', async () => {
    expect((await api('get', '/courses')).body.some((c: { id: string }) => c.id === courseId)).toBe(
      true,
    );
    const response = await api('get', `/sections?courseId=${courseId}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        id: sectionId,
        courseId,
        label: 'A',
        instructor: 'Test instructor',
        term: `TEST-${termId}`,
        enrolled: false,
      },
    ]);
    await api('get', '/sections?courseId=invalid').expect(400);
  });
  it('isolates enrollment across users and sections, including after unenrolling', async () => {
    await api('get', `/sections/${sectionId}`).expect(403);
    await api('post', '/enrollments')
      .send({ sectionId, userId: users[1], isCourseRep: true })
      .expect(400);
    await api('post', '/enrollments').send({ sectionId }).expect(204);
    await api('post', '/enrollments').send({ sectionId }).expect(204);
    await api('get', `/sections/${sectionId}`).expect(200);
    await api('get', `/sections/${sectionId}`, 1).expect(403);
    await api('get', `/sections/${otherSectionId}`).expect(403);
    await api('delete', `/enrollments/${sectionId}`, 1).expect(403);
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query('set local role authenticated');
      await client.query("select set_config('request.jwt.claims', $1, true)", [
        JSON.stringify({ sub: users[1] }),
      ]);
      expect(
        (await client.query('select * from enrollments where section_id = $1', [sectionId])).rows,
      ).toEqual([]);
      expect((await client.query('select id from profiles')).rows).toEqual([{ id: users[1] }]);
      await expect(
        client.query(
          'insert into enrollments (user_id, section_id, is_course_rep) values ($1,$2,true)',
          [users[1], sectionId],
        ),
      ).rejects.toThrow();
    } finally {
      await client.query('rollback');
      client.release();
    }
    await api('delete', `/enrollments/${sectionId}`).expect(204);
    await api('get', `/sections/${sectionId}`).expect(403);
  });
  it('blocks profile role escalation and another user enrollment directly in Postgres', async () => {
    for (const statement of [
      "update profiles set role = 'admin'",
      'insert into enrollments (user_id, section_id) values ($1,$2)',
    ]) {
      const client = await pool.connect();
      try {
        await client.query('begin');
        await client.query('set local role authenticated');
        await client.query("select set_config('request.jwt.claims', $1, true)", [
          JSON.stringify({ sub: users[0] }),
        ]);
        await expect(
          client.query(statement, statement.startsWith('insert') ? [users[1], otherSectionId] : []),
        ).rejects.toThrow();
      } finally {
        await client.query('rollback');
        client.release();
      }
    }
  });
  it('returns no rows for anonymous access and leaves no identity in pooled transactions', async () => {
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query('set local role anon');
      await expect(client.query('select * from courses')).rejects.toThrow();
    } finally {
      await client.query('rollback');
      client.release();
    }
    expect(
      (await pool.query("select current_setting('request.jwt.claims', true) as claims")).rows[0]
        .claims ?? '',
    ).toBe('');
  });
});
