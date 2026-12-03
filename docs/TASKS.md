# Recap: Build Plan

Work top to bottom. Tick a task only when its acceptance criteria pass and CI is green.
Phases 0-3 form the first release to real users. Later phases build on it.

## Skills by phase

Load these in addition to the per-task loop in `AGENTS.md` (`writing-plans`, `executing-plans`, `test-driven-development`, `systematic-debugging`, `verification-before-completion` apply to every phase). The routing table in `AGENTS.md` decides the rest.

| Phase                    | Skills to load                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 0 Bootstrap              | `writing-plans`, `executing-plans`, `verification-before-completion`                                                  |
| 1 Auth and scoping       | `supabase`, `supabase-postgres-best-practices`, `impeccable` (login and picker UI), `unslop-ui`                       |
| 2 Ingestion              | `supabase-postgres-best-practices`, `systematic-debugging` (parsing spike), `recap-rag-evals` (ingestion-stage tests) |
| 3 Retrieval and Q&A      | `recap-rag-evals`, `supabase-postgres-best-practices` (pgvector), `impeccable`, `unslop-ui`                           |
| 4 Handwriting and vision | `recap-rag-evals` (handwriting benchmark), `impeccable` (review UI)                                                   |
| 5 Mobile                 | `expo-router`, `expo-data-fetching`, `expo-native-ui`, `expo-design-system`, `unslop-ui`                              |
| 6 Study tools            | `recap-rag-evals` (quiz and tutor-mode cases), `expo-data-fetching` (offline cards)                                   |
| 7 Voice                  | `recap-rag-evals` (spoken-style cases), `systematic-debugging`                                                        |
| 8 Hardening and launch   | `impeccable` (audit and polish), prose de-slop skill (README), `verification-before-completion`                       |

## Phase 0: Bootstrap

- [x] Create the pnpm workspace with the layout in `AGENTS.md`
- [x] Shared `tsconfig` (strict), ESLint, Prettier, Vitest
- [x] `packages/config` with a Zod-validated env module and `.env.example`
- [ ] Local Postgres with pgvector for development (docker compose or Supabase CLI) and a separate dev Supabase project _(Docker Compose + pgvector done; dev Supabase project deferred to Phase 1)_
- [x] GitHub Actions: install, typecheck, lint, test
- [x] `docs/adr/` folder and a template
- [x] Owner installs the skills from the setup checklist in `AGENTS.md` (the agent does not install skills itself)
- [x] Agent confirms which skills it can see and reports any that are missing _(all 16 checklist/project skills visible in Antigravity)_
- [ ] When the first UI task starts: run `/impeccable init` with the owner and commit `PRODUCT.md` and `DESIGN.md`

**Acceptance:** `pnpm install && pnpm typecheck && pnpm lint && pnpm test` passes on a clean clone. `pnpm dev` starts empty web, API and worker apps. The API returns `200` on `GET /health`.

## Phase 1: Auth and scoping (FR-1 to FR-4)

- [x] Drizzle schema and migrations for profiles, courses, instructors, terms, sections, enrollments
- [ ] Supabase Auth with Google sign-in restricted to `ALLOWED_EMAIL_DOMAIN`
- [x] API auth middleware and `requireEnrollment(sectionId)`
- [x] RLS policies for current tables (own profiles/enrollments, verified-college catalog discovery; future content policies added with their tables)
- [x] Seed script expanded by owner request: official 2025 CSE, AI & DS and ECE curricula, semesters 1–4 (73 entries); teaching assignments still required
- [x] Web: login, section picker, enroll and unenroll (local sessions and real join/leave verified; Google provider credentials still pending)

**Acceptance:** a non-college email cannot sign in. A user cannot read any data from a section they are not enrolled in, verified by integration tests against both the API and direct DB access under RLS.

## Phase 2: Ingestion (FR-5 to FR-7, FR-10, FR-13, FR-15)

- [ ] **Spike:** test PDF and PPTX parsing and page rendering on 5-10 real course decks. Write `docs/adr/0001-document-parsing.md`.
- [ ] Signed-URL upload flow (`init`, direct upload, `complete`)
- [ ] pg-boss queue and worker skeleton with retries and idempotency
- [ ] Steps 1-4 of the ingestion pipeline: validate, normalize, render pages, extract text
- [ ] Persist `materials`, `pages` and page images
- [ ] SSE progress endpoint and web upload UI with progress and retry
- [ ] File-hash dedupe, delete and anonymous upload options

**Acceptance:** uploading a real 50-slide deck produces 50 pages with images and text, visible in the UI. Killing the worker mid-job and restarting completes the job without duplicates. Duplicate upload is rejected with a clear message.

## Phase 3: Retrieval and text Q&A (FR-16 to FR-18, FR-20, FR-21, FR-23 to FR-25, FR-39)

- [ ] Chunking per `ARCHITECTURE.md` section 3
- [ ] Embedding adapter and chunk indexing, with embedding cache by content hash
- [ ] Hybrid retrieval (vector + full-text) with RRF, source-tier boost and lecture filter
- [ ] Reranker adapter and rerank step
- [ ] Answer generation with structured citations, citation validation and abstention
- [ ] `POST /sections/:id/ask` with SSE streaming and conversation memory
- [ ] Web chat UI: streaming answer, citation chips, page-image preview, thumbs up/down, "wrong citation"
- [ ] `evals/` v0: 30+ golden questions for one course, runner, baseline recorded
- [ ] CI step that runs `pnpm eval` and fails on regression

**Acceptance:** on the golden set, record recall@k, faithfulness and citation accuracy as the baseline. Out-of-scope questions are answered with "I don't know". Ablation table in `docs/` compares vector-only, hybrid, and hybrid + rerank. **Release to the first 10-20 students after this phase.**

## Phase 4: Handwriting and vision (FR-8, FR-9, FR-11)

- [ ] Collect about 20 real handwritten pages with hand-labelled transcripts
- [ ] Benchmark 2-3 vision models: word error rate, cost per page, latency. Record in an ADR.
- [ ] Vision adapter and pipeline integration with confidence score and caching
- [ ] Diagram, table and equation descriptions indexed
- [ ] Uploader review UI for low-confidence lines

**Acceptance:** benchmark results are documented. Handwritten uploads become searchable, cite the original page image, and flag low-confidence pages for review.

## Phase 5: Mobile (FR-12)

- [ ] Expo app: login, section picker, upload, chat with citations
- [ ] Multi-page camera scan with crop, deskew, compress, background upload
- [ ] Push notification when processing finishes

**Acceptance:** scanning five pages on a real phone ends in a searchable material and a push notification, without keeping the app open.

## Phase 6: Study tools (FR-19, FR-22, FR-35 to FR-37)

- [ ] Flashcard and quiz generation from selected lectures
- [ ] Spaced-repetition scheduler (scoring and due dates computed in code) and push reminders
- [ ] Offline flashcard review on mobile
- [ ] Source-conflict flagging and tutor mode
- [ ] Revision-plan agent (optional)

**Acceptance:** generated cards cite their source page. Reviews update due dates correctly (unit tested). Tutor mode returns hints, not full solutions, on a set of sample assignment questions.

## Phase 7: Voice (FR-26 to FR-34)

- [ ] STT, TTS adapters and course-vocabulary biasing
- [ ] WebSocket voice gateway with push-to-talk, partial and final transcripts
- [ ] Spoken-style answers, brief spoken citations, on-screen page display
- [ ] Barge-in via `AbortController`
- [ ] Session transcripts saved, audio discarded
- [ ] Load test: N concurrent sessions, record p95 latency

**Acceptance:** end-to-end voice question returns the first audio within the NFR-2 target on a typical connection. Interrupting stops audio promptly. Provider failure falls back to text.

## Phase 8: Hardening and launch (FR-14, FR-38, FR-40)

- [ ] Moderation queue for course reps, report flow
- [ ] Per-user quotas, rate limiting, usage dashboard
- [ ] Tracing and cost dashboards (Langfuse or OpenTelemetry)
- [ ] Production deploy (static web, API and worker on an always-on host), backups, secrets review
- [ ] README with architecture, measured results (eval scores, latency, cost per query, WAU) and a demo video
- [ ] Roll out to more sections before exams

**Acceptance:** quotas enforced, dashboards show real numbers, a fresh deploy works from the README, and the eval gate blocks a deliberately broken prompt change.
