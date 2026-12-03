REVOKE ALL ON public.profiles, public.courses, public.instructors, public.terms, public.sections, public.enrollments FROM anon, authenticated;
GRANT SELECT ON public.profiles, public.courses, public.instructors, public.terms, public.sections, public.enrollments TO authenticated;
GRANT INSERT (user_id, section_id), DELETE ON public.enrollments TO authenticated;
