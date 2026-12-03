import { z } from 'zod';

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('api'),
});

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().uuid(),
  }),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;

export const uuidSchema = z.string().uuid();
export const roleSchema = z.enum(['student', 'contributor', 'course_rep', 'admin']);
export const profileSchema = z.object({
  id: uuidSchema,
  email: z.email(),
  displayName: z.string().nullable(),
  role: roleSchema,
});
export const curriculumEntrySchema = z.object({
  program: z.enum(['CSE', 'AIDS', 'ECE']),
  semester: z.number().int().min(1).max(4),
  curriculumYear: z.literal(2025),
  officialCode: z.string().nullable(),
  sourceUrl: z.url(),
  category: z.string(),
  title: z.string(),
});
export const curriculumSnapshotSchema = z.object({
  retrievedOn: z.string(),
  entries: z.array(curriculumEntrySchema),
});
export const offeringSchema = curriculumEntrySchema.omit({ title: true, category: true });
export const courseSchema = z.object({
  id: uuidSchema,
  code: z.string(),
  title: z.string(),
  offerings: z.array(offeringSchema).default([]),
});
export const sectionSchema = z.object({
  id: uuidSchema,
  courseId: uuidSchema,
  label: z.string(),
  instructor: z.string(),
  term: z.string(),
  enrolled: z.boolean(),
});
export const enrollmentRequestSchema = z.strictObject({ sectionId: uuidSchema });
export const sectionQuerySchema = z.strictObject({ courseId: uuidSchema });
export const coursesResponseSchema = z.array(courseSchema);
export const sectionsResponseSchema = z.array(sectionSchema);
export const publicConfigSchema = z.object({
  devPasswordLoginEnabled: z.boolean().optional(),
  googleEnabled: z.boolean().optional(),
  supabaseUrl: z.url(),
  supabaseKey: z.string().min(1),
  allowedEmailDomain: z.string().min(1),
});
export type Profile = z.infer<typeof profileSchema>;
export type Course = z.infer<typeof courseSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type PublicConfig = z.infer<typeof publicConfigSchema>;
