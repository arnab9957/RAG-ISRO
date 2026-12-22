# Reviewer Comments and Manuscript Changes Mapping

This document provides a concise, point-by-point mapping between each reviewer/editor comment and the exact revisions implemented in the final paper (*IRSARGO_V8.pdf*).

---

### Comment 1
- **Comment of Reviewer:**
  > "Highlights are not highlights (i.e., what is unique about your research) or are too long. Keep each to about a sentence or two, which would be about 15 to 30 words. Highlight the great stuff!"
- **Our Response in Short:**
  Rewrote highlights into five concise bullet points (15–22 words each) highlighting core methodological contributions (G-ColBERT, Zero-Trust multi-agent architecture, SMT formal constraint verification) and empirical outcomes (93.5% P@5, 96.4% adversarial defense).
- **Section Added/Modified:**
  **Highlights** (Front matter, Page 1).

---

### Comment 2
- **Comment of Reviewer:**
  > "Your abstract does not highlight the specifics of your research or findings but contains too much background information. Some details of your research would be nice, for example, numbers addressing the sample, data, percentage improvement, etc. An abstract with some details helps show the impact of your research. This does not mean making the abstract longer! -- Shorter is better!; remove some of the background material and add some details of your research."
- **Our Response in Short:**
  Cut background prose and condensed abstract to under 190 words. Included precise quantitative metrics: 10,000 held-out queries, 5,000 adversarial payloads, 1,500 public instances, +4.9% P@5 / +9.2% R@5 gains over unweighted ColBERT, 96.4% defense rate, 1.2% clearance leakage, and 926 ms vs 696 ms latency.
- **Section Added/Modified:**
  **Abstract** (Page 1).

---

### Comment 3
- **Comment of Reviewer:**
  > "There needs to be an explicit research objective(s) stated, preferably as a separate section. This helps readers find out what the research is trying to address."
- **Our Response in Short:**
  Created a dedicated subsection defining four distinct Research Objectives (RO1–RO4) alongside corresponding Research Questions (RQ1–RQ4) covering retrieval effectiveness, SMT claim verification, zero-trust security, and operational trade-offs.
- **Section Added/Modified:**
  **Section 1.2: Research Objectives and Research Questions** (Page 2–3).

---

### Comment 4
- **Comment of Reviewer:**
  > "I have questions about your dataset/sample. So, you need to explicitly provide a description of your dataset(s)/samples(s), in the manuscript, which is currently lacking."
- **Our Response in Short:**
  Explicitly documented all corpus parameters: 142 documents across ISRO telemetry (68 docs, 1,380 pages, 6,900 chunks) and GFR 2017 procurement (74 docs, 1,460 pages, 7,300 chunks), a 1,460-node domain KG, frozen 10,000 held-out test set, 5,000-case adversarial suite, 1,500 public benchmark set (Cohen's $\kappa = 0.912$), and 15-phase 150,270 aggregate evaluation queries.
- **Section Added/Modified:**
  **Section 7.1: Dataset, Corpus Architecture, and Evaluation Workloads** & **Section 7.2: Public Human-Annotated Benchmark Validation** (Pages 10–11).

---

### Comment 5
- **Comment of Reviewer:**
  > "You must more clearly highlight your research’s theoretical and practical implications; it is unclear how this research differs from existing work. There should be an explicit section addressing the discussion of results and implications."
- **Our Response in Short:**
  Added a standalone Discussion section detailing theoretical implications (unifying graph topology with late interaction, separating probabilistic generation from symbolic verification), practical implications (mission-critical ISRO telemetry and GFR statutory procurement), and an 8-dimensional comparison matrix differentiating IRSARGO from Naive RAG, ReAct, GraphRAG, and OpenFGA.
- **Section Added/Modified:**
  **Section 9: Discussion** (Pages 15–16; Subsections 9.1 Synthesis & Latency Trade-Off, 9.2 Theoretical Implications, 9.3 Practical and Policy Implications, 9.4 Differentiation from Existing Paradigms).

---

### Comment 6
- **Comment of Reviewer:**
  > "The manuscript requires thorough copy editing. Please keep in mind that many of the IP&M audience members are not native English speakers, so the manuscript must be accessible to them. Coherent English greatly aids in this."
- **Our Response in Short:**
  Conducted line-by-line copy editing: decomposed complex run-on sentences, eliminated subjective promotional jargon ("revolutionary", "100% elimination"), harmonized mathematical notations, and adopted clear, objective technical English accessible to international readers.
- **Section Added/Modified:**
  **Entire Manuscript** (Sections 1 through 10, throughout Pages 1–17).

---

### Comment 7
- **Comment of Reviewer:**
  > "The manuscript is short, so you have space to go into more detail concerning this research’s prior literature, methods, data, and implications."
- **Our Response in Short:**
  Expanded manuscript to an 18-page comprehensive journal article: expanded Section 2 literature review, Section 4 G-ColBERT formulation, Section 5 SMT formal verification mechanics, Section 6 ZK-SNARK access control, Section 7 evaluation data, and Section 9 discussion.
- **Section Added/Modified:**
  **Sections 2, 4, 5, 6, 7, 8, and 9** (Pages 3–16).

---

### Comment 8
- **Comment of Reviewer:**
  > "Your references need to tie this research into the computing and information science community, which is the central community of IP&M readers, reviewers, and authors. Certainly, more recent (within the last two years - in many fields, the last two months are needed!) research on this topic has been published in information science and/or computer science outlets. An academic search on the topic (using keywords from the manuscript’s title) shows that there is recent work in this area. Therefore, you must update your literature review."
- **Our Response in Short:**
  Updated literature review with recent 2024–2026 computing and information science publications from ICLR, NeurIPS, ACL, and Springer *AI Review*, with special emphasis on recent *Information Processing & Management* articles (He et al., 2025; Tsaneva et al., 2025; Zhou et al., 2026; Yao et al., 2026).
- **Section Added/Modified:**
  **Section 2.7: Recent Computing and Information-Science Context** & **Section 2.8: Research Gap and Novelty Positioning** (Pages 4–5).

---

### Comment 9
- **Comment of Reviewer:**
  > "Your reference list needs tidying up, as there are references missing items or formatting issues. Please be consistent with the formatting and use a standard formatting style. IP&M uses APA for published articles if this helps."
- **Our Response in Short:**
  Tidied and standardized all bibliographic citations into strict APA 7th Edition style with complete author lists, publication years, titles, venue names, volume/issue/page numbers, and DOI/URL links.
- **Section Added/Modified:**
  **References** (Pages 17–18).

---

### Comment 10
- **Comment of Reviewer:**
  > "Please review recent IP&M articles on similar topics to get some insights on manuscript structure, presentation, and level of research."
- **Our Response in Short:**
  Realigned manuscript structure with IP&M standards: explicit research questions (RQ1–RQ4), ablation studies (G-ColBERT, components, hyperparameters), detailed threat models, and balanced discussion of empirical trade-offs.
- **Section Added/Modified:**
  **Sections 1.2, 2.2, 7, 8.4–8.6, and 9** (Pages 2–16).

---

### Comment 11
- **Comment of Reviewer:**
  > "Please see IP&M’s author guidelines, which may assist you in preparing your manuscript... If you decide to resubmit, please include a detailed (and titled as) ***Response to the Editor*** highlighting your changes."
- **Our Response in Short:**
  Complied with Elsevier IP&M author guidelines (anonymized manuscript structure, author declarations, conflict of interest, data availability). Prepared a comprehensive standalone document titled `Response to the Editor` providing detailed point-by-point explanations and tables.
- **Section Added/Modified:**
  **Front Matter, Declarations** (Page 16) and standalone submission file **Response to the Editor** (`docs/Response_to_Editor_IPM.md`).

---

### Comment 12
- **Comment of Reviewer / Community Commitment:**
  > "Also, for each submission to IP&M, you should be willing to conduct at least two reviews to support the IP&M community. Peer reviewing is the foundation of the academic research system, requiring each researcher to bear a fair share of the reviewing load... Thanks!"
- **Our Response in Short:**
  Acknowledged and accepted the reviewing commitment, confirming that the author team will willingly conduct at least two peer reviews for IP&M upon receiving invitations.
- **Section Added/Modified:**
  **Response to the Editor (Section 1)** & Editorial Cover Letter.
