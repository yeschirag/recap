-- Drizzle explicitly names defaulted columns in INSERT; RLS still enforces is_course_rep = false.
GRANT INSERT ON public.enrollments TO authenticated;
REVOKE ALL ON public.curriculum_entries FROM anon, authenticated;
GRANT SELECT ON public.curriculum_entries TO authenticated;
