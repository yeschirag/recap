# 0000: Local database and bootstrap boundary

Date: 2026-12-03

Status: Accepted

## Context

The owner selected Docker and asked to do all current work locally. Recap still needs Supabase Auth and Storage in Phase 1. The repository has no Git remote. The document-parsing decision keeps the reserved name `0001-document-parsing.md`.

## Decision

Use Docker Compose with Postgres 17 and pgvector 0.8.7. Bind the database to `127.0.0.1:54329` to avoid common local Postgres/Supabase ports. Use a named volume so stopping the container preserves data. Read the database password from the ignored local `.env`; CI generates a temporary password at runtime. Never store either value in tracked files.

Manage database changes through Drizzle. Its custom migration mechanism enables the vector extension because Drizzle does not model extension activation as a table declaration. Application tables start in Phase 1; no vector column exists yet. Select the embedding model and dimension before generating the first migration that contains embeddings.

Restrict migration tooling to the local `recap` database on port 54329. Reject production mode and URL query/fragment overrides so an inherited `DATABASE_URL` cannot redirect bootstrap migrations to another environment. A future cloud migration workflow needs a separate, reviewed target policy.

Use the installed Node 26 LTS and pnpm 12. Pin TypeScript 6.0.3 because the current typescript-eslint peer range excludes TypeScript 7. Pin package versions and commit the lockfile.

## Consequences

Local Phase 0 runs without Supabase credentials. The local database does not provide `auth.users`, `auth.uid()`, OAuth or object storage. Before Phase 1 RLS integration tests, configure a separate dev Supabase project or a full local Supabase stack with the owner's agreement. Do not fake successful auth/RLS checks against plain Postgres.

Supabase cloud setup remains deferred. The owner has since requested the initial GitHub remote; the first push triggers hosted CI. Product UI and its Impeccable initialization remain at the Phase 1 boundary.

## Sources

- [Node release status](https://nodejs.org/en/about/previous-releases)
- [pgvector Docker images](https://github.com/pgvector/pgvector#docker)
- [Drizzle custom migrations](https://orm.drizzle.team/docs/drizzle-kit-generate#custom-migrations)
- [TypeScript ESLint supported versions](https://typescript-eslint.io/users/dependency-versions/)
