# Campus English editorial review, 2026-12-15 17:00 UTC

This isolated editorial candidate continues verified QA snapshot `d6d269774ae1b7dc7d8101af2f1b45e84c0babc0`. It does not change the public site, live data, reward policy, or product UI.

| Questions (UTC) | Entries (UTC) | Reviewed pairs | Accepted | Amended | Unchanged | Held |
|---|---|---:|---:|---:|---:|---:|
| 15:30 | 15:14 | 29 | 27 | 25 | 2 | 2 |
| 16:00 | 15:44 | 22 | 18 | 17 | 1 | 4 |
| 16:30 | 16:14 | 17 | 16 | 16 | 0 | 1 |
| 17:00 | 16:44 | 7 | 7 | 7 | 0 | 0 |
| **Total** | | **75** | **68** | **65** | **3** | **7** |

Accepted material adds 68 unique senses and 136 first-coverage question modes (beginner/intermediate/advanced: 21/21/26). The compiled candidate has 23,268 senses, 20,147 written forms, and 47,024 playable modes. The [manifest](../editorial/reviews/20261215-1700.json) pins all source commits and lists exact sense, pair, decision, and change type. One extra sense, *send someone on their way*, still needs a first question: the current choice would show the variable pronoun literally. No previously accepted sense is removed.

The review corrected unexplained cues in the compostable-packaging and rigid-plastic items, made question-specific wrong-option feedback where contexts diverged, and edited Taiwanese Mandarin rather than importing definitions. The ordinary *aquarium* tank sense has the actual sibling 水族館 as a meaning distractor; the cloze retains *terrarium*. Verified terminology includes 混合回收 and 畫框背面的凹槽. No new licensed third-party selection was accepted in these batches. Held distinctions include *reuse shop* (nonspecific second cue and overlap with secondhand stores), *general waste bin* (near-equivalent bin labels), and potentially compositional phrases best taught under an existing headword, such as *hang at eye level* and *settle to the bottom*. These are not silently inserted as new heads.

Five edited English stems were checked in blank and completed forms against the frozen upstream packs and four existing banks (official, legacy, preview, and the recompiled QA parent). No new exact or consecutive eight-token stem match was found in those materials. This finite scan is not a claim of universal originality.

## Verification

- Comparing complete prior runtime rows and their visible choices verified all 46,888 older modes unchanged.
- All 47,024 modes rendered and graded wrong/correct choices in six disjoint shards: 8,588, 7,700, 7,700, 7,700, 7,700, and 7,636. The new 136 modes also retained unique correct answers and feedback covering the actual visible choices.
- Passed 72 ordinary site tests, one separately run public-server test, 12 editorial pipeline tests, and six existing provenance checks. The static build contains exactly five byte-matching files.
- Real Chromium on 1365 px desktop and 390 px touch each graded all 544 offered choices, including 136 correct answers. The old synthetic backup and existing progress survived import and hard reload; neither browser reported a page error.
