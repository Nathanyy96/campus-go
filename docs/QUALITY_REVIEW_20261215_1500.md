# Campus English editorial review — 2026-12-15 15:00 UTC

This is an isolated integration candidate, not the public site. Its parent is the earlier verified QA snapshot `4fa4b73dc531679835aa16985f0c79c0db864009`. No earlier entries, question packs, progress identifiers, collection behavior, or production settings were changed.

| Question batch | Entry batch | Reviewed sense pairs | Accepted | Amended | Unchanged | Held |
|---|---|---:|---:|---:|---:|---:|
| 13:30 | 13:14 | 14 | 14 | 13 | 1 | 0 |
| 14:00 | 13:44 | 21 | 21 | 11 | 10 | 0 |
| 14:30 | 14:14 | 30 | 30 | 29 | 1 | 0 |
| 15:00 | 14:44 | 28 | 24 | 18 | 6 | 4 |
| Total | | 93 | 89 | 71 | 18 | 4 |

The accepted 178 modes include 32 beginner, 26 intermediate, and 31 advanced senses. The candidate totals 23,200 senses and 46,888 modes. The exact source commits, per-sense decisions, held reasons, and ten senses without paired questions are in [the review manifest](../editorial/reviews/20261215-1500.json).

Four rejected first-practice pairs are not playable in this candidate: *touch up the roots* overlaps an earlier equivalent; *rinse out the conditioner* and *thin out thick hair* are better handled under reusable existing forms; *finish with a cool shot* should be taught under the reusable styling term. None of the original IDs were removed from published material. Five reviewed BSL headwords were verified against their exact approved teaching-CSV rows. Lesson and question text was authored independently; the bounded duplicate scan is not a claim about all published material.

The compatibility check compares the entire object and the actual visible choices of all 46,710 older modes. In particular, the posture sense of *stance* must not alter older choices, and its own meaning explanation must refer to the actual same-word distractor. The amended-stem scan covers 711 pinned raw packs and four frozen banks, including examples and completed sentences.

## Verification

- All 46,888 modes rendered, rejected an incorrect answer, and accepted the correct answer in six nonoverlapping shards.
- 71 ordinary checks plus a separately run local public-server check, 12 editorial compiler checks, 6 Node provenance checks, and 12 Python provenance checks passed.
- Tested static build contains five byte-matching files. Real Chromium at 1365 px and 390 px each graded 712 choices, including 178 correct; the imported synthetic older backup remained compatible after reload. A parallel browser attempt was interrupted by a renderer crash; a fresh sequential run completed both sizes with zero page errors.
- Separate product QA used the live-equivalent build and the isolated bookmark UI overlay. It confirmed grouped senses and grade/due/export/reload paths, with the known dictionary-preference reset and incomplete option explanations still open on the live build.
