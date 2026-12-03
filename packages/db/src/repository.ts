import { and, eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import type { Profile } from '@recap/types';
import {
  courses,
  curriculumEntries,
  enrollments,
  instructors,
  profiles,
  sections,
  terms,
} from './schema.js';

export function createRepository(connectionString: string) {
  const pool = new Pool({ connectionString, max: 10 });
  const db = drizzle(pool);
  async function asUser<T>(
    userId: string,
    work: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>,
  ) {
    return db.transaction(async (tx) => {
      await tx.execute(
        sql`select set_config('request.jwt.claims', ${JSON.stringify({ sub: userId, role: 'authenticated' })}, true)`,
      );
      await tx.execute(sql`set local role authenticated`);
      return work(tx);
    });
  }
  return {
    close: () => pool.end(),
    async provisionProfile(user: { id: string; email: string }) {
      // Privileged write only after Auth verifies the user's identity and domain. Never copies roles from metadata.
      await db
        .insert(profiles)
        .values({ id: user.id, email: user.email })
        .onConflictDoUpdate({ target: profiles.id, set: { email: user.email } });
    },
    async getProfile(userId: string): Promise<Profile | undefined> {
      return asUser(
        userId,
        async (tx) =>
          (
            await tx
              .select({
                id: profiles.id,
                email: profiles.email,
                displayName: profiles.displayName,
                role: profiles.role,
              })
              .from(profiles)
              .where(eq(profiles.id, userId))
          )[0],
      );
    },
    async listCourses(userId: string) {
      return asUser(userId, async (tx) => {
        const catalog = await tx.select().from(courses).orderBy(courses.title);
        const entries = await tx.select().from(curriculumEntries);
        return catalog.map((course) => ({
          ...course,
          offerings: entries
            .filter((e) => e.courseId === course.id)
            .map((e) => ({
              program: e.program,
              semester: e.semester,
              curriculumYear: e.curriculumYear,
              officialCode: e.officialCode,
              sourceUrl: e.sourceUrl,
            })),
        }));
      });
    },
    async listSections(userId: string, courseId: string) {
      return asUser(userId, (tx) =>
        tx
          .select({
            id: sections.id,
            courseId: sections.courseId,
            label: sections.label,
            instructor: instructors.name,
            term: terms.label,
            enrolled: sql<boolean>`${enrollments.userId} is not null`,
          })
          .from(sections)
          .innerJoin(instructors, eq(sections.instructorId, instructors.id))
          .innerJoin(terms, eq(sections.termId, terms.id))
          .leftJoin(
            enrollments,
            and(eq(enrollments.sectionId, sections.id), eq(enrollments.userId, userId)),
          )
          .where(eq(sections.courseId, courseId))
          .orderBy(terms.label, sections.label),
      );
    },
    async hasEnrollment(userId: string, sectionId: string) {
      return asUser(
        userId,
        async (tx) =>
          (
            await tx
              .select()
              .from(enrollments)
              .where(and(eq(enrollments.userId, userId), eq(enrollments.sectionId, sectionId)))
          ).length > 0,
      );
    },
    async enroll(userId: string, sectionId: string) {
      return asUser(userId, async (tx) => {
        if (
          !(
            await tx.select({ id: sections.id }).from(sections).where(eq(sections.id, sectionId))
          )[0]
        )
          return false;
        await tx.insert(enrollments).values({ userId, sectionId }).onConflictDoNothing();
        return true;
      });
    },
    async unenroll(userId: string, sectionId: string) {
      await asUser(userId, (tx) =>
        tx
          .delete(enrollments)
          .where(and(eq(enrollments.userId, userId), eq(enrollments.sectionId, sectionId))),
      );
    },
  };
}
export type Repository = ReturnType<typeof createRepository>;
