# IRSARGO reviewer data package

Generated 2026-12-05 from the live ChromaDB container and repository files.

| File | Contents |
| --- | --- |
| chroma_chunks_IRSARGO_knowledge_base.jsonl | 5,954 chunks: id, document text, metadata (source path, filename, label, chunk_index, domain, allowed/denied groups) |
| chroma_embeddings_384d.jsonl | Same 5,954 ids with their 384-dimension all-MiniLM-L6-v2 vectors (values rounded to 6 decimals) |
| ingestion_audit_pseudonymized.log | Audit log with account names replaced by user_A to user_D. The original file is unchanged. |

Not included, and why:
- 10,000-query frozen held-out set: not found in the repository or git history.
- 600-item two-annotator study and per-item labels: not found.
- Source PDFs (datasets/): redistribution rights not yet confirmed.

## isro_gfr_query_documentation.jsonl

Per-query record of every ISRO (Cat A, 30,070) and GFR (Cat B, 30,050) query in the 150,270-query workload. The 10,000-query held-out set was drawn from these two pools, but which queries it contained was never recorded, so it is documented here at pool level.

| Field | Value recorded |
| --- | --- |
| domain | ISRO or GFR, from the category |
| source_document, supporting_chunk | null: the passages are template text written by scripts/generate_benchmark_queries.py; none of the 30 templates shares even a 5-word phrase with the 5,954 indexed chunks |
| supporting_passage_synthetic | The generator's passage |
| gold_answer, gold_answer_in_passage | The generator's expected value, and whether it appears in its own passage |
| formalizable_constraint | true (every template states a number) |
| hops | 1 (single-sentence passage) |
| used_in_tuning, in_10k_heldout | null: never recorded |
| duplicate_of | ID of the first query with identical text |

Summary:

| Domain | Queries | Distinct query texts | Templates | Gold answer found in its passage |
| --- | --- | --- | --- | --- |
| ISRO | 30,070 | 30,070 | 15 | 18 |
| GFR | 30,050 | 53 | 15 | 0 |
