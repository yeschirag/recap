# Phase 1: Auth and section scoping

1. Start Docker-backed local Supabase alongside the existing standalone Postgres. Use its real `auth.users`, `auth.uid()` and `authenticated` role. Keep Drizzle as the only application migration owner.
2. Add profiles, courses, instructors, terms, sections and enrollments. Enable RLS and explicit grants. Permit users to manage their own enrollments without allowing course-rep or role escalation. Catalog discovery is available to college users; protected section data requires enrollment.
3. Verify bearer tokens with Supabase Auth `getUser`. Require verified email and the configured exact college domain. Use a per-request database transaction with `SET LOCAL ROLE authenticated` and transaction-local JWT claims, so API queries are subject to RLS too.
4. Add shared Zod schemas, typed client, profile/catalog/enrollment endpoints, and one reusable enrollment middleware. Test HTTP boundaries and direct Postgres access under RLS, including role escalation, forged identities and revoked enrollment.
5. Add an idempotent catalog seed loader. Populate real pilot data only after the owner supplies courses, instructors and term.
6. Build login and section picker after product confirmation. Configure Google OAuth and before-user-created domain enforcement; document credentials the owner must supply.
7. Run typecheck, lint, unit/API tests, real local database integration tests and build. Update task status and project ledger with evidence and remaining external setup.

Google OAuth secrets must remain local. No cloud project is created. Local test fixtures are clearly separate from the pilot catalog.
