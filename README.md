# Recap

Recap will answer students' questions from their course slides and notes, with citations to the original pages. Phase 1 now includes verified college-account access, section enrollment and a course picker backed by IIIT Sri City's published 2025 curriculum. Uploads and retrieval start in later phases. Google OAuth still needs owner credentials; the login screen reports that setup state.

Read [project.md](project.md) for verified status and the next agent's handoff. Project rules live in [AGENTS.md](AGENTS.md); requirements, architecture and the task list live in [docs/](docs/).

## Run locally

Install Node 26.11.1, pnpm 12.25.1 and Docker with Compose. Start Docker Desktop, then run:

```sh
pnpm install --frozen-lockfile
pnpm auth:up
pnpm local:env
pnpm auth:setup
pnpm db:seed
pnpm dev
```

The app runs at `http://127.0.0.1:5173`. The API returns `{"status":"ok","service":"api"}` at `http://127.0.0.1:3001/health`. The worker stays idle until Phase 2 adds ingestion jobs. `/health` checks the API process, not database or provider readiness. Run `pnpm test:integration` to test real local Supabase Auth, HTTP access and direct Postgres RLS. See [Phase 1 setup](docs/phase-1-setup.md) for Google OAuth and curriculum details.

The config package loads `.env` from the repository root regardless of the app's working directory. `local:env` creates it from the local Supabase CLI without printing credentials and refuses to overwrite an existing file. Existing process environment values take precedence. Keep all secrets out of Git; server settings have no browser export.

Phase 1 Supabase Postgres listens on `127.0.0.1:54322`, with Auth at `http://127.0.0.1:54321`. The older standalone Compose database uses port 54329; it lacks Supabase Auth schemas and cannot run the Phase 1 migrations.

Ctrl-C stops the web, API and worker. `pnpm auth:down` stops local Supabase and keeps its data. Avoid database reset commands unless you intend to remove disposable local data.

## Verify

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`pnpm format` applies Prettier. Tests use Vitest and exercise the config and API over HTTP without cloud services. GitHub Actions runs the same checks plus the pgvector migration.

`pnpm db:generate` generates Drizzle migrations after schema changes. Review the generated SQL, then use `pnpm db:migrate` for a configured local Supabase database. `pnpm auth:setup` also applies migrations and sets the college domain policy. Migration tooling accepts only local endpoints, rejects URL connection overrides, and refuses production mode. Do not use `drizzle-kit push` or manual schema edits.

`pnpm eval` is reserved for Phase 3. It exits with code 2 and explains that the pipeline, golden set and baseline do not exist yet. There are no reported quality scores.

## Next phase

The owner confirmed the first UI's audience and selected a warm-paper study-desk direction, recorded in `PRODUCT.md` and `DESIGN.md`. Local Supabase provides real Auth and RLS for Phase 1; Google provider credentials and real teaching assignments remain owner setup items. [UI component research](docs/ui-component-research.md) records Aceternity UI and React Bits candidates for later upload and citation surfaces.

[Dependency reasons](docs/dependencies.md), [skill sources](docs/skills.md), and [local database decision](docs/adr/0000-local-development.md) explain the bootstrap choices.
