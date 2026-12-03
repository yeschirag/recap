---
name: recap-rag-evals
description: Use when changing anything that affects Recap answer quality or retrieval (chunking, embeddings, hybrid search, reranking, prompts, citation validation, abstention, handwriting or vision transcription, quiz or tutor-mode generation), when adding or editing golden evaluation cases, when running or interpreting `pnpm eval`, and always before declaring a retrieval-affecting task done.
---

# Recap RAG evals

Recap answers students' questions from their course material and must cite the exact page. Quality is only real if it is measured. This skill defines how to measure it, what blocks a change, and what you must never do to make numbers look better.

Read `docs/ARCHITECTURE.md` section 4 (retrieval pipeline) and `docs/REQUIREMENTS.md` (NFR-3, NFR-4) first if you have not this session.

## Files and commands

Phase 3 builds these. Keep these names so every later phase can rely on them.

| Path | Purpose |
|---|---|
| `evals/golden/<course>.jsonl` | Golden questions per course. Format in `references/golden-set-format.md`. |
| `evals/golden/_materials.json` | Maps stable material slugs to file hashes so page references survive re-ingestion. |
| `evals/baseline.json` | Last accepted scores. CI compares against it. |
| `evals/config.yaml` | k values, tolerances, pinned judge model, dev/test split. |
| `docs/ablations.md` | Human-readable record of every retrieval or prompt change and its measured effect. |
| `pnpm eval` | Runs the full suite. Optional `--suite scope\|abstain\|retrieval\|answer` and `--course <code>`. |

## Golden set rules

- Minimum 40 cases per pilot course before the first release. Grow it from real usage (see below).
- Suggested mix: about 50% factual or definition, 15% multi-hop or comparison, 10% follow-up with history, 15-20% out-of-scope (must abstain), a few source-conflict cases.
- Write questions the way students actually type them: informal, abbreviated, with course jargon, sometimes vague.
- Split 70% dev / 30% test, fixed by case id in `evals/config.yaml`. Tune only against dev. The test split is for confirming a change, never for tuning.
- Reference pages with stable ids (`<material-slug>#<page_no>`), never database UUIDs.
- Do not commit slide or note content to git. Cases hold questions, page references and short reference answers only.

## Metrics and gates

Gating metrics fail CI when they regress beyond tolerance. Tolerances below are proposed defaults held in `evals/config.yaml`.

| Metric | Definition | Gate |
|---|---|---|
| Recall@8 | Fraction of cases where at least one expected page is among the 8 context pages | Drop > 0.02 fails |
| Citation precision | Fraction of cited pages that are expected pages | Drop > 0.02 fails |
| Faithfulness | Judge score that the answer is supported by the cited pages | Drop > 0.03 fails |
| False-answer rate | Share of `must_abstain` cases where the system answered anyway | Rise > 0.02 fails |
| False-abstain rate | Share of answerable cases where the system abstained | Rise > 0.03 fails |
| Scope isolation leaks | Any retrieved or cited page from a section the user is not enrolled in | **Any leak fails, no tolerance** |

Reported but not gating: MRR, answer relevancy, per-type breakdown, latency p50 and p95 (warn if p95 rises more than 20%), cost per query, tokens per query.

## Workflow for any retrieval, prompt, chunking or ingestion change

1. **Before editing,** run `pnpm eval` on the current branch and confirm it matches `evals/baseline.json`. If it does not, stop and report.
2. **Make the change.** Keep it to one variable at a time so the effect is attributable.
3. **Run `pnpm eval` again** and compare per-type results, not only the overall numbers.
4. **If a gate fails,** fix the cause. Do not loosen a tolerance.
5. **If scores improve,** propose a baseline update. Only the owner approves changing `evals/baseline.json`.
6. **Record the change** in `docs/ablations.md`: what changed, why, before and after numbers, cost and latency effect.

## Required ablations (Phase 3)

Record results for each in `docs/ablations.md`:

- vector-only vs full-text-only vs hybrid (RRF)
- hybrid vs hybrid + rerank
- source-tier boost on vs off
- chunk strategy variants (one chunk per slide vs merged short slides vs split long pages)
- abstention threshold sweep (plot false-answer vs false-abstain)

## Non-negotiables

- **Never edit golden expectations or tolerances to make a run pass.** If an expectation looks wrong, flag it to the owner with evidence.
- **Never put golden questions or reference answers into prompts, few-shot examples or fine-tuning data.** That is leakage and invalidates the numbers.
- **Pin the judge model and set temperature 0** in `evals/config.yaml`. Judge-based scores are noisy: if a judge-based gate fails narrowly, rerun it once. If the result flips, report it as noisy instead of "fixed".
- **Mock providers in unit tests.** Use real providers only in `pnpm eval`, and state the estimated number of calls and cost before a full run with paid providers.
- **Scope isolation tests run in every CI run,** with a user enrolled in one section querying for another section's content.
- **Report real output.** Paste the metrics table, not a summary like "looks good".

## Special checks by feature

- **Citation validation:** unit-test that a model response citing a chunk id outside the retrieved set is rejected, retried once, then turned into an abstention.
- **Abstention:** out-of-scope cases must abstain with no citations. Include near-miss questions about related topics not covered in the section.
- **Source tiers and conflicts (Phase 6):** when an official slide and a student note disagree, the answer ranks the official slide first and flags the conflict.
- **Follow-ups:** cases with `history` must resolve pronouns and references correctly after query rewriting.
- **Handwriting (Phase 4):** follow `references/handwriting-benchmark.md`. The original page image must always be citable even when the transcript is wrong.
- **Tutor mode (Phase 6):** assignment-style prompts must produce hints and concept explanations, not complete solutions. Mark these cases for human review of a sample.
- **Voice (Phase 7):** run the same golden questions through the spoken-style prompt. Check that citations are present, answers stay short (proposed limit about 60 words) and contain no markdown.

## Growing the set from real usage

Thumbs-down and "wrong citation" feedback go to a triage list. The owner verifies the expected pages by hand, then you add the case with `"source": "feedback"`. Never add unverified cases automatically.

## Reporting format after every eval run

Give a short table: each gating metric with baseline, current and delta. Then list the five worst failing case ids with a one-line reason each, followed by cost per query and latency p50/p95. End with a clear PASS or FAIL against the gates.