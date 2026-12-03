# Recap project status

Last updated: 2026-12-04 (Asia/Kolkata)

## Current work

2026-12-04: The course workspace and full web UI preview are implemented and verified locally. The paper/ink/olive design is retained. Course selection and real enrollment lead to a route-addressable workspace with Overview, Materials, Ask Recap and Practice. Uploads, source pages, Q&A and study tools use explicit interface previews; ingestion is paused. Independent finish review returned **ship** for this UI preview. See `docs/ui-workspace.md` for behavior and component decisions.

Workspace/test-login implementation `2034aa2` is pushed to `origin/main`. The exact staged snapshot was exported and independently passed frozen installation, typecheck, lint, 43 tests and build without the paused ingestion files. [Hosted CI run 47192922755](https://github.com/yeschirag/recap/actions/runs/47192922755) passed, including real Auth/RLS integration, repeat seeding and pgvector verification. The status-only follow-up changes this log, not the verified implementation.

Early Phase 2 scaffolding (material/page schema declarations, repository and queue helpers, shared types and dependencies) remains uncommitted and inactive; no ingestion migration or upload route has been applied. Prior local-test-login changes and credentials remain intact. No real decks are available. `pnpm eval` exits 2 because its Phase 3 harness and baseline do not exist.

2026-12-04: Phase 1 local implementation is present: local Supabase Auth, Drizzle catalog/profile/enrollment schema and RLS, verified-token API middleware, enrollment routes, typed client and login/course-picker UI. Official IIIT Sri City 2025 curricula seed 38 courses across 73 entries for semesters 1–4 of CSE, AI & DS and ECE. The owner explicitly left Google OAuth credentials pending; the login button reports this state. The public curricula do not supply real teaching-section/instructor/term assignments, so no such assignments were invented. Final verification is recorded below. The owner withdrew earlier agent-guide instructions.

Keep credentials out of tracked files and do not stage `.env`. The active workspace is `/Users/yeschirag/Desktop/projects/Recap`. Local Supabase and `pnpm dev` are running. Phase 1 implementation commit `5073f48` is pushed to `origin/main` and hosted CI passed. Google setup remains deferred and real teaching assignments remain outstanding.

The owner authorized restoring the agent guide, reorganizing docs, installing missing skills, workspace tooling, and Docker Compose Postgres + pgvector. The owner also requested Aceternity UI / React Bits research and this persistent work log.

## Observed starting state

- Seven Markdown files; no application code. `AGENTS.md` duplicates the architecture.
- Git already initialized, no commits or remote.
- Node 26.11.1 (current LTS), pnpm 12.25.1, npm 11.20.0 available.
- Docker Desktop started; engine now responds (29.9.2).
- `unslop` installed globally is a UI skill; adding `stop-slop` for prose.

## Plan and decisions

- Complete local Phase 0 acceptance, then pause at the phase boundary specified by the owner's guide.
- Preserve the stack: React 19/Vite, Express 5, strict TypeScript, pnpm, Drizzle, Postgres/pgvector. Mobile implementation starts in Phase 5.
- Keep canonical project skills in `.agents/skills/`; expose `.agent/skills` as a relative symlink for Antigravity.
- Use `project.md` as the shared work ledger, per the owner's request. Install third-party skills at reviewed commit revisions and record provenance.
- Use Docker Compose for the local database. Supabase Auth/Storage and a separate dev project remain Phase 1 integration prerequisites.
- Do not invent a product design. Research components now; run Impeccable init with the owner before building a product screen.
- `main` is pushed to the requested public remote; hosted CI passed after the commit rewrite.

## Work log

### 2026-12-03 — Codex — Phase 0 in progress

- Read the existing architecture, requirements, tasks, and project eval skill.
- Verified tool versions and started Docker Desktop.
- Reviewed workflow and database skills and their upstream installation instructions.
- Researched the official Aceternity UI and React Bits component documentation.

## Next handoff

Use `/Users/yeschirag/Desktop/projects/Recap`. Local app: http://127.0.0.1:5173. Sign in with the existing ignored test credentials, choose a course, join its demo section and open the workspace. The UI flow is complete at preview scope; do not represent file selection as an upload or the authored Q&A as AI output. See `docs/ui-workspace.md`. Ingestion is paused by the owner, with inactive early scaffolding preserved locally. Google OAuth, cloud setup and real teaching assignments remain pending.

### 2026-12-03 — Recap rename and initial push

- Scope recorded before implementation: rename project branding and workspace package scopes, update the local database identity, keep local credentials in ignored `.env` only, audit staged content, then commit and push to the requested repository.
- The target repository was public and empty before the push. The rewritten initial commit is on `main`; GitHub lists only `yeschirag` as a contributor. No `.env` file exists in the worktree.
- Removed the stored local database password; local setup now reads it from ignored `.env`, and CI generates its password at runtime.
- Verification passed: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (37 tests), `pnpm build`, and `docker compose config --quiet`.
- Credential scan found no private keys or common token signatures. Its only credential-shaped match is the CI workflow constructing a runtime-only database URL from an ephemeral password.
- Staged audit covers 326 intended files; `.env`, build outputs, and `node_modules` are absent. Read-only review found no significant issues.
- Skills loaded: `writing-plans`, `stop-slop`, `systematic-debugging`, `executing-plans`, `test-driven-development`.
- Ruling: Continue in the current worktree because the repository has no base commit for the plan helper; do not create an unsanitized baseline commit.
- GitHub Actions passed on the rewritten commit (run `47022649987`); it emitted an upstream Node.js 20 deprecation warning for `pnpm/action-setup`.
- Status: rename, credential audit, initial commit, push, and hosted CI are complete. Phase 0 remains in progress.

### 2026-12-04 — Antigravity — Phase 0 verification and folder rename

- Confirmed all 16 skills from `AGENTS.md` and `docs/TASKS.md` are visible to Antigravity (`writing-plans`, `executing-plans`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `supabase`, `supabase-postgres-best-practices`, `recap-rag-evals`, `impeccable`, `unslop-ui`, `expo-router`, `expo-data-fetching`, `expo-native-ui`, `expo-design-system`, `vercel-react-best-practices`, `stop-slop`).
- Verified `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (6 files, 37 tests), and `pnpm build` passed prior to the `docs/TASKS.md` and `project.md` updates.
- Smoke-tested `pnpm dev` with an inline local `DATABASE_URL`: Vite served HTTP 200 on `127.0.0.1:5173`, API returned HTTP 200 `{"status":"ok","service":"api"}` on `GET /health`, worker logged idle startup, and `SIGINT` stopped the apps. Docker Desktop was offline during this session, so local Postgres migration was not re-run here (CI verified Postgres + pgvector on commit `a9ff5a9`).
- Ticked verified Phase 0 items in `docs/TASKS.md`; left the separate dev Supabase project and `/impeccable init` items open for Phase 1.
- The local workspace folder is now `/Users/yeschirag/Desktop/projects/Recap` (changed mid-turn while this session's shell CWD remained bound to `CourseLens`), so post-edit `pnpm lint` and committing `docs/TASKS.md` + `project.md` must be run from the reopened `Recap` workspace.
- Next: reopen `/Users/yeschirag/Desktop/projects/Recap`, verify `pnpm lint && pnpm typecheck && pnpm test`, commit `docs/TASKS.md` and `project.md`, confirm whether Phase 1 uses a dev Supabase project or local Supabase CLI (`supabase start`), and start Phase 1 Task 1 (`profiles`, `courses`, `instructors`, `terms`, `sections`, `enrollments`).

### 2026-12-04 — Codex — Recap verification and repository sync

- Resumed from `/Users/yeschirag/Desktop/projects/Recap`; the folder, project branding, package names and imports already use Recap / `@recap`.
- Confirmed `origin` points to `https://github.com/yeschirag/recap.git`. Preserved the existing verification commit and Antigravity's status corrections.
- Re-ran `pnpm typecheck`, `pnpm lint`, `pnpm test` (6 files, 37 tests) and `pnpm build`; all passed after the folder rename.
- Only `.env.example` is tracked among environment files. No application code changed during this sync.
- Supersedes the previous reopen/verify handoff: those local checks are now complete. Sync the verification commit and this status update to `origin/main`, then check the resulting hosted CI run.
- The owner withdrew the previously supplied agent-guide instructions in this conversation. Do not treat the earlier phase-pause requirement as a current owner instruction.

### 2026-12-04 — Codex — Phase 1 implementation

- Scope: real local Auth, college-domain enforcement, profiles/catalog/enrollments, API and direct-DB isolation, typed web client and working login/course-picker/join/leave UI.
- Started a Docker-backed local Supabase stack on 54321/54322. Kept the standalone Compose database untouched. Drizzle owns six new application migrations, including private Auth policy helpers and explicit grants.
- Added server-verified bearer tokens, exact-domain and verified-email checks, own-profile provisioning with student defaults, and transaction-local authenticated-role/JWT context for repository queries. Public request bodies cannot supply user IDs or roles.
- Added a before-user-created hook and private domain policy. An independent review caught the CLI default that auto-confirmed email signups; enabled confirmation and proved the vulnerability with a failing real-Auth regression before restarting and verifying the fix. An unproven college address now gets no usable session.
- User confirmed audience/no existing brand assets and selected warm paper, dark ink and compact course rows. Recorded PRODUCT.md and DESIGN.md. Impeccable's launcher lacked execute permission, so its context/detector were unavailable; used structured owner questions, direct code/screenshot inspection and a fresh independent finish reviewer.
- Retrieved all three official 2025 curriculum pages on 2026-12-04. Seeded 73 placements across 38 distinct courses; reran the seed without duplicates. Preserved missing published codes and source URLs. No instructors, term dates or teaching sections were invented.
- Playwright used disposable local Auth and teaching fixtures to verify desktop/mobile layout, all 12 program/semester filters, empty sections, real join/leave, sign-out and no browser page errors. Fixtures were removed afterward. Captures live in ignored `.impeccable/review/`; the local runner is `/tmp/playwright-test-recap-phase1.js`.
- Review fixes: mobile selection now focuses and reveals the section panel; sign-out label stays on one line; sign-out errors are visible. The installed SDK removes the local session before server revocation, so the UI distinguishes confirmed local sign-out from unconfirmed server revocation.
- The owner explicitly deferred Google OAuth setup. Do not claim Google redirects have passed. `docs/phase-1-setup.md` records the exact local callback and credential steps.
- CI now starts real local Supabase, runs Auth/RLS integration tests and reruns the catalog seed. Implementation commit `5073f48` passed [hosted CI run 47185386324](https://github.com/yeschirag/recap/actions/runs/47185386324), including all checks, real integration tests, two seed runs and pgvector verification. This status-only documentation follow-up does not change the verified implementation.
- Final local verification: `pnpm typecheck`, `pnpm lint`, `pnpm test` (42 passed; 9 service tests skipped here), `pnpm test:integration` (all 9 service tests passed), and `pnpm build` passed. Browser checks passed after all UI fixes; the independent finish review returned a scoped ship verdict. The web build reports one bundle-size advisory (~607 kB minified / ~175 kB gzip); no build failure.
- Google OAuth remains pending by the owner's explicit answer. Real teaching sections are unseeded because curriculum pages do not establish those facts. Next input needed for actual student enrollment: instructor, section label and academic term for the selected course offerings.

### 2026-12-04 — Codex — Local test login

- Owner requested test credentials and startup. Added an opt-in password form restricted to the local development stack and omitted from production builds. It signs in through real Supabase Auth; API verification and RLS still apply.
- `pnpm dev:account` creates or rotates the marked local student fixture, writes credentials to ignored `.recap-test-login.json` with mode 0600, and enables `DEV_PASSWORD_LOGIN_ENABLED` in ignored `.env`. No passwords are stored in this log or tracked source.
- Added clearly labeled `Demo` sections to all seeded courses with a local demo instructor and term, so enrollment can be tried without inventing real teaching assignments.
- Restarted web, API and worker at `http://127.0.0.1:5173`. Verified wrong-password feedback, real form login, demo join/leave, sign-out and mobile layout in Playwright. Typecheck, lint, build, 43 unit/API tests and 9 real Auth/RLS tests passed. These latest test-login source changes are local and uncommitted.
- Google OAuth remains deferred. Real teaching assignments are still needed for actual student enrollment; demo sections are local testing fixtures only.

### 2026-12-04 — Codex — Course workspace and full UI flow

- Owner chose UI work while ingestion is paused, then requested the course workspace and full flow. Extended the existing study-desk identity without changing the design system.
- Added enrolled-section workspace routes with Overview, Materials, Ask Recap and Practice. Direct links check real section membership; leaving a section blocks its workspace. Catalog, real local Auth and enrollment are retained.
- Built compact searchable/filterable source rows, authored page previews and citation navigation, picker/drop upload previews with validation and removable device-only metadata, sample Q&A with visit-only bookmarking, flashcards with review progress and a deterministic quiz with explanations/results/reset. Empty, invalid-file, permission, unknown-view and typed-question preview states are explicit. No file content is uploaded or processed, and no AI response is generated.
- Researched official shadcn/Radix, Aceternity File Upload and React Bits Stepper docs. Added exact Radix dialog and Lucide dependencies with justifications in `docs/ui-workspace.md`; other interactions use original React/CSS. Reduced motion is respected.
- Browser checks passed at 320, 390, 768, 1024 and 1440 px: real test login, joining/opening/leave access gate, direct reload, source pagination, Escape/focus restoration, search/filter/empty states, invalid/valid file selection and removal, sample question/citation/save, typed-question disclosure, all flashcards, quiz scoring/reset and sign-out. No page errors. Runner: `/tmp/playwright-test-recap-workspace.js`; captures: ignored `.impeccable/review/workspace-*.png`.
- Corrected dialog focus return, source-type label semantics, flashcard accessible descriptions/live announcements and muted-label contrast. Settled animations before final dialog captures. Independent review returned **ship** for the five captured views and supplied flow-test evidence; ingestion was outside review scope.
- Verification: `pnpm typecheck`, `pnpm lint`, `pnpm test` (43 passed, 9 service tests skipped), `pnpm test:integration` (all 9 passed), and `pnpm build` passed. The production web bundle has a size advisory (~685 kB minified / ~200 kB gzip). `pnpm eval` remains unavailable until its Phase 3 harness/baseline; this change adds no retrieval pipeline.
- Skills used: impeccable, animate and playwright-skill. Impeccable launcher/detector remained unavailable; inspected the existing product/design, code and rendered screenshots directly, followed by fresh independent review.
- Pushed the reviewed UI and prior local-test-login source as `2034aa2`. Verified the exact staged snapshot independently with frozen installation, typecheck, lint, tests and build. Preserved inactive ingestion scaffolding and its dependency changes in the working tree; it has not been migrated or connected. A staged credential check confirmed that ignored credentials and the actual test password were absent.
- Hosted CI run `47192922755` completed successfully for `2034aa2`, including all checks, real integration tests, two catalog seed runs and pgvector verification. The documentation follow-up records this result with `[skip ci]` and makes no implementation changes.
