# Recap

Recap will answer students' questions from their course slides and notes, with citations to the original pages. This repository currently contains the local Phase 0 workspace. Auth, uploads, retrieval and product screens are not implemented yet.

Read [project.md](project.md) for verified status and the next agent's handoff. Project rules live in [AGENTS.md](AGENTS.md); requirements, architecture and the task list live in [docs/](docs/).

## Run locally

Install Node 26.11.1, pnpm 12.25.1 and Docker with Compose. Start Docker Desktop, then run:

```sh
cp .env.example .env
# Use `openssl rand -hex 32` to generate a password, then set it in both database settings.
pnpm install --frozen-lockfile
pnpm db:up
pnpm db:migrate
pnpm dev
```

The empty React app runs at `http://127.0.0.1:5173`. The API returns `{"status":"ok","service":"api"}` at `http://127.0.0.1:3001/health`. The worker stays idle until Phase 2 adds ingestion jobs. `/health` checks the API process, not database or provider readiness.

The config package loads `.env` from the repository root regardless of the app's working directory. Set `DATABASE_URL` and `POSTGRES_PASSWORD` in that ignored file. Use a new random password and put the same value in both settings. Existing process environment values take precedence. Keep all secrets out of Git; server settings have no browser export.

Postgres listens on `127.0.0.1:54329`. Its database and user are `recap`. Compose requires the password from `.env`; use separate credentials for any deployment.

Ctrl-C stops the web, API and worker. `pnpm db:down` stops Postgres while keeping its named volume. Do not add `--volumes` unless you intend to delete the local database.

## Verify

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`pnpm format` applies Prettier. Tests use Vitest and exercise the config and API over HTTP without cloud services. GitHub Actions runs the same checks plus the pgvector migration.

`pnpm db:generate` generates Drizzle migrations after schema changes. Review the generated SQL, then use `pnpm db:migrate`. Both commands build the config package first, so they work before a full application build. Tooling accepts only the local `recap` database on port 54329, rejects URL connection overrides, and refuses production mode. Add an explicit dev deployment workflow when cloud setup is authorized. Do not use `drizzle-kit push` or manual database edits.

`pnpm eval` is reserved for Phase 3. It exits with code 2 and explains that the pipeline, golden set and baseline do not exist yet. There are no reported quality scores.

## Next phase

Phase 1 requires an agreed local/dev Supabase Auth setup and the owner's answers to `/impeccable init`. Plain Postgres does not supply Supabase Auth or Storage. [UI component research](docs/ui-component-research.md) records Aceternity UI and React Bits candidates; no component or design direction has been selected.

[Dependency reasons](docs/dependencies.md), [skill sources](docs/skills.md), and [local database decision](docs/adr/0000-local-development.md) explain the bootstrap choices.
