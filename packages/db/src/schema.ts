import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgPolicy,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { authenticatedRole, authUsers } from 'drizzle-orm/supabase';

export const userRole = pgEnum('user_role', ['student', 'contributor', 'course_rep', 'admin']);
const member = sql`(select private.is_college_user())`;
const own = sql`(select auth.uid())`;
const catalogRead = (name: string) =>
  pgPolicy(name, { for: 'select', to: authenticatedRole, using: member });

export const profiles = pgTable(
  'profiles',
  {
    id: uuid()
      .primaryKey()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    email: text().notNull().unique(),
    displayName: text('display_name'),
    role: userRole().notNull().default('student'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    pgPolicy('profiles_read_own', {
      for: 'select',
      to: authenticatedRole,
      using: sql`${t.id} = ${own} and ${member}`,
    }),
  ],
).enableRLS();

export const courses = pgTable(
  'courses',
  {
    id: uuid().primaryKey().defaultRandom(),
    code: text().notNull().unique(),
    title: text().notNull(),
  },
  () => [catalogRead('courses_read')],
).enableRLS();
export const instructors = pgTable(
  'instructors',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
  },
  () => [catalogRead('instructors_read')],
).enableRLS();
export const terms = pgTable(
  'terms',
  {
    id: uuid().primaryKey().defaultRandom(),
    label: text().notNull().unique(),
    startsOn: date('starts_on'),
    endsOn: date('ends_on'),
  },
  () => [catalogRead('terms_read')],
).enableRLS();
export const sections = pgTable(
  'sections',
  {
    id: uuid().primaryKey().defaultRandom(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id),
    instructorId: uuid('instructor_id')
      .notNull()
      .references(() => instructors.id),
    termId: uuid('term_id')
      .notNull()
      .references(() => terms.id),
    label: text().notNull(),
  },
  (t) => [
    unique('section_course_term_label').on(t.courseId, t.termId, t.label),
    index('sections_instructor_idx').on(t.instructorId),
    index('sections_term_idx').on(t.termId),
    catalogRead('sections_catalog_read'),
  ],
).enableRLS();
export const enrollments = pgTable(
  'enrollments',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    sectionId: uuid('section_id')
      .notNull()
      .references(() => sections.id, { onDelete: 'cascade' }),
    isCourseRep: boolean('is_course_rep').notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.sectionId] }),
    index('enrollments_section_idx').on(t.sectionId),
    pgPolicy('enrollments_read_own', {
      for: 'select',
      to: authenticatedRole,
      using: sql`${t.userId} = ${own} and ${member}`,
    }),
    pgPolicy('enrollments_join_own', {
      for: 'insert',
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${own} and ${t.isCourseRep} = false and ${member}`,
    }),
    pgPolicy('enrollments_leave_own', {
      for: 'delete',
      to: authenticatedRole,
      using: sql`${t.userId} = ${own} and ${member}`,
    }),
  ],
).enableRLS();

export const curriculumEntries = pgTable(
  'curriculum_entries',
  {
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    program: text().notNull(),
    semester: integer().notNull(),
    curriculumYear: integer('curriculum_year').notNull(),
    officialCode: text('official_code'),
    sourceUrl: text('source_url').notNull(),
    category: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.courseId, t.program, t.semester, t.curriculumYear] }),
    catalogRead('curriculum_read'),
  ],
).enableRLS();
