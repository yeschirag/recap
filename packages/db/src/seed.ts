import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { curriculumSnapshotSchema } from '@recap/types';
import { localSupabase } from '@recap/config/local-supabase';
import { courses, curriculumEntries } from './schema.js';

const snapshot = curriculumSnapshotSchema.parse(
  JSON.parse(
    await readFile(new URL('../data/iiits-curriculum-2025.json', import.meta.url), 'utf8'),
  ),
);
const pool = new Pool({ connectionString: localSupabase().DB_URL });
try {
  await drizzle(pool).transaction(async (tx) => {
    for (const entry of snapshot.entries) {
      const code =
        entry.officialCode ??
        `RECAP-${createHash('sha256').update(entry.title).digest('hex').slice(0, 12)}`;
      const [course] = await tx
        .insert(courses)
        .values({ code, title: entry.title })
        .onConflictDoUpdate({ target: courses.code, set: { title: entry.title } })
        .returning();
      if (!course) throw new Error('Course seed did not return a row');
      await tx
        .insert(curriculumEntries)
        .values({
          program: entry.program,
          semester: entry.semester,
          curriculumYear: entry.curriculumYear,
          officialCode: entry.officialCode,
          sourceUrl: entry.sourceUrl,
          category: entry.category,
          courseId: course.id,
        })
        .onConflictDoNothing();
    }
  });
  console.log(
    `Seeded ${snapshot.entries.length} published curriculum entries; no teaching sections invented`,
  );
} finally {
  await pool.end();
}
