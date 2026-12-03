# Recap: Agent Guide

Read this file first. Then read `project.md`, `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md` and `docs/TASKS.md`. Work on **one task at a time**, in order, and tick it off when its acceptance criteria pass. Keep `project.md` current so other agents can resume the work. Record your scope before editing shared files.

## Project metadata

| Key          | Value                                                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name         | Recap                                                                                                                                                                |
| One-liner    | Exam-prep copilot where students upload course slides and notes (including handwritten), then ask questions by text or voice and get answers cited to the exact page |
| Owner        | Chirag, solo developer, third-year CSE student at IIIT Sri City                                                                                                      |
| Target users | Students enrolled in specific course sections at IIIT Sri City. Pilot with 2-3 courses.                                                                              |
| Status       | See `project.md` for verified status. Start at Phase 0 in `docs/TASKS.md`.                                                                                           |
| Timeline     | About 6-8 weeks. First release to real users at the end of Phase 3.                                                                                                  |
| Goals        | Real weekly active users on campus; measured RAG quality with an eval gate in CI; portfolio-grade SDE + GenAI project                                                |
| Platforms    | Web (React), mobile (Expo / React Native), Node API, background worker                                                                                               |
| Language     | TypeScript (strict) everywhere. Python only for `evals/`.                                                                                                            |
| Runtime      | Current Node.js LTS, pnpm workspaces                                                                                                                                 |

## Stack decisions (final, do not swap without asking)

- **Web:** React 19 + Vite, React Router, TanStack Query (server state), Zustand (UI state), Tailwind, shadcn/ui.
- **Mobile:** Expo (React Native) + Expo Router. Uses camera scanning, push notifications and offline flashcards.
- **API:** Express 5 + Zod validation. Server-Sent Events for streamed text answers, `ws` for voice.
- **Worker:** Node process consuming `pg-boss` jobs (Postgres-backed queue).
- **Database:** Postgres + pgvector (Supabase), Drizzle ORM and migrations. Owner selected Docker Compose for local Postgres.
- **Auth:** Supabase Auth, Google sign-in restricted to the college email domain.
- **Storage:** Supabase Storage (or any S3-compatible bucket) for original files and page images.
- **AI:** Thin provider-agnostic adapters in `packages/ai` (LLM, embeddings, vision, reranker, speech-to-text, text-to-speech). The Vercel AI SDK may be used inside the adapters.
- **Evals:** Python (Ragas or custom scripts) in `evals/`, run in CI.
- **Hosting:** Static web on Vercel. API and worker on an always-on service (Render / Railway / Fly). Voice WebSockets and workers must NOT run as serverless functions.

**Do not use:** NestJS, Next.js, Prisma, LangChain, LlamaIndex or any heavy LLM framework. Do not add a dependency without a one-line justification in the PR description. Until a PR exists, record justifications in `docs/dependencies.md`.

## Repo layout

```text
recap/
  AGENTS.md
  project.md                 shared status and work ledger
  docs/                      REQUIREMENTS.md, ARCHITECTURE.md, TASKS.md, adr/
  apps/
    web/                     React + Vite
    mobile/                  Expo app (Phase 5)
    api/                     Express 5 API (+ voice WebSocket in Phase 7)
    worker/                  pg-boss consumers (ingestion, OCR, embeddings)
  packages/
    types/                   shared TS types + Zod schemas (single source of truth)
    db/                      Drizzle schema, migrations, repositories
    ai/                      provider adapters + interfaces
    rag/                     chunking, retrieval, rerank, prompt building, citation validation
    api-client/              typed client used by web and mobile
    config/                  shared tsconfig, eslint config, env validation
  evals/                     Python harness + golden/*.jsonl question sets
  .agents/skills/            project and installed third-party skills
  .agent/skills              relative symlink to .agents/skills for Antigravity
```

## Commands (create these scripts in Phase 0)

```sh
pnpm install
pnpm dev            # web + api + worker together
pnpm build
pnpm typecheck
pnpm lint
pnpm test           # Vitest
pnpm db:generate    # drizzle-kit generate
pnpm db:migrate
pnpm eval           # runs evals/ against the current pipeline
```

## Conventions

- TypeScript `strict: true`. No `any`; use `unknown` and narrow. No non-null assertions without a comment.
- Validate every external input (HTTP body, query, env, model output, job payload) with Zod at the boundary. Types are inferred from schemas in `packages/types`.
- ESM only. Named exports preferred. One responsibility per module.
- Config comes from a Zod-validated env module in `packages/config`. Never read `process.env` anywhere else.
- Errors: throw typed `AppError` (code, httpStatus, safe message). One Express error middleware turns them into JSON. Never leak stack traces or model prompts to clients.
- Logging: `pino`, structured JSON, request id on every request log line. Never log document text, transcripts, tokens or emails.
- Database changes only through Drizzle migrations. Never edit the database by hand.
- Tests: Vitest for units. Add an integration test for every API route and every pipeline stage. Mock model providers behind adapter interfaces.
- Formatting: Prettier and ESLint, enforced in CI. Conventional commits (`feat:`, `fix:`, `chore:` ...). Small, reviewable changes.
- Verify library APIs against current official documentation before using them. Do not rely on memory for versions or signatures. Pin exact versions for anything security-sensitive.

## Skills and how to use them (mandatory where stated)

Skills are folders with a `SKILL.md` that give specialized instructions on demand. Where this section says to load a skill, it is not optional.

### Precedence

1. Direct instructions from the owner in the current conversation.
2. This file, then `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md` and `docs/TASKS.md`.
3. Skills.

If a skill conflicts with 1 or 2 (for example it recommends Next.js, NestJS, Prisma, or a different project structure), follow 1 and 2, skip that part of the skill, and mention the conflict in your task summary.

### Per-task loop (every task in `docs/TASKS.md`)

1. **Announce** skills before writing code (names only, one line).
2. **Plan:** load `writing-plans` for tasks touching more than one file or package, then `executing-plans`. Pause for the owner at the end of each phase.
3. **Build test-first:** load `test-driven-development` for logic in `packages/*`, `apps/api` and `apps/worker`. Pure styling changes are exempt.
4. **Load domain skills** from the routing table before touching that area.
5. **On any failure,** load `systematic-debugging` before changing code. No guess-and-patch loops.
6. **Before saying done,** load `verification-before-completion`. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm eval` if retrieval, prompts, chunking or ingestion changed. Report real output.
7. **Summarize:** skills loaded, commands and results, anything unverified. Update `project.md`.

### Skill routing table

| When you are about to...                                                                                                                                         | Load                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Plan or start a phase or task                                                                                                                                    | `writing-plans`, `executing-plans`                                                                                    |
| Write or change logic or API routes                                                                                                                              | `test-driven-development`                                                                                             |
| Hit a bug, failing test or flaky behavior                                                                                                                        | `systematic-debugging`                                                                                                |
| Claim a task is complete                                                                                                                                         | `verification-before-completion`                                                                                      |
| Create or alter tables, indexes, migrations, RLS policies or pgvector queries                                                                                    | `supabase-postgres-best-practices` and `supabase`                                                                     |
| Work on Supabase Auth, Storage, CLI or RLS behavior                                                                                                              | `supabase`                                                                                                            |
| Change chunking, embeddings, retrieval, reranking, prompts, citation validation, abstention, handwriting transcription, quiz or tutor generation, or golden sets | `recap-rag-evals` in `.agents/skills/`                                                                                |
| Build or restyle web UI                                                                                                                                          | `impeccable` (read `PRODUCT.md` and `DESIGN.md` first)                                                                |
| Write or change user-visible text (labels, empty states, errors, chart titles, notifications)                                                                    | `unslop-ui`                                                                                                           |
| Work in `apps/mobile`                                                                                                                                            | `expo-router`, `expo-data-fetching`, `expo-native-ui`, `expo-design-system`. Expo skills apply to `apps/mobile` only. |
| Structure or optimize React components in `apps/web`                                                                                                             | `vercel-react-best-practices` (ignore Next.js-specific advice)                                                        |
| Write README, docs, ADRs or code comments                                                                                                                        | installed prose de-slop skill (`stop-slop`; the global `unslop` is UI-focused)                                        |

Phase-by-phase lists are in `docs/TASKS.md`.

### Design rules for UI work

- **First UI task:** run `/impeccable init` together with the owner. Ask its questions; do not invent audience, brand or tone. Commit generated `PRODUCT.md` and `DESIGN.md` at the repo root and read both before every UI task.
- **After any screen:** run `/impeccable critique`, then `/impeccable audit` (accessibility, performance, responsive), fix findings, and finish with `/impeccable polish` before release.
- **Copy pass:** run `unslop-ui` on every screen's text.
- **No template look:** generic gradients, identical card grids, decorative icons and placeholder-style copy are rejected. `DESIGN.md` decides the look.
- **Give extra care** to citation preview, upload progress and voice UI. They are the product.
- The owner requested Aceternity UI and React Bits research. Choose reusable pieces against the agreed design and accessibility/performance needs.

### Skill hygiene

- Do not install, update or remove skills without owner authorization. The owner authorized initial missing-skill setup on 2026-12-03; this does not authorize future upgrades.
- Load only skills for the current task, not everything.
- Read each `SKILL.md` fully before applying. If it needs unavailable tools or network access, say so.
- If missing, say "skill X not installed" and follow this file. Do not improvise skill content from memory.
- Verify APIs against official docs even when a skill shows them.
- Record installed sources and revisions in `docs/skills.md`.

### Owner setup checklist (once, before Phase 0)

Verify commands against upstream READMEs and skim each `SKILL.md` before installing.

- Superpowers workflow skills: follow `obra/superpowers` instructions for your agent.
- Impeccable: follow `pbakaus/impeccable` instructions for your agent. Original Antigravity setup used `dist/antigravity/.agent`; verify the current distribution layout.
- `unslop-ui`: `npx skills add felipebasurto/unslop-ui -g`.
- Supabase: `npx skills add supabase/agent-skills`.
- Expo (before Phase 5): `npx skills@latest add expo/skills --skill '*'`.
- Prose: choose `unslop` or `stop-slop` that actually covers prose.
- `recap-rag-evals` lives in `.agents/skills/`, also exposed through `.agent/skills/`. Copy to another agent's skill folder if needed.

## Domain glossary

- **Course / Section / Instructor / Term:** a student belongs to sections (one course, instructor and term). All content is section-scoped.
- **Material:** one uploaded file (PDF/PPTX slides, typed notes, photos/scans of handwriting).
- **Page:** one slide or note page. Always retains its original page image.
- **Chunk:** indexed page text with embedding and full-text vector.
- **Source tier:** `official_slides` > `typed_notes` > `handwritten_notes`, for ranking and source labels.
- **Citation:** answer link to a page and chunk, shown as a page-image preview.

## Guardrails: never do these

**Data and security**

- Never commit secrets or `.env` files. Keep `.env.example` current.
- Never query chunks, pages or materials without a `section_id` scope the user is enrolled in. Check enrollment in middleware and again through Postgres RLS.
- Never expose the Supabase service-role key to web or mobile.
- Never run destructive migrations or write scripts against any database except local or dev. Database tools must point at dev, not production.
- Never store raw voice audio by default.

**AI behavior**

- Every generated answer cites retrieved pages. Reject citations outside the retrieved chunks.
- Below the confidence threshold, say you do not know. Do not guess.
- Compute arithmetic and quiz scores in code, never with the LLM.
- Tutor mode: assignment/lab questions get hints and concepts, not complete solutions.
- Official slides rank above notes. Show source conflicts instead of silently choosing.

**Process**

- Do not start the next task until acceptance passes and CI is green. When hosted CI is deferred, run identical checks locally and record that distinction.
- Ask a short question about ambiguous requirements instead of inventing behavior.
- Record significant decisions as short ADRs in `docs/adr/` (context, decision, consequences).
- Work locally until the owner requests cloud setup or a Git remote.

## Definition of done (every task)

1. Acceptance criteria in `docs/TASKS.md` are met.
2. `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.
3. Add env vars to `.env.example` and config module.
4. Update docs, task checkboxes and `project.md`.
5. Retrieval/prompt changes pass `pnpm eval` without regression against the last recorded baseline.
