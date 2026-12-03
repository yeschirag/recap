# Recap: Architecture

## 1. System overview

```mermaid
flowchart LR
  Web[React web] --> API[Express 5 API]
  Mobile[Expo app] --> API
  API --> DB[(Postgres + pgvector)]
  API --> Store[(Object storage)]
  API --> Queue[pg-boss queue]
  Queue --> Worker[Ingestion worker]
  Worker --> Store
  Worker --> DB
  Worker --> Models[LLM / vision / embeddings / reranker]
  API --> Models
  Web -. WebSocket .-> Voice[Voice gateway in API]
  Mobile -. WebSocket .-> Voice
  Voice --> Speech[STT / TTS providers]
  Voice --> Models
```

Start with the voice gateway inside `apps/api` under `/voice`. Split it into its own app only if load testing shows a need.

## 2. Data model (Postgres)

Adjust `vector(1024)` to match the chosen embedding model **before the first migration**. Implement through Drizzle, not raw SQL. The SQL below is the target shape.

```sql
create extension if not exists vector;

create type user_role      as enum ('student','contributor','course_rep','admin');
create type source_type    as enum ('official_slides','typed_notes','handwritten_notes');
create type material_status as enum ('uploaded','processing','ready','failed');
create type moderation_status as enum ('pending','approved','rejected');
create type convo_mode     as enum ('text','voice');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text,
  role user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table courses     (id uuid primary key default gen_random_uuid(), code text not null unique, title text not null);
create table instructors (id uuid primary key default gen_random_uuid(), name text not null);
create table terms       (id uuid primary key default gen_random_uuid(), label text not null unique, starts_on date, ends_on date);

create table sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id),
  instructor_id uuid not null references instructors(id),
  term_id uuid not null references terms(id),
  label text not null,                       -- e.g. "A", "B"
  unique (course_id, term_id, label)
);

create table enrollments (
  user_id uuid not null references profiles(id) on delete cascade,
  section_id uuid not null references sections(id) on delete cascade,
  is_course_rep boolean not null default false,
  primary key (user_id, section_id)
);

create table materials (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections(id) on delete cascade,
  uploader_id uuid references profiles(id) on delete set null,
  source_type source_type not null,
  lecture_no int,
  title text not null,
  file_path text not null,
  file_hash text not null,
  status material_status not null default 'uploaded',
  moderation moderation_status not null default 'pending',
  is_anonymous boolean not null default false,
  error text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (section_id, file_hash)
);

create table pages (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references materials(id) on delete cascade,
  section_id uuid not null,                  -- denormalized for scoping and RLS
  page_no int not null,
  image_path text not null,
  text_content text,
  description text,                          -- diagram/table/equation description
  transcription_confidence real,             -- null for typed text
  phash text,                                -- perceptual hash for near-duplicate detection
  unique (material_id, page_no)
);

create table chunks (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references pages(id) on delete cascade,
  material_id uuid not null,
  section_id uuid not null,
  source_type source_type not null,
  lecture_no int,
  content text not null,
  token_count int,
  embedding vector(1024),
  tsv tsvector generated always as (to_tsvector('english', content)) stored
);
create index chunks_section_idx on chunks (section_id, lecture_no);
create index chunks_tsv_idx     on chunks using gin (tsv);
create index chunks_vec_idx     on chunks using hnsw (embedding vector_cosine_ops);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  section_id uuid not null references sections(id),
  mode convo_mode not null default 'text',
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  model text,
  latency_ms int,
  cost_usd numeric(10,6),
  abstained boolean not null default false,
  created_at timestamptz not null default now()
);

create table citations (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  chunk_id uuid not null references chunks(id) on delete cascade,
  page_id uuid not null references pages(id) on delete cascade,
  rank int not null,
  score real
);

create table feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rating smallint not null check (rating in (-1, 1)),
  reason text,                               -- e.g. 'wrong_citation'
  created_at timestamptz not null default now()
);

create table flashcards (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections(id) on delete cascade,
  page_id uuid references pages(id) on delete set null,
  front text not null,
  back text not null
);

create table review_state (
  user_id uuid not null references profiles(id) on delete cascade,
  flashcard_id uuid not null references flashcards(id) on delete cascade,
  due_at timestamptz not null,
  interval_days real not null default 0,
  ease real not null default 2.5,
  reps int not null default 0,
  primary key (user_id, flashcard_id)
);

create table usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  kind text not null,                        -- 'ask','voice_minute','vision_page','embed', ...
  units real not null,
  cost_usd numeric(10,6),
  created_at timestamptz not null default now()
);
```

Golden evaluation questions live in the repo as `evals/golden/<course>.jsonl`, not in the database.

### Authorization

- A single `requireEnrollment(sectionId)` middleware in the API checks enrollment for every section-scoped route. Repository functions must always take a `sectionId` argument.
- Add Postgres RLS as defense in depth. Sketch:

```sql
alter table chunks enable row level security;
create policy chunks_read on chunks for select using (
  exists (select 1 from enrollments e where e.section_id = chunks.section_id and e.user_id = auth.uid())
);
-- repeat for pages, materials, conversations, messages (own rows only), flashcards, review_state (own rows only)
```

## 3. Ingestion pipeline

Triggered by `POST /materials/:id/complete`. Each step is an idempotent job keyed by `material_id + step`, with retries and backoff. Progress is pushed to the client over SSE.

1. **Validate:** type, size, page-count limit. Compute file hash. Reject exact duplicates within the section.
2. **Normalize:** convert PPTX to PDF (headless LibreOffice in the worker image). For photos, deskew, crop, downscale.
3. **Render pages:** one PNG per page, stored and referenced by `pages.image_path`.
4. **Extract text:** use the PDF text layer where present.
5. **Vision pass** when a page has little text, is handwritten, or contains diagrams: transcribe and describe via the vision adapter. Store `transcription_confidence` and `description`. Cache by content hash.
6. **Near-duplicate check:** perceptual hash per page. Flag, do not silently drop.
7. **Chunk:** one chunk per slide by default. Merge very short adjacent slides. Split long pages by paragraph with a small overlap. Prefix each chunk with course, lecture and slide title for context. Record `source_type`, `lecture_no`, `section_id`.
8. **Embed and insert:** batch embeddings, insert chunks, set `materials.status = 'ready'`.
9. **Moderation:** new uploads start as `pending`. Pending material is visible only to the uploader and course reps until approved (configurable per course).

PDF rendering and PPTX handling in Node are the riskiest part. Spike on 5-10 real decks in Phase 2 and record the decision in `docs/adr/0001-document-parsing.md`.

## 4. Retrieval and answer pipeline (`packages/rag`)

All numbers are initial defaults, held in config and tuned with evals.

1. **Scope:** `section_id` (required), optional lecture or range filter.
2. **Query rewrite:** use conversation history to turn follow-ups into standalone queries.
3. **Parallel retrieval:** vector top 30 and full-text top 30, both scoped.
4. **Fuse:** Reciprocal Rank Fusion.
5. **Tier boost:** small multiplier by source tier (official > typed > handwritten), configurable.
6. **Rerank:** cross-encoder reranker on the top 20-30 fused results.
7. **Context:** take the top 6-8 chunks. Attach page ids and source labels.
8. **Generate:** structured output `{ answer, citations: [chunkId], confidence }`. Prompt requires citing and allows "not found".
9. **Validate:** every cited id must be in the retrieved set, otherwise retry once, then abstain.
10. **Abstain** if the best rerank score is below threshold.
11. **Persist:** message, citations, latency, cost, model, abstained flag.

Voice answers reuse steps 1-11 with a "spoken style" prompt: short, no markdown, citations phrased briefly.

## 5. Provider adapters (`packages/ai`)

Define interfaces and keep providers swappable. Business code depends only on these.

```ts
interface LlmProvider {
  generate(req: LlmRequest, opts?: { signal?: AbortSignal }): AsyncIterable<LlmChunk>;
}
interface EmbeddingProvider {
  embed(texts: string[]): Promise<number[][]>;
  readonly dim: number;
}
interface VisionProvider {
  transcribe(img: ImageInput): Promise<{ text: string; confidence: number }>;
  describe(img: ImageInput): Promise<string>;
}
interface Reranker {
  rerank(query: string, docs: string[]): Promise<{ index: number; score: number }[]>;
}
interface SttProvider {
  stream(
    audio: AsyncIterable<Uint8Array>,
    opts: { vocabulary?: string[] },
  ): AsyncIterable<SttEvent>;
}
interface TtsProvider {
  stream(text: AsyncIterable<string>, opts?: { signal?: AbortSignal }): AsyncIterable<Uint8Array>;
}
```

Every adapter call records latency and cost into `usage_events` and traces. Provider choice is a config value, not a code change. Pass the section's course vocabulary (terms extracted from its slides) to `SttProvider` to improve technical-term accuracy.

## 6. API surface (REST under `/api/v1`)

| Area         | Endpoints                                                                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth/profile | `GET /me`                                                                                                                                                                                                    |
| Catalog      | `GET /courses`, `GET /sections?courseId=`, `POST /enrollments`, `DELETE /enrollments/:sectionId`                                                                                                             |
| Materials    | `POST /materials/init` (returns signed upload URL), `POST /materials/:id/complete`, `GET /sections/:id/materials`, `GET /materials/:id`, `DELETE /materials/:id`, `GET /materials/:id/events` (SSE progress) |
| Pages        | `GET /materials/:id/pages`, `GET /pages/:id` (signed image URL), `PATCH /pages/:id/text` (uploader correction)                                                                                               |
| Q&A          | `POST /sections/:id/ask` (SSE stream), `GET /conversations`, `GET /conversations/:id`, `DELETE /conversations/:id`                                                                                           |
| Feedback     | `POST /messages/:id/feedback`                                                                                                                                                                                |
| Study        | `POST /sections/:id/quizzes`, `GET /flashcards?sectionId=`, `GET /reviews/due`, `POST /reviews/:flashcardId`                                                                                                 |
| Moderation   | `GET /sections/:id/moderation`, `POST /materials/:id/moderate`, `POST /materials/:id/report`                                                                                                                 |
| Admin        | `GET /admin/stats`                                                                                                                                                                                           |
| Voice        | WebSocket `GET /voice?sectionId=`                                                                                                                                                                            |

All request and response bodies are Zod schemas from `packages/types`, shared with web and mobile through `packages/api-client`.

## 7. Voice flow (Phase 7)

1. Client opens WebSocket, sends auth token and `sectionId`.
2. Client streams mic audio (push-to-talk). Server runs voice activity detection and feeds `SttProvider`.
3. Server emits `transcript.partial` and `transcript.final` JSON events.
4. On final transcript, run the answer pipeline with the spoken-style prompt.
5. Server emits `answer.text.delta`, `citations` (page ids, so the client shows the slide), and streams TTS audio chunks.
6. If the client sends `interrupt` or new speech starts, abort in-flight LLM and TTS via `AbortController` and begin the next turn.
7. Save the text transcript. Discard audio.

## 8. Environment variables (`.env.example`)

```
NODE_ENV=
PORT=
DATABASE_URL=
POSTGRES_PASSWORD=               # local Compose only; keep in ignored .env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only, never in web or mobile
ALLOWED_EMAIL_DOMAIN=           # college email domain
STORAGE_BUCKET=
LLM_PROVIDER=  LLM_MODEL=  LLM_API_KEY=
EMBEDDING_PROVIDER=  EMBEDDING_MODEL=  EMBEDDING_DIM=
VISION_PROVIDER=  VISION_MODEL=
RERANK_PROVIDER=  RERANK_MODEL=
STT_PROVIDER=  TTS_PROVIDER=
ABSTAIN_THRESHOLD=
DAILY_QUOTA_ASK=  DAILY_QUOTA_VOICE_MINUTES=
OTEL_EXPORTER_OTLP_ENDPOINT=    # or Langfuse keys
```

## 9. Observability and evals

- Trace each request across retrieval, rerank, generation, and voice stages. Record latency, token counts and cost per stage.
- `evals/` contains golden questions per course (`question`, `expected_page_ids`, optional `reference_answer`). `pnpm eval` reports recall@k, faithfulness, citation accuracy and cost. Record the baseline in `evals/baseline.json` and fail CI on regression.
- User thumbs-down and "wrong citation" reports are triaged into new golden cases.
