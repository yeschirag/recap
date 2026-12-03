# Golden set format

One JSON object per line in `evals/golden/<course>.jsonl`.

## Fields

| Field | Required | Description |
|---|---|---|
| `id` | yes | Stable unique id, e.g. `cs201-0007`. Never reuse or renumber. |
| `course` | yes | Course code the case belongs to. |
| `section` | yes | Section label the simulated user is enrolled in. |
| `split` | yes | `dev` or `test`. Fixed once assigned. |
| `type` | yes | `factual`, `definition`, `multi_hop`, `comparison`, `follow_up`, `out_of_scope`, `conflict`, `tutor`. |
| `question` | yes | The student's question, as typed. |
| `history` | no | Earlier turns for follow-ups: `[{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }]`. |
| `lecture_filter` | no | `{ "from": 3, "to": 8 }` to test scoped retrieval. |
| `expected_pages` | yes unless `must_abstain` | List of `<material-slug>#<page_no>` strings. At least one must be retrieved and cited. |
| `reference_answer` | no | Short human-written answer (1-3 sentences) for the judge. No copied slide text. |
| `must_abstain` | yes | `true` for out-of-scope cases. Then `expected_pages` is empty. |
| `source` | no | `author` (default) or `feedback` when derived from user reports. |
| `notes` | no | Why this case exists, what it guards against. |

## Examples

```json
{"id":"cs201-0007","course":"CS201","section":"A","split":"dev","type":"definition","question":"what is amortized analysis and how is it diff from avg case","expected_pages":["cs201-l07#12","cs201-l07#14"],"reference_answer":"Amortized analysis averages the cost over a worst-case sequence of operations, while average-case analysis averages over a distribution of inputs.","must_abstain":false}
{"id":"cs201-0031","course":"CS201","section":"A","split":"test","type":"out_of_scope","question":"explain how raft leader election works","expected_pages":[],"must_abstain":true,"notes":"Distributed consensus is not in this course. Near-miss for the concurrency lectures."}
{"id":"cs201-0044","course":"CS201","section":"A","split":"dev","type":"follow_up","history":[{"role":"user","content":"what is a splay tree"},{"role":"assistant","content":"A self-adjusting binary search tree that moves accessed nodes to the root."}],"question":"and its worst case?","expected_pages":["cs201-l09#6"],"must_abstain":false}
```

## Stable page references

Database ids change when a material is re-ingested, so cases never store them.

- `evals/golden/_materials.json` maps each slug to the file hash of the uploaded file, for example `{ "cs201-l07": "<sha256>" }`.
- The eval harness resolves `slug#page_no` to the current page row by joining the file hash to `materials` and the page number to `pages`.
- If a hash is missing in the database, the harness reports "material not ingested" for that case instead of failing silently.

## Authoring checklist

1. Open the real page and confirm the answer is on it before writing the case.
2. List every page that legitimately supports the answer, not just the first one.
3. For out-of-scope cases, check that the topic really is absent from the section's materials.
4. Phrase the question the way a tired student would type it.
5. Assign `split` once, using the ratio in `evals/config.yaml`, and never move a case between splits.