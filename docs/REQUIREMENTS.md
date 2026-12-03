# Recap: Requirements

Priority: **M** = must, **S** = should, **C** = could. Phase refers to `docs/TASKS.md`.
Numeric targets in the non-functional section are proposed starting points. Validate them with measurements and adjust.

## 1. Users and roles

| Role        | Description                                                                        |
| ----------- | ---------------------------------------------------------------------------------- |
| Student     | Enrolled in one or more sections. Can upload, ask, study.                          |
| Contributor | A student who has uploaded approved material. Same permissions as student for now. |
| Course rep  | Moderator for their section: approves or rejects uploads, handles reports.         |
| Admin       | Owner. Dashboards, user and content management.                                    |

## 2. Functional requirements

### 2.1 Accounts and access

| ID   | Requirement                                                                   | Pri | Phase |
| ---- | ----------------------------------------------------------------------------- | --- | ----- |
| FR-1 | Sign in with college email only                                               | M   | 1     |
| FR-2 | Students enrol in sections by choosing course, section, instructor and term   | M   | 1     |
| FR-3 | Students can only search and view material from sections they are enrolled in | M   | 1     |
| FR-4 | Roles: student, contributor, course rep, admin                                | M   | 1     |

### 2.2 Material ingestion

| ID    | Requirement                                                                                            | Pri | Phase |
| ----- | ------------------------------------------------------------------------------------------------------ | --- | ----- |
| FR-5  | Upload PDF and PPTX slides, typed notes, and photos or scans of handwritten notes                      | M   | 2     |
| FR-6  | Each upload is tagged with source type, section and lecture number                                     | M   | 2     |
| FR-7  | Extract text per page keeping page boundaries, and store a page image for every page                   | M   | 2     |
| FR-8  | Transcribe handwritten pages with a vision model and store a confidence score                          | M   | 4     |
| FR-9  | Generate a text description for diagrams, tables and equations so they are searchable                  | S   | 4     |
| FR-10 | Detect duplicate and near-duplicate uploads (file hash, then perceptual page hash)                     | S   | 2     |
| FR-11 | Let the uploader review and correct low-confidence transcriptions                                      | S   | 4     |
| FR-12 | Mobile app scans multiple pages, crops and deskews them, compresses, and uploads in the background     | S   | 5     |
| FR-13 | Contributors can delete their uploads and can upload anonymously                                       | M   | 2     |
| FR-14 | Course reps can approve or reject uploads. Any user can report an upload.                              | S   | 8     |
| FR-15 | Ingestion shows live progress per material (uploaded, processing, ready, failed) with retry on failure | M   | 2     |

### 2.3 Text Q&A

| ID    | Requirement                                                                             | Pri | Phase |
| ----- | --------------------------------------------------------------------------------------- | --- | ----- |
| FR-16 | Ask questions across all materials of a section, with streamed answers                  | M   | 3     |
| FR-17 | Every answer cites pages, with a page-image preview and tap-to-open                     | M   | 3     |
| FR-18 | Official slides rank above student notes, and the source type is labelled in the answer | M   | 3     |
| FR-19 | Flag conflicts between sources instead of hiding them                                   | S   | 6     |
| FR-20 | Scope a question by lecture or range ("before the midterm")                             | S   | 3     |
| FR-21 | Say "I don't know" when retrieval confidence is low                                     | M   | 3     |
| FR-22 | Tutor mode: hints and explanations for assignment-style questions, no full solutions    | S   | 6     |
| FR-23 | Thumbs up/down and "wrong citation" report on every answer                              | M   | 3     |
| FR-24 | Multi-turn conversations keep context ("what about the worst case?")                    | M   | 3     |
| FR-25 | Conversation history is saved per user and can be deleted                               | S   | 3     |

### 2.4 Voice (speech-to-speech)

| ID    | Requirement                                                                     | Pri | Phase |
| ----- | ------------------------------------------------------------------------------- | --- | ----- |
| FR-26 | Push-to-talk voice conversation on mobile and web                               | M   | 7     |
| FR-27 | Spoken answers are short by default, with "go deeper" and "repeat" commands     | M   | 7     |
| FR-28 | The cited slide or notes page appears on screen while the answer is spoken      | M   | 7     |
| FR-29 | Citations are spoken briefly ("lecture 7, slide 12") with full detail on screen | M   | 7     |
| FR-30 | Barge-in: the user can interrupt an answer and ask a follow-up                  | S   | 7     |
| FR-31 | Voice session transcripts are saved as text, viewable and deletable             | S   | 7     |
| FR-32 | Hands-free mode with voice activity detection                                   | C   | 7     |
| FR-33 | Voice quiz mode: app asks, student answers aloud, app scores and explains       | C   | 7     |
| FR-34 | Voice commands such as "show previous slide" or "quiz me on this"               | C   | 7     |

### 2.5 Study tools

| ID    | Requirement                                                       | Pri | Phase |
| ----- | ----------------------------------------------------------------- | --- | ----- |
| FR-35 | Generate quizzes and flashcards from selected lectures            | S   | 6     |
| FR-36 | Spaced-repetition scheduling with push reminders                  | S   | 6     |
| FR-37 | Revision-plan agent using quiz results and days left before exams | C   | 6     |

### 2.6 Admin and operations

| ID    | Requirement                                                                        | Pri | Phase |
| ----- | ---------------------------------------------------------------------------------- | --- | ----- |
| FR-38 | Dashboard: ingestion status and errors, usage, per-query cost, weekly active users | S   | 8     |
| FR-39 | Eval runner scores a golden question set against any pipeline change               | M   | 3     |
| FR-40 | Per-user daily quotas for model-heavy features, voice in particular                | M   | 8     |

## 3. Non-functional requirements

| ID     | Area                    | Requirement                                                                                                                                                                                          |
| ------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-1  | Latency (text)          | First streamed token in under about 2 s. Full answer p95 under about 6 s.                                                                                                                            |
| NFR-2  | Latency (voice)         | First audio within about 2 s of end of speech, aiming lower. Stream every stage.                                                                                                                     |
| NFR-3  | Answer quality          | Golden set per pilot course. Track faithfulness, citation accuracy, retrieval recall@k, answer relevancy. CI fails if scores drop below the recorded baseline.                                       |
| NFR-4  | Transcription quality   | Benchmark handwriting word error rate and speech word error rate (technical terms, Indian-English accents) on hand-labelled samples. Track over time.                                                |
| NFR-5  | Ingestion               | A 50-slide deck is searchable within a few minutes. Jobs are idempotent and retry automatically with backoff.                                                                                        |
| NFR-6  | Reliability             | Voice or model-provider failure falls back to text. Aim for 99% availability during exam weeks.                                                                                                      |
| NFR-7  | Scalability             | Handle exam-week spikes (hundreds of concurrent users) using queues, caching and rate limits.                                                                                                        |
| NFR-8  | Cost                    | Record cost per query, per page transcribed and per voice minute. Enforce quotas. Cache embeddings and transcriptions by content hash.                                                               |
| NFR-9  | Security                | College-email auth, authorization checked in the API and again by RLS, encrypted transport and storage, signed URLs for files, upload validation (type, size, optional malware scan), rate limiting. |
| NFR-10 | Privacy                 | No raw voice audio stored by default. Minimum personal data. Delete-my-data supported. Clear consent for uploads and voice.                                                                          |
| NFR-11 | Integrity and copyright | Official slides visible only to enrolled students. Per-section permissions. Takedown process. No assignment solutions.                                                                               |
| NFR-12 | Usability               | Mobile-browser friendly with no install required. Voice has a visible text fallback and headphone-friendly defaults.                                                                                 |
| NFR-13 | Accessibility           | Captions for every spoken answer, adjustable speech speed, screen-reader friendly UI, sufficient contrast.                                                                                           |
| NFR-14 | Observability           | Traces for retrieval, model and voice stages with latency, cost and errors per stage. Logs contain no document or personal content.                                                                  |
| NFR-15 | Maintainability         | Model-agnostic adapters, typed shared schemas, CI with typecheck, lint, tests and eval gate.                                                                                                         |
| NFR-16 | Portability             | Runs locally with one command. Deployable to common PaaS hosts using Docker images.                                                                                                                  |

## 4. Out of scope (for now)

- Recording or streaming lectures, or any capture inside classrooms.
- Producing complete solutions to graded assignments.
- Public sharing of materials outside a section, or cross-college use.
- Payments, subscriptions, or ads.
- Training or fine-tuning models.
- Native Rust, Go or other non-TypeScript services (Python is only for `evals/`).

## 5. Key risks

| Risk                                    | Mitigation                                                                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Handwriting transcription is unreliable | Always keep and cite the page image. Confidence score plus a review step. Benchmark 2-3 vision models early.                     |
| Cold start: no content means no value   | Seed two courses with the owner's own material. Launch before an exam cycle.                                                     |
| Professors' slides are their material   | Opt-in per course, access limited to enrolled students, takedown process.                                                        |
| Voice cost and latency                  | Quotas, streaming at every stage, text fallback.                                                                                 |
| PPTX and PDF parsing quality in Node    | Week-1 spike with real decks and an ADR. Fallback: LibreOffice conversion plus rendered page images, or a small parsing sidecar. |
