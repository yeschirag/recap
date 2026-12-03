# Phase 1 local setup

Recap uses local Supabase for Auth and Postgres, with application migrations owned by Drizzle. The older standalone Compose database remains available for the Phase 0 spike but cannot run the auth-dependent application migrations. No cloud project is required.

## Start the app

```sh
pnpm install --frozen-lockfile
pnpm auth:up
pnpm local:env
pnpm auth:setup
pnpm db:seed
pnpm dev
```

`local:env` creates an ignored `.env` with mode 0600 and refuses to overwrite an existing file. It uses only credentials reported by the local Supabase CLI. The initial domain is `iiits.in`, based on the owner's college email; confirm it before opening access. For an existing `.env`, set `DATABASE_URL` to the local Supabase database on port 54322, set its public Auth URL/key and `ALLOWED_EMAIL_DOMAIN`, then run `auth:setup`. Do not print service-role keys into logs or put them in browser configuration.

`auth:setup` applies Drizzle migrations, then configures the exact allowed domain in a private database table used by the signup hook and RLS. Re-run it after a domain change. Restart the API after environment changes. The signup hook fails closed until setup completes.

`pnpm auth:down` stops local services and preserves data. `supabase db reset` does not know about Drizzle's application migration history; do not use it for normal setup. Reapply `auth:setup` after deliberately resetting a disposable local database.

## Google OAuth

For local testing before OAuth setup, run `pnpm dev:account`, then restart `pnpm dev`. This creates or rotates an explicitly marked local student account, prints its credentials once, saves them in ignored `.recap-test-login.json` (mode 0600), and enables the local test login form. It also adds sections labeled `Demo`, with a local demo instructor and term, for the seeded courses. These are test fixtures, not actual teaching assignments. The form is absent from production builds, and the API advertises it only for an opted-in development server using the local Supabase endpoints. Login uses real Auth passwords and the usual verified-email/domain checks; it does not bypass API authentication or RLS.

The committed local provider config leaves Google disabled until credentials exist. The UI also disables its button until `GOOGLE_AUTH_ENABLED=true`; this flag alone does not configure Google.

1. Create a Google OAuth web client for this project. Add `http://127.0.0.1:54321/auth/v1/callback` as an authorized redirect URI and the web origin `http://127.0.0.1:5173`. Configure consent/audience for the intended college accounts.
2. Put the client ID and secret in the ignored root `.env` as `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`. Do not paste them into tracked files or chat.
3. Add the following provider section to `supabase/config.toml`, referencing environment values rather than literal credentials:

```toml
[auth.external.google]
enabled = true
client_id = "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID)"
secret = "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET)"
redirect_uri = "http://127.0.0.1:54321/auth/v1/callback"
skip_nonce_check = false
```

4. Set `GOOGLE_AUTH_ENABLED=true` in `.env`, restart local Supabase and the API, and test Google sign-in on a college and an external account. Post-login redirects are limited to the local callback configured in Supabase. The browser's `hd` parameter is a selection hint; the signup hook, API verified-email check and database RLS enforce access.

The API verifies bearer tokens with Auth `getUser`; it does not trust a browser-decoded token or user-editable metadata. Local password sign-in is used only for automated Auth fixtures, not offered as a product login. A deployment must disable unwanted public sign-in methods and verify its Google flow separately.

## Course catalog

The owner requested semesters 1–4 of CSE, AI & DS and ECE. The seed records 73 curriculum entries from the institute's official 2025 pages, retrieved 2026-12-04:

- [CSE](https://iiits.ac.in/academics/b-tech-programme/computer-science-engineering/b-tech-cse-curriculum-2025/)
- [AI & DS](https://iiits.ac.in/academics/b-tech-programme/artificial-intelligence-and-data-science/b-tech-ai-ds-curriculum-2025/)
- [ECE](https://iiits.ac.in/academics/b-tech-programme/electronics-communication-engineering/b-tech-ece-curriculum-2025/)

The snapshot is `packages/db/data/iiits-curriculum-2025.json`. Repeated courses share their published course code where available; entries retain program, semester, source URL and curriculum year. Missing codes remain null in curriculum metadata; private `RECAP-…` identifiers keep those courses stable without presenting invented official codes. Generic SSHAM/SEED slots retain the source's label. The pages describe curricula, not current teaching sections, instructors, cohort assignments or term dates. Those must be supplied before students can join real sections. The UI shows this empty state explicitly.

`pnpm db:seed` is transactional and safe to repeat. It adds courses and curriculum placements only. It never enrolls users or invents teaching assignments.

## Verification

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm test:integration
pnpm build
```

The normal test suite skips real-service tests; `test:integration` explicitly enables them and requires the local CLI stack. It creates disposable Auth users, two test courses and test sections, then removes them and restores the prior domain setting. Run it against the isolated local stack while other agents are not using that stack. It never targets a remote database.

Integration coverage includes forged tokens, non-college signup rejection, unverified/external direct database access, own-profile reads, exact query/body validation, enrollment idempotency, cross-user/cross-section denial, privilege escalation and access after unenrollment. Playwright verification also drove all 12 program/semester filters, real join/leave actions and sign-out at desktop and mobile sizes. Google redirects have not been verified without credentials.

## Authorization model

Catalog metadata is discoverable before enrollment so users can find a section. Enrollment rows and profiles are private to their owner. Every authenticated repository query runs in a transaction with the `authenticated` role and transaction-local verified user claims. No request identity remains on a released connection. Profile provisioning uses a privileged connection only after the API verifies identity and domain; it never copies a role from user metadata. The only privileged SQL helpers read trusted Auth records or enforce signup policy, have an empty search path and explicit execute grants. Future material/page/chunk tables need their own section-based RLS policies when introduced.
