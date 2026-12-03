# 0002: Local Auth, RLS and curriculum provenance

Date: 2026-12-04

Status: Accepted

## Context

Plain Postgres does not provide Supabase Auth records, roles or JWT helpers. Phase 1 needs real Auth verification and database isolation tests. The owner requested local work and the first four semesters of all three IIIT Sri City programs, sourced from the institute's website.

## Decision

Use Docker-backed local Supabase on ports 54321/54322. Keep standalone Phase 0 Compose data intact. Drizzle owns all application migrations, including SQL helpers and grants. The local migration allowlist accepts this fixed local endpoint, never a remote URL or connection-override query.

Verify tokens through Auth `getUser`, require verified email and an exact configured domain, and repeat college eligibility against trusted Auth rows in RLS. Require email confirmation even for the local email provider; an unproven address must not produce a usable session. The Google UI's hosted-domain hint is not an authorization rule.

Run repository operations with transaction-local authenticated role and verified subject. Limit privileged application operations to profile provisioning after verification. Private SECURITY DEFINER helpers have fixed empty search paths and explicit grants because authenticated users cannot read Auth records. Self-enrollment can never set course-rep or profile roles.

Catalog metadata must be discoverable to find a section; profiles and enrollment rows remain private. Add a curriculum-entry table for program, semester, curriculum year, official code and source URL. Keep missing official codes null; use internal stable identifiers for the course table's unique code. Do not guess instructors, term dates or sections from curricula.

## Consequences

Local integration tests exercise real sessions, signup restrictions and direct RLS. They require an isolated local stack and restore test data. Google OAuth needs owner-supplied credentials and manual provider configuration; the UI reports this state. Students can browse the seeded catalog once signed in, but cannot enroll in a real section until teaching assignments are supplied. The browser test uses temporary labeled fixtures and deletes them.

Domain changes require `pnpm auth:setup` and an API restart. Deployment needs a separate reviewed migration target, Google provider verification, and restricted database credentials. Nothing here configures a cloud project.
