# Handwriting transcription benchmark (Phase 4)

Goal: choose a vision model for handwritten notes using measured accuracy, cost and latency, and keep the result as an ADR.

## Dataset

- Collect about 20 real handwritten pages from different students, with the writers' consent.
- Cover variety: neat and messy writing, pen and pencil, diagrams, equations and tables, photos taken at an angle or in poor light.
- Hand-label each page with a ground-truth transcript. Mark diagrams as `[diagram: short description]`.
- Keep the images and labels out of git if they contain personal content. Store them in a private bucket and reference them by id.
- Freeze 5 of the pages as a test set that you do not tune prompts against.

## Procedure

1. Pick 2-3 candidate vision models through the `VisionProvider` adapter. The owner chooses which, so ask.
2. For each model, run the same prompt over every page with the same preprocessing (deskew, crop, downscale).
3. Normalize both transcripts the same way before scoring: lowercase, collapse whitespace, strip punctuation differences you decided to ignore.
4. Compute word error rate and character error rate per page and overall.
5. Record cost per page (provider usage data), latency per page, and how often the model's reported confidence is wrong.
6. Check calibration: do low-confidence pages really have higher error? Pick the confidence threshold that sends the right pages to the uploader review step.
7. Test retrieval impact: run golden questions whose answers live on handwritten pages and compare recall@8 with each model's transcripts.

## Report

Write `docs/adr/0002-handwriting-vision-model.md` with:

- Dataset description and sample size.
- Table: model, WER, CER, cost per page, p50 and p95 latency, calibration notes.
- Retrieval recall@8 on the handwritten-page questions per model.
- The decision, the confidence threshold, and what you would revisit if costs or models change.

## Rules

- Never claim an accuracy number that this benchmark did not produce.
- The original page image is always stored and citable, whatever the transcript quality.
- Cache transcriptions by image content hash so benchmark reruns do not repeat paid calls.
- State the estimated number of paid calls and cost before running the full benchmark.