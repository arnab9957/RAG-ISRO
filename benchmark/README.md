# IRSARGO held-out test set v1

A new test set built from the real indexed corpus, independent of the 150,270-query development and stress-test workload.

## How it is built

`build_test_set.ts` runs in three resumable stages, all writing to `irsargo_heldout_v1/`:

| Stage | What it does | Output |
| --- | --- | --- |
| `plan` | Assigns each corpus file to ISRO, GFR or excluded; keeps readable chunks; links chunks through shared specific entities (rule numbers, mission and system names) and selects 1-, 2- and 3-chunk bundles per domain. Seeded, so it is reproducible. | `candidates.jsonl`, `plan_summary.json` |
| `generate` | An LLM writes one question and short answer per bundle, plus a verbatim quote from every chunk. Each item is checked automatically (see below). | `generated.jsonl` |
| `finalize` | Re-validates, removes duplicates and anything overlapping development material, balances the six domain x hop cells, assigns IDs, marks the 600-item annotation subset. | `test_set.jsonl`, `manifest.json`, `annotation_sheet.csv` |

## Automatic checks on every item

- Every chunk contributes a quote that occurs verbatim in that chunk.
- Every number in the gold answer occurs in the evidence.
- The question is self-contained, is one question (not numbered sub-questions), and does not refer to "the passage".
- For 2- and 3-hop items, the answer is not fully contained in any single chunk.
- No exact match or near-duplicate (Jaccard >= 0.6) with the 150,270 development queries or the synthetic QA tuning file; no near-duplicates within the set (Jaccard >= 0.8).

These checks reduce errors but do not replace human review. Every item is marked `verification_status: llm_drafted_unverified` until annotators confirm it.

## Domain mapping

ISRO: ISRO / Department of Space sources (Annual Report 2025-26, launch brochures, mission and payload handbooks, RESPOND basket, IN-SPACe NGP, DoS memoranda). GFR: General Financial Rules 2017 (updated 2025), the three Ministry of Finance procurement manuals, the DoS Purchase Manual and the DoS Stores Procedure. Excluded files and the reason for each are listed in `plan_summary.json`.

## Fields per query

`id`, `domain`, `hops`, `question`, `gold_answer`, `formalizable_constraint`, `source_documents`, `supporting_chunk_ids`, `evidence_quotes`, `link_entities`, `used_in_tuning`, `tuning_note`, `in_annotation_subset`, `verification_status`, `generator_model`.
