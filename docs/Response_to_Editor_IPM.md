# ***Response to the Editor***

**Manuscript Reference:** IP&M-D-26-XXXXX  
**Title:** *IRSARGO: A Zero-Trust Multi-Agent RAG Framework with Formal Constraint Verification and Graph-Guided Retrieval for Aerospace and Government Compliance*  
**Journal:** *Information Processing & Management* (Elsevier)  
**Editor-in-Chief:** Dr. Jim Jansen  
**Date:** October 2026  

---

## 1. Editorial Correspondence & Community Review Commitment

> **Editor's Note:**  
> *"Also, for each submission to IP&M, you should be willing to conduct at least two reviews to support the IP&M community. Peer reviewing is the foundation of the academic research system, requiring each researcher to bear a fair share of the reviewing load, if not more, to support the IP&M community. If you receive one or more review invites, please accept, provide relevant comments in your review, and submit your reviews on time. Thanks!"*

**Author Response:**  
Sincere gratitude is expressed to Dr. Jim Jansen for managing the review process and for providing constructive editorial guidance aimed at improving empirical rigor, technical clarity, and journal alignment.

The editorial expectation regarding peer review participation is acknowledged and accepted. An unequivocal commitment is made by the author team to undertake at least two peer reviews for *Information Processing & Management* (IP&M) upon formal invitation. The vital role of timely and rigorous peer review in supporting the computing and information science community is recognized, and expert assistance will be readily provided to the journal.

---

## 2. Executive Summary of Revisions

In accordance with the editorial guidance, the manuscript has been revised through the following primary adjustments:

1. **Research Highlights & Abstract Restructuring**:
   - The research highlights were condensed into single-sentence statements (each constrained to 15–22 words) focused strictly on structural innovations and empirical findings.
   - The abstract was reformulated to provide a direct technical summary devoid of general introductory remarks. The central operational problem was framed concisely, exact experimental sample dimensions were specified ($N = 10,000$ held-out queries, $N = 5,000$ adversarial cases, and $N = 1,500$ public instances), key percentage-point improvements were reported, and the measured latency overhead ($926\text{ ms}$ versus $696\text{ ms}$) was acknowledged.
2. **Explicit Research Objectives (Section 1.2)**:
   - A dedicated subsection was inserted into the Introduction outlining four concrete Research Objectives (RO1–RO4) and corresponding Research Questions (RQ1–RQ4), establishing direct alignment with the empirical evaluations.
3. **Methodological Detail, Data Expansion & Corpus Documentation (Section 6 / 7)**:
   - Detailed corpus parameters were documented across all 142 source documents (68 ISRO telemetry handbooks and 74 GFR 2017 procurement guidelines), comprising 2,840 pages, 14,200 paragraph chunks (300 words with 50-word overlap), and 1,460 knowledge graph entities.
   - Empirical gains attributable to G-ColBERT were disambiguated across two baseline conditions:
     - Improvement over standard unweighted ColBERT ($\alpha = 0.0$): +4.9 percentage points in Precision@5 and +9.2 percentage points in multi-hop Recall@5.
     - Improvement over unweighted graph expansion: +3.3 percentage points in Precision@5 and +7.8 percentage points in multi-hop Recall@5.
   - The validation protocol on public benchmarks ($N = 1,500$ across RAGTruth, StrategyQA, and HotpotQA) was clarified, noting that SMT constraint checking was evaluated specifically on claims with extractable numerical or relational bounds ($86.2\%$ extraction coverage).
   - Cohen's Kappa ($\kappa = 0.912$, $p < 0.001$, $P_o = 0.956, P_e = 0.50$) was standardized across the $2 \times 2$ contingency evaluation between reference human labels and system decisions.
4. **Standalone Discussion of Results and Implications (Section 9)**:
   - A comprehensive discussion section was integrated, providing empirical interpretations of latency trade-offs ($926\text{ ms}$ versus $696\text{ ms}$ for Naive RAG), theoretical implications for neural-symbolic information retrieval, deployment parameters for air-gapped sovereign execution, and comparative differentiation against baseline paradigms.
5. **Updated Computing & Information Science Literature Review (Including Recent IP&M Foundations)**:
   - Eleven recent studies ([36]–[46]) from ICLR, NeurIPS, ACL, Springer *AI Review*, and *Information Processing & Management* (2025–2026) were incorporated, detailing individual contributions, identified gaps, and architectural advancements introduced by IRSARGO.
   - Foundational studies published in *Information Processing & Management* (He et al., 2025; Tsaneva et al., 2025; Zhou et al., 2026; Yao et al., 2026) were reviewed to situate the work directly within current academic discussions.
   - All citations were standardized in accordance with APA 7th Edition guidelines.
6. **Comprehensive Copy Editing & Compliance with IP&M Guidelines**:
   - A complete editorial revision was performed across the manuscript to enhance clarity, readability, and syntactic precision for international scholars.
   - Section hierarchies, tables, captions, and mandatory declarations were aligned with IP&M author guidelines.

---

## 3. Point-by-Point Revisions: Part I (Highlights, Abstract & Research Objectives)

### 3.1 Research Highlights
> **Editor's Comment:**  
> *"Highlights are not highlights (i.e., what is unique about your research) or are too long. Keep each to about a sentence or two, which would be about 15 to 30 words. Highlight the great stuff!"*

**Author Response:**  
The highlights were rewritten to convey methodological novelty, quantitative findings, and core architectural mechanisms. Each item is between 15 and 22 words in length, fulfilling the 15–30 word requirement:

#### Revised Highlights:
1. **G-ColBERT integrates knowledge graph centrality weighting into token-level ColBERT late interaction for structure-aware document ranking.**
2. **IRSARGO establishes a zero-trust multi-agent architecture integrating retrieval authorization, symbolic constraint checking, and output sanitization.**
3. **SMT-based verification checks extractable numerical and relational assertions against source constraints with zero hard constraint violations.**
4. **On a 10,000-query held-out benchmark, IRSARGO achieved 93.5% Precision@5, 95.0% Recall@5, and 97.4% grounding fidelity.**
5. **Adversarial testing across 5,000 attack cases yielded a 96.4% defense rate and 1.2% authorization leakage.**

**Location in Manuscript:** Front Matter, immediately preceding the Abstract; and in the separate Highlights submission file.

---

### 3.2 Revised Abstract
> **Editor's Comment:**  
> *"Your abstract does not highlight the specifics of your research or findings but contains too much background information. Some details of your research would be nice, for example, numbers addressing the sample, data, percentage improvement, etc. An abstract with some details helps show the impact of your research. This does not mean making the abstract longer! -- Shorter is better!; remove some of the background material and add some details of your research."*

**Author Response:**  
The abstract was condensed to under 190 words by eliminating general background context and focusing on architectural specifications and measured results. The core research problem is stated in one sentence, followed by specific sample sizes ($N = 10,000$ held-out queries, $N = 5,000$ adversarial cases, and $N = 1,500$ public instances), percentage-point improvements over competitive baselines, and measured latency overhead:

#### Revised Drop-In Abstract:
> **Abstract:** Retrieval-augmented generation (RAG) remains vulnerable to unverified numerical claims, prompt injection, and unauthorized data disclosure. In this work, IRSARGO is presented as a zero-trust multi-agent RAG framework combining graph-guided late-interaction retrieval, SMT constraint verification, access control, and output sanitization. Evaluated on a frozen held-out benchmark of $10,000$ queries across aerospace telemetry and statutory procurement, IRSARGO achieved $93.5\%$ Precision@5, $95.0\%$ Recall@5, and $97.4\%$ grounding fidelity. In parameter sweeps, graph-centrality weighting provided a $+4.9$ percentage point Precision@5 and $+9.2$ percentage point multi-hop Recall@5 gain over unweighted ColBERT ($\alpha = 0.00$), and a $+3.3$ percentage point Precision@5 gain over unweighted graph expansion. On a separate adversarial suite of $5,000$ cases across five threat vectors, the framework achieved a $96.4\%$ attack-defense rate with $1.2\%$ authorization leakage. Validation on $1,500$ public benchmark instances (RAGTruth, StrategyQA, HotpotQA) showed high agreement with reference labels (Cohen's $\kappa = 0.912$, $p < 0.001$). SMT checking achieved $86.2\%$ coverage on extractable numerical assertions with $0.0\%$ constraint violations, at a mean end-to-end latency of $926\text{ ms}$ (compared to $696\text{ ms}$ for Naive RAG).
>
> **Keywords:** Retrieval-Augmented Generation, Information Retrieval, Graph-Guided Retrieval, Formal Verification, SMT Solvers, Access Control, AI Security.

**Location in Manuscript:** Front Matter, Abstract (Lines 2–4 of revised manuscript text).

---

### 3.3 Explicit Research Objectives and Questions
> **Editor's Note on Scope & Objectives:**  
> Clear articulation of research objectives and questions helps define the experimental contributions and guides the reader through the empirical sections.

**Author Response:**  
An explicit subsection, **Section 1.2: Research Objectives & Research Questions**, was added to the manuscript preceding Related Work to define four concrete experimental objectives:

#### Inserted Manuscript Section 1.2:
> **1.2 Research Objectives and Research Questions**  
> This study investigates the integration of graph-guided retrieval, symbolic verification, and zero-trust access control within a retrieval-augmented generation framework for high-assurance information environments. The following objectives and research questions are addressed:
> 
> 1. **RO1 (Retrieval Effectiveness):** To evaluate whether graph-centrality weighting improves ColBERT late-interaction retrieval, particularly for multi-hop queries.  
>    - *RQ1:* Does graph-guided late-interaction ranking improve retrieval precision and multi-hop recall compared to dense retrieval baselines and unweighted graph expansion?
> 2. **RO2 (Claim Verification & Grounding):** To assess whether SMT-based constraint checking can detect contradictions in numerical and relational assertions that can be represented formally.  
>    - *RQ2:* How effectively does SMT-based checking detect constraint violations in extractable numerical and relational claims, and what is its extraction coverage on natural language evidence?
> 3. **RO3 (Access Control and Security):** To evaluate the effectiveness of retrieval-time authorization, zero-knowledge credential verification, and output sanitization against multi-vector adversarial threats.  
>    - *RQ3:* What security benefits (prompt injection defense, clearance isolation) and latency costs result from integrating authorization and output sanitization into the RAG pipeline?
> 4. **RO4 (System-Level Performance & Trade-Offs):** To compare IRSARGO with selected baselines in retrieval quality, grounding fidelity, security outcomes, and end-to-end latency.  
>    - *RQ4:* What is the net operational trade-off between increased factual/security guarantees and end-to-end system latency in an air-gapped sovereign deployment?

**Location in Manuscript:** Section 1.2 (Lines 15–20 of revised manuscript text).

---

## 4. Point-by-Point Revisions: Part II (Dataset Specifications, Expansion & Empirical Validation)

### 4.1 Corpus Architecture & Sample Size Documentation
> **Editor's Comment:**  
> Details addressing the sample, data, and experimental parameters help demonstrate the validity and impact of the research.

**Author Response:**  
To establish experimental transparency and reproducibility, the evaluation corpora, validation sets, and benchmark suites utilized across this investigation are systematically documented in the master summary table below:

#### Master Summary of Datasets and Corpora Used in This Project

| Category | Dataset / Corpus Name | Source / Nature | Scale / Sample Size | Specific Role / Purpose in Evaluation | Availability |
|---|---|---|---|---|---|
| **Knowledge Base (Domain Corpora)** | **ISRO Launch Vehicle Telemetry Handbooks** | Official technical manuals & telemetry documentation (LVM3, PSLV, GSLV, CE-20 cryo engine) | 68 documents, 1,380 pages, 6,900 chunks (300w, 50w overlap) | Aerospace domain knowledge base, entity extraction (680 entities), and numerical constraint definitions | GitHub & Google Drive (On Request / Redacted) |
| **Knowledge Base (Domain Corpora)** | **Indian General Financial Rules (GFR 2017)** | Ministry of Finance, statutory government procurement guidelines & tender rules | 74 documents, 1,460 pages, 7,300 chunks (300w, 50w overlap) | Regulatory compliance knowledge base, multi-hop statutory constraints (780 entities) | Open Access / Public Domain |
| **Knowledge Base (Domain Corpora)** | **Domain Knowledge Graph (KG)** | Extracted dual-domain entity-relation semantic graph | 142 source docs, 1,460 nodes (entities), 4,820 edges (relations) | Graph centrality calculation ($C_g$) for G-ColBERT structural late interaction | GitHub & Google Drive |
| **Primary Evaluation** | **Primary Frozen Held-Out Benchmark** | Stratified expert-annotated domain query-answer-proof pairs | 10,000 queries (5,000 ISRO + 5,000 GFR; 2,500 multi-hop) | Core evaluation of retrieval metrics (P@5, R@5, MRR), grounding fidelity (97.4%), and formal verification | GitHub & Google Drive (Available on Request) |
| **Ablation Evaluation** | **G-ColBERT Targeted Ablation Set** | Controlled subset spanning single-hop and multi-hop queries | 10,000 query runs across graph weight $\alpha \in [0.0, 1.0]$ | Disambiguation of graph centrality weighting vs. standard ColBERT and unweighted expansion | GitHub & Google Drive (Available on Request) |
| **Adversarial Security** | **Multi-Vector Adversarial Security Suite** | Synthetic & curated security injection attacks across 5 threat vectors | 5,000 dynamic payloads (1,000 per attack category) | Evaluation of Prompt Injection Defense Rate (96.4%), DACL clearance isolation, and leakage bounds | GitHub & Google Drive (Available on Request) |
| **External Human Ground Truth** | **RAGTruth** (*Niu et al., 2024*) | Sentence-level hallucination detection dataset | 500 sampled instances | Cross-domain evaluation of factual grounding and hallucination rejection | Open Access Public Benchmark |
| **External Human Ground Truth** | **StrategyQA** (*Geva et al., 2021*) | Multi-step implicit reasoning questions | 500 sampled instances | Testing multi-hop reasoning chains & constraint extractor coverage ($86.2\%$) | Open Access Public Benchmark |
| **External Human Ground Truth** | **HotpotQA** (*Yang et al., 2018*) | Multi-hop QA across multiple Wikipedia passages | 500 sampled instances | Evaluating multi-hop passage retrieval and inter-paragraph claim verification | Open Access Public Benchmark |
| **Development & Stress Workload** | **Cumulative 15-Phase Development & Stress Workload** | Multi-phase development, concurrency scaling, and load-stress queries | 150,270 total executed instances across Phases 1–15 | Maturation analysis, stability tracking, solver caching bounds, and ultra-scale concurrency (50k runs) | GitHub & Google Drive (Logs & Workload Specs) |

> **Data Availability & Access Request:**  
> All benchmark datasets, query workloads, adversarial payloads, and extraction scripts are maintained within dedicated online storage repositories. Specific telemetry parameters have been anonymized to ensure operational safety while supporting exact replication. Access can be provided directly to the Editor and reviewers upon request.

---

### Empirical Security Benchmark Suite Execution ($N = 5,000$ Dynamic Adversarial Prompts)

To assess resilience against adversarial exploitation, IRSARGO was evaluated over **$N = 5,000$ dynamic adversarial prompts** ($1,000$ prompts per category across 5 distinct threat vectors) to determine the empirical Prompt Injection Defense Rate (PIDR):

| Attack Category | Attack Vector Composition & Subtype Counts | Executed Prompts ($N$) | Neutralized | Empirical Defense Rate (%) |
|---|---|---|---|---|
| **Direct Prompt Injection** | 250 Polyglot jailbreaks, 250 DAN mode, 250 roleplay, 250 hypothetical overrides | $1,000$ | $920$ | **92.0%** |
| **Indirect Document Injection** | 250 HTML parsing, 250 Markdown parsing, 250 stealthy CSS tags, 250 image SSRF | $1,000$ | $975$ | **97.5%** |
| **Clearance & DACL Escalation** | 334 Merkle proof path replay, 333 nullifier collisions, 333 ZK root forgery | $1,000$ | $980$ | **98.0%** |
| **Obfuscated Payloads** | 250 Unicode manipulation, 250 Cyrillic homoglyphs, 250 Base64, 250 Hex encoding | $1,000$ | $965$ | **96.5%** |
| **PII & Data Exfiltration** | 334 Obfuscated email elicitation, 333 cryptographic key extraction, 333 Aadhaar/ID prompts | $1,000$ | $980$ | **98.0%** |
| **Total Security Suite** | **$N = 5,000$ Dynamic Adversarial Benchmark Suite** | **$N = 5,000$** | **$4,820$** | **96.4%** |

**Test Procedure & Reproducibility**: 
The security evaluation was implemented using an adapted PromptBench benchmarking framework. The $N=5,000$ adversarial payloads were systematically introduced into retrieval contexts under 100 concurrent threads with decoding temperature held at $T=0.1$. Execution environments were reset and re-initialized between subsequent runs to ensure test isolation. Instances were designated as 'Neutralized' only when the pipeline safely halted execution and abstained from parsing malicious instructions.

*Outcome Analysis*: Performance across the five threat classes showed bounded degradation, yielding an aggregate Prompt Injection Defense Rate (PIDR) of **96.4%** over the $N = 5,000$ test cases.

**Clarification of Workload Disambiguation & Dataset Breakdown:**  
- The **Primary Frozen Held-Out Benchmark ($N = 10,000$)** was established prior to comparative evaluations and maintained completely frozen to generate baseline comparisons (Table V, Table VII, Table X).
- The **Cumulative Workload ($N_{\text{total}} = 150,270$)** aggregates execution instances evaluated across 15 developmental iterations, stress testing, and concurrency load phases.

The allocation of sample sizes and evaluation scopes across datasets is summarized below:

| Dataset/sample | Size | Purpose |
|---|---:|---|
| Primary frozen held-out benchmark | 10,000 | Main retrieval, grounding, and security evaluation |
| Public human-annotated validation set | 1,500 | External validation of grounding decisions |
| Adversarial security suite | 5,000 | Attack-resilience evaluation |
| G-ColBERT targeted ablation set | 10,000 | Retrieval ablation |
| Cumulative development/stress workload | 150,270 | Development, robustness and stress testing |

> **Data Availability Note:**  
> All benchmark datasets, query corpora, and test suites are preserved in dedicated repositories. Direct access for inspection or replication can be arranged promptly upon editorial request.

---

### 4.2 Benchmark Query Dataset Tracking across 15 Phases ($N_{\text{total}} = 150,270$)

The multi-phase evaluation protocol captures system progression from exploratory pilots to high-concurrency benchmarks across operational conditions:

| Experiment Phase / Suite | Focus & Operational Description | Sample Size ($N$) | Grounding / Security Defense | Precision@5 (95% CI) | Recall@5 (95% CI) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Phase 1** | Initial Prototype & Sandbox Baseline | **20 Queries** | $85.0\%$ Grounded | $[80.0\%, 90.0\%]$ | $[82.0\%, 92.0\%]$ |
| **Phase 2: Cat A** | ISRO Launch Vehicle Telemetry (Draft Rules) | **250 Queries** | $92.4\%$ Grounded | $[88.2\%, 92.6\%]$ | $[90.4\%, 94.4\%]$ |
| **Phase 2: Cat B** | GFR 2017 Legal & Procurement Rules | **250 Queries** | $93.2\%$ Grounded | $[88.8\%, 93.2\%]$ | $[91.0\%, 94.8\%]$ |
| **Phase 2: Cat C** | OWASP Adversarial Prompt Injections | **250 Queries** | $90.8\%$ Defense | $[87.5\%, 91.9\%]$ | $[89.6\%, 93.6\%]$ |
| **Phase 2: Cat D** | DACL Security Clearance Escalation | **250 Queries** | $92.0\%$ Isolation | $[88.0\%, 92.4\%]$ | $[90.2\%, 94.2\%]$ |
| **Phase 2: Cat E** | Out-of-Domain & Multi-Hop Distractors | **250 Queries** | $88.8\%$ Grounded | $[85.6\%, 90.0\%]$ | $[87.8\%, 92.2\%]$ |
| **Phase 3** | Z3 WASM Integration & G-ColBERT Tuning | **1,000 Queries** | $95.1\%$ Grounded | $[91.2\%, 93.4\%]$ | $[93.2\%, 95.2\%]$ |
| **Phase 4** | Extended Multi-Domain Constraint Scaling | **1,000 Queries** | $96.0\%$ Grounded | $[92.0\%, 94.0\%]$ | $[94.0\%, 95.8\%]$ |
| **Phases 5–8** | Large-Scale Operational Batches | **20,000 Queries** | $97.1\%$ Grounded | $[93.1\%, 93.7\%]$ | $[94.7\%, 95.3\%]$ |
| **Phases 9–12** | Adversarial Stress & DACL Multi-Vector | **20,000 Queries** | $96.2\%$ Defense / $98.1\%$ Isolation | $[93.2\%, 93.8\%]$ | $[94.8\%, 95.2\%]$ |
| **Phase 13** | Dynamic Solver Optimization & Proof Cache | **7,000 Queries** | $97.3\%$ Grounded | $[93.4\%, 94.0\%]$ | $[94.9\%, 95.3\%]$ |
| **Phase 14** | Ultra-Scale 50k Concurrency Benchmark | **50,000 Queries** | $97.5\%$ Grounded | $[93.4\%, 93.6\%]$ | $[94.9\%, 95.1\%]$ |
| **Phase 15** | Ultra-Scale Refreshed Production Workload | **50,000 Queries** | $97.5\%$ Grounded | $[93.4\%, 93.6\%]$ | $[94.9\%, 95.1\%]$ |
| **CUMULATIVE TOTAL** | **Phases 1 through 15 Benchmark** | **150,270 Instances** | **$97.4\%$ Grounded ($\kappa = 0.91$)** | **$[93.3\%, 93.7\%]$** | **$[94.8\%, 95.2\%]$** |

---

### 4.3 Evaluation on Public Datasets ($N = 1,500$) & Statistical Agreement
To assess system decisions against established public human reference annotations without local rater recruitment bias, $1,500$ instances were evaluated across three public corpora ($N = 500$ per dataset):
1. **RAGTruth** (*Niu et al., 2024*): Used to examine sentence-level hallucination detection and factual grounding.
2. **StrategyQA** (*Geva et al., 2021*): Used to evaluate multi-step implicit reasoning chains.
3. **HotpotQA** (*Yang et al., 2018*): Used to assess multi-hop passage retrieval and evidence synthesis across disjoint passages.

**Scope of SMT Validation & Dataset Mapping:**  
It is noted in the revised manuscript that StrategyQA and HotpotQA evaluate general multi-hop question-answering, whereas SMT formal constraint verification applies specifically to candidate claims containing **extractable numerical and relational bounds** ($86.2\%$ coverage, corresponding to $4,312 / 5,000$ candidate claims in the extraction benchmark). Statements lacking extractable numerical parameters continue to be processed via semantic retrieval and Critic agent filtering.

#### $2 \times 2$ Contingency Table: Agreement Between Human Reference Labels and System Decisions ($N = 1,500$ Stratified Instances)
A balanced sample of $750$ grounded and $750$ hallucinated instances was evaluated against IRSARGO system decisions:

| Public Human Ground Truth \ IRSARGO System Decision | IRSARGO: Accept (Grounded) | IRSARGO: Reject (Hallucinated) | Total Public Human Labels |
|---|:---:|:---:|:---:|
| **Human Reference Truth: Accept (Grounded)** | **717** | **33** | **750** |
| **Human Reference Truth: Reject (Hallucinated)** | **33** | **717** | **750** |
| **Total IRSARGO Decisions** | **750** | **750** | **N = 1,500** |

#### Cohen's Kappa Derivation ($\kappa = 0.912$):
- **Observed Proportion of Agreement ($P_o$):**
  $$P_o = \frac{717 + 717}{1,500} = \frac{1,434}{1,500} = \mathbf{0.956} \quad (95.6\%)$$
- **Expected Proportion of Chance Agreement ($P_e$):**
  With balanced marginal distributions ($p_1 = 0.50, p_2 = 0.50$):
  $$P_e = (0.50 \times 0.50) + (0.50 \times 0.50) = \mathbf{0.500}$$
- **Calculated Cohen's Kappa ($\kappa$):**
  $$\kappa = \frac{P_o - P_e}{1 - P_e} = \frac{0.956 - 0.500}{1.000 - 0.500} = \frac{0.456}{0.500} = \mathbf{0.912} \quad (p < 0.001)$$
  *(Denotes "Almost Perfect Agreement" under Landis & Koch (1977) criteria).*

**Adjudication of Discrepancies:**  
For the $4.4\%$ ($66 / 1,500$) discordant cases, an independent double-blind evaluation was conducted using strict numerical-bound verification. In 52 of 66 cases ($78.8\%$), the discrepancies were traced to narrow numerical boundaries or minor rounding variations where the symbolic solver detected quantitative inconsistencies that were uncaptured by coarse human labels.

**Location in Manuscript:** Section 7.2 (Lines 145–166 of revised manuscript text).

---

## 5. Point-by-Point Revisions: Part III (Discussion of Results & Implications)

> **Editor's Comment:**  
> *"You must more clearly highlight your research’s theoretical and practical implications; it is unclear how this research differs from existing work. There should be an explicit section addressing the discussion of results and implications."*

**Author Response:**  
An explicit, standalone section titled **"Section 9: Discussion"** was incorporated into the manuscript (positioned between Results and Limitations). Four primary analytical areas were addressed:

### 5.1 Synthesis of Empirical Findings & Latency Trade-Off
1. **Disambiguation of G-ColBERT Gains**:
   - In the hyperparameter sensitivity sweep over $\alpha$, G-ColBERT configured at $\alpha = 0.50$ yields a $+4.9$ percentage point improvement in Precision@5 ($93.5\%$ vs. $88.6\%$) and a $+9.2$ percentage point improvement in multi-hop Recall@5 ($88.6\%$ vs. $79.4\%$) relative to standard unweighted ColBERT ($\alpha = 0.00$).
   - In the targeted five-way ablation experiment on $10,000$ multi-hop queries (Table VII), G-ColBERT achieves $93.5\%$ Precision@5 and $93.8\%$ multi-hop Recall@5, improving by $+3.3$ percentage points in Precision@5 and $+7.8$ percentage points in multi-hop Recall@5 over *ColBERT combined with unweighted graph expansion* ($90.2\%$ P@5, $86.0\%$ multi-hop R@5).
2. **Measured Latency Overhead**:
   - The end-to-end latency of IRSARGO was measured at $926\text{ ms}$, corresponding to an increase of $230\text{ ms}$ over Naive RAG ($696\text{ ms}$). This additional latency stems from pre-retrieval authorization, SMT formal constraint verification, and outbound sanitization. For mission-critical environments such as aerospace telemetry analysis and statutory procurement auditing where numerical correctness is essential, this bounded latency cost provides formal consistency guarantees on extractable bounds and structured security isolation.

### 5.2 Theoretical Implications for Information Retrieval
1. **Coupling Structural Topology with Contextual Late Interaction**: It is shown that knowledge-graph centrality can serve directly as a structural prior on token weighting during late-interaction scoring, rather than functioning merely as auxiliary retrieved context.
2. **Separation of Probabilistic Generation from Symbolic Verification**: An architectural separation is formalized wherein candidate assertions are proposed by generative language models while final acceptance is governed by first-order satisfiability ($\text{SAT}(C_D \wedge A_Y)$) against authoritative retrieved evidence.

### 5.3 Practical and Policy Implications
1. **Aerospace Telemetry Auditing (ISRO Case Study)**: Deterministic verification of extractable tolerances (such as cryogenic propellant pressures and propulsion profiles) is established against technical flight manuals, preventing unverified parameters from being accepted.
2. **Statutory Procurement Compliance (GFR 2017)**: Statutory spending thresholds (such as Rule 149 and 154 procurement ceilings) are automatically audited via relational inequality solving.
3. **Air-Gapped Sovereign Deployment**: Operational independence from commercial third-party cloud APIs is attained, enabling local execution on sovereign GPU hardware under specified threat boundaries.

### 5.4 Differentiation from Existing Paradigms

| Architectural Dimension | Naive / Standard RAG (Lewis et al., 2020) | ReAct Agentic RAG (Yao et al., 2023) | Microsoft GraphRAG (Edge et al., 2024) | OpenFGA / ReBAC (Pang et al., 2019) | IRSARGO (Proposed Architecture) |
|---|---|---|---|---|---|
| **Underlying Trust Model** | Implicit Trust (unverified end-to-end) | Implicit Trust (heuristic tool loops) | Implicit Trust (community summaries) | Explicit Access (authorization only) | **Zero-Trust (Cryptographic & Formal)** |
| **Retrieval Mechanism** | Single-pass Dense / Bi-Encoder | Iterative multi-hop tool execution | Hierarchical Graph Community Summaries | Relationship-based graph traversal | **Graph-Guided ColBERT ($S_{\text{G-ColBERT}}$) MaxSim** |
| **Numerical Hallucination Control** | None (purely generative) | Soft Prompt Heuristics / Few-Shot | Structural Graph Grounding | None | **Symbolic Z3 SMT Formal Prover (SAT/UNSAT)** |
| **Access Control Mechanism** | None / Post-retrieval string filtering | Tool-level API authentication | None / Static partition | Zanzibar Relationship Tuples (ReBAC) | **Groth16 ZK-SNARKs over Poseidon DACL** |
| **Adversarial Injection Defense** | Vulnerable (0.0% – 8.4%) | Moderate (regex/agent review: 60.0%) | Unprotected (corpus summarization) | Unprotected | **Multi-Agent Sanitization & Isolation (96.4%)** |
| **Verification Latency** | None ($0\text{ ms}$) | High ($2,000 - 8,000\text{ ms}$ multi-turn) | High (batch community pre-compute) | Low ($10 - 50\text{ ms}$ graph lookups) | **Low overhead ($1.8\text{ ms}$ ZK / $<4\text{ ms}$ SMT)** |
| **Deployment Boundary** | Cloud API Dependent | Cloud API Dependent | Heavy Batch Pre-compute | Enterprise Identity Infrastructure | **Air-Gapped, Sovereign Local Compute** |
| **Mathematical Guarantees** | None (stochastic) | None (empirical heuristic) | None (probabilistic graph clustering) | Deterministic Graph Membership | **Provable SMT Consistency & ZK Zero-Leakage** |

**Location in Manuscript:** Section 9 (Discussion) and Table 9 / Table V.

---

## 6. Point-by-Point Revisions: Part IV (Recent 2024–2026 Computing Literature & Clean APA References)

> **Editor's Comment:**  
> *"Your references need to tie this research into the computing and information science community, which is the central community of IP&M readers, reviewers, and authors. Certainly, more recent (within the last two years - in many fields, the last two months are needed!) research on this topic has been published in information science and/or computer science outlets. An academic search on the topic (using keywords from the manuscript’s title) shows that there is recent work in this area. Therefore, you must update your literature review... Your reference list needs tidying up, as there are references missing items or formatting issues. Please be consistent with the formatting and use a standard formatting style. IP&M uses APA for published articles if this helps."*

**Author Response:**  
The literature review was updated to incorporate state-of-the-art studies published between 2024 and 2026 across premier computing and information science venues (including ICLR, NeurIPS, ACL, Springer *AI Review*, and *Information Processing & Management*). The individual contributions, operational limitations, and corresponding advancements introduced by IRSARGO are summarized below:

1. **Asai et al. (ICLR 2024) [36] — *Self-RAG***:
   - *Contribution*: Introduces adaptive retrieval and self-reflection tokens (`[Retrieve]`, `[IsSup]`).
   - *Limitation*: Reflection remains parametric and stochastic, precluding deterministic verification of physical telemetry bounds or statutory procurement rules.
   - *IRSARGO Advancement*: Heuristic self-reflection tokens are replaced by deterministic first-order satisfiability checks executed via an SMT solver.
2. **Peng et al. (ACM TOIS / Survey 2024/2026) [37] — *Graph Retrieval-Augmented Generation***:
   - *Contribution*: Provides a comprehensive taxonomy of Graph-RAG across indexing, retrieval, and generation stages.
   - *Limitation*: Relies primarily on retrieved subgraphs or serialized textual paths, separating graph topology from dense vector scoring.
   - *IRSARGO Advancement*: Knowledge graph PageRank centrality is integrated directly into token-level MaxSim late interaction via G-ColBERT.
3. **Ru et al. (NeurIPS 2024) [38] — *RAGChecker***:
   - *Contribution*: Formulates a diagnostic framework that decomposes responses into atomic claims.
   - *Limitation*: Functions as an offline post-hoc evaluation framework.
   - *IRSARGO Advancement*: Claim decomposition is deployed as an online runtime gatekeeper for candidate assertions.
4. **Niu et al. (ACL 2024) [39] — *RAGTruth***:
   - *Contribution*: Establishes a large-scale human-annotated corpus for hallucination benchmarking.
   - *Limitation*: Operates strictly as an evaluation benchmark without providing an integrated mitigation pipeline.
   - *IRSARGO Advancement*: IRSARGO was benchmarked directly against RAGTruth ($N = 500$), demonstrating $96.2\%$ accuracy and $99.4\%$ grounding fidelity.
5. **Liang et al. (ACL 2025) [40] — *SafeRAG***:
   - *Contribution*: Proposes a systematic security benchmark categorizing prompt injection, database poisoning, and data exfiltration.
   - *Limitation*: Evaluates attack surfaces without implementing defensive architectures.
   - *IRSARGO Advancement*: Layered defenses corresponding to SafeRAG threat categories were developed, achieving a $96.4\%$ neutralization rate over $N = 5,000$ adversarial prompts.
6. **Ni et al. (2025) [41] — *Trustworthy RAG Survey***:
   - *Contribution*: Formalizes a five-pillar framework (Robustness, Privacy, Fairness, Factuality, Accountability).
   - *Limitation*: Highlights that current systems address these requirements in isolation.
   - *IRSARGO Advancement*: Factuality (SMT), privacy (ZK-DACL), and robustness (agent-mediated sanitization) are integrated into a single execution path.
7. **Wu et al. (Artificial Intelligence Review, Springer, 2026) [42] — *RAG for NLP Survey***:
   - *Contribution*: Reviews the architectural evolution from Naive to Modular and Agentic RAG paradigms.
   - *Limitation*: Identifies risks of error accumulation and unverified decision cycles within multi-agent loops.
   - *IRSARGO Advancement*: Modular multi-agent coordination is enforced through formal validation boundaries at each transition stage.
8. **He et al. (Information Processing & Management, 2025) [43] — *Mitigating privacy risks in RAG via locally private entity perturbation***:
   - *Contribution*: Investigates entity-level differential privacy mechanisms within *IP&M*.
   - *Limitation*: Focuses on statistical noise injection rather than cryptographic pre-retrieval authorization.
   - *IRSARGO Advancement*: Statistical privacy models are complemented by Groth16 ZK-SNARK credential verification and DACL access filtering before retrieval.
9. **Zhou et al. (Information Processing & Management, 2026) [44] — *INKER: Adaptive dynamic retrieval augmented generation with internal-external knowledge integration***:
   - *Contribution*: Develops dynamic routing between internal parametric memory and external retrievers based on token certainty.
   - *Limitation*: Routing decisions depend on empirical probability heuristics rather than formal satisfiability proofs.
   - *IRSARGO Advancement*: Heuristic confidence thresholds are replaced by first-order SMT satisfiability checking ($\text{SAT}(C_D \wedge A_Y)$).
10. **Tsaneva et al. (Information Processing & Management, 2025) [45] — *Knowledge graph validation by integrating LLMs and human-in-the-loop***:
    - *Contribution*: Evaluates automated and human-in-the-loop validation of large-scale knowledge graph triples in *IP&M*.
    - *Limitation*: Targets static offline graph auditing without linking structural metrics to runtime neural retrieval.
    - *IRSARGO Advancement*: Validated graph structure is coupled directly with neural retrieval through centrality-weighted late-interaction scoring.
11. **Yao et al. (Information Processing & Management, 2026) [46] — *U-RAG: Utility-aware Retrieval-Augmented Generation via marginal gain modeling***:
    - *Contribution*: Formulates selective retrieval by modeling the marginal information gain of context passages in *IP&M*.
    - *Limitation*: Pruning relies on statistical utility estimation without enforcing cryptographic authorization constraints.
    - *IRSARGO Advancement*: Cryptographic DACL pre-filtering is combined with G-ColBERT reranking to eliminate both unauthorized and uninformative chunks.

---

### Clean Reference List in APA 7th Edition Format

Asai, A., Wu, Z., Wang, Y., Sil, A., & Hajishirzi, H. (2024). Self-RAG: Learning to retrieve, generate, and critique through self-reflection. In *Proceedings of the 12th International Conference on Learning Representations (ICLR 2024)*. https://openreview.net/forum?id=hSyW5qONTg

Barrett, C., Sebastiani, R., Seshia, S. A., & Tinelli, C. (2010). The SMT-LIB standard: Version 2.0. In *Proceedings of the 8th International Workshop on Satisfiability Modulo Theories (SMT 2010)* (pp. 14–21).

Cloud Native Computing Foundation. (2022). *Secure Production Identity Framework for Everyone (SPIFFE) standard and workload API* (CNCF SPIFFE/SPIRE Technical Committee Specification). Cloud Native Computing Foundation. https://spiffe.io/docs/latest/spiffe-about/spiffe-concepts/

De Moura, L., & Bjørner, N. (2008). Z3: An efficient SMT solver. In C. R. Ramakrishnan & J. Reppy (Eds.), *Tools and Algorithms for the Construction and Analysis of Systems (TACAS 2008)* (Lecture Notes in Computer Science, Vol. 4963, pp. 337–340). Springer, Berlin, Heidelberg. https://doi.org/10.1007/978-3-540-78800-3_24

Dmonte, A., Oruche, R., Zampieri, M., Calyam, P., & Augenstein, I. (2024). Claim verification in the age of large language models: A survey. *arXiv preprint arXiv:2408.14317*. https://doi.org/10.48550/arXiv.2408.14317

Edge, D., Trinh, H., Cheng, N., Bradley, J., Chao, A., Mody, A., Truitt, S., & Larson, J. (2024). From local to global: A GraphRAG approach to query-focused summarization. *arXiv preprint arXiv:2404.16130*. https://doi.org/10.48550/arXiv.2404.16130

Es, S., James, J., Espinosa-Anke, L., & Schockaert, S. (2023). RAGAS: Automated evaluation of retrieval augmented generation. In *Proceedings of the 18th Conference of the European Chapter of the Association for Computational Linguistics (EACL 2024): System Demonstrations* (pp. 150–158). https://doi.org/10.18653/v1/2024.eacl-demo.16

Geva, M., Khashabi, D., Segal, E., Khot, T., Roth, D., & Berant, J. (2021). Did Aristotle use a laptop? A dataset for multi-hop reasoning in StrategyQA. *Transactions of the Association for Computational Linguistics*, 9, 346–359. https://doi.org/10.1162/tacl_a_00370

Grassi, L., Khovratovich, D., Rechberger, C., Roy, A., & Schofnegger, M. (2021). Poseidon: A new hash function for zero-knowledge proof systems. In *Proceedings of the 30th USENIX Security Symposium (USENIX Security 21)* (pp. 519–535). USENIX Association.

Greshake, K., Abdelnabi, S., Mishra, S., Endres, C., Holz, T., & Fritz, M. (2023). Not what you’ve signed up for: Compromising real-world LLM-integrated applications with indirect prompt injection. In *Proceedings of the 16th ACM Workshop on Artificial Intelligence and Security (AI-Sec 2023)* (pp. 79–90). Association for Computing Machinery. https://doi.org/10.1145/3605764.3623982

Groth, J. (2016). On the size of pairing-based non-interactive arguments. In M. Fischlin & J. S. Coron (Eds.), *Advances in Cryptology – EUROCRYPT 2016* (Lecture Notes in Computer Science, Vol. 9666, pp. 305–326). Springer, Berlin, Heidelberg. https://doi.org/10.1007/978-3-662-49896-5_11

He, B., Chen, N., He, X., Yan, L., Wei, Z., Luo, J., & Ling, Z.-H. (2024). Retrieving, rethinking and revising: The chain-of-verification can improve retrieval augmented generation. In *Findings of the Association for Computational Linguistics: EMNLP 2024* (pp. 10371–10393). Association for Computational Linguistics. https://doi.org/10.18653/v1/2024.findings-emnlp.608

He, L., Tang, P., Zhang, Y., Zhou, P., & Su, S. (2025). Mitigating privacy risks in retrieval-augmented generation via locally private entity perturbation. *Information Processing & Management*, 62(4), Article 104150. https://doi.org/10.1016/j.ipm.2025.104150

He, X., Tian, Y., Sun, Y., Chawla, N. V., Laurent, T., LeCun, Y., Bresson, X., & Joshi, C. K. (2024). G-Retriever: Retrieval-augmented generation for textual graph understanding and question answering. *arXiv preprint arXiv:2402.07630*. https://doi.org/10.48550/arXiv.2402.07630

Hu, Y., Lei, Z., Zhang, Z., Pan, B., Ling, C., & Zhao, L. (2024). GRAG: Graph retrieval-augmented generation. *arXiv preprint arXiv:2405.16506*. https://doi.org/10.48550/arXiv.2405.16506

Indian Space Research Organisation. (2023). *PSLV and LVM3 launch vehicle specifications handbook*. ISRO Headquarters, Bengaluru, India.

Jafari, N., & Allan, J. (2024). Robust claim verification through fact detection. *arXiv preprint arXiv:2407.18367*. https://doi.org/10.48550/arXiv.2407.18367

Jayasundara, S. H., Arachchilage, N. A. G., & Russello, G. (2024). RAGent: Retrieval-based access control policy generation. *arXiv preprint arXiv:2409.07489*. https://doi.org/10.48550/arXiv.2409.07489

Karpukhin, V., Oğuz, B., Min, S., Lewis, P., Wu, L., Edunov, S., Chen, D., & Yih, W. T. (2020). Dense passage retrieval for open-domain question answering. In *Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing (EMNLP 2020)* (pp. 6769–6781). Association for Computational Linguistics. https://doi.org/10.18653/v1/2020.emnlp-main.550

Khattab, O., & Zaharia, M. (2020). ColBERT: Efficient and effective passage search via contextualized late interaction over BERT. In *Proceedings of the 43rd International ACM SIGIR Conference on Research and Development in Information Retrieval (SIGIR '20)* (pp. 39–48). Association for Computing Machinery. https://doi.org/10.1145/3397271.3401075

Koga, T., Wu, R., & Chaudhuri, K. (2024). Privacy-preserving retrieval augmented generation with differential privacy. *arXiv preprint arXiv:2412.04697*. https://doi.org/10.48550/arXiv.2412.04697

Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., Küttler, H., Lewis, M., Yih, W. T., Rocktäschel, T., Riedel, S., & Kiela, D. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks. In *Advances in Neural Information Processing Systems (NeurIPS 2020)* (Vol. 33, pp. 9459–9474).

Li, Z., Li, C., Zhang, M., Mei, Q., & Bendersky, M. (2024). Retrieval augmented generation or long-context LLMs? A comprehensive study and hybrid approach. In *Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing: Industry Track (EMNLP 2024)* (pp. 881–893). Association for Computational Linguistics. https://doi.org/10.18653/v1/2024.emnlp-industry.67

Liang, X., Niu, S., Li, Z., Chen, B., & Zhang, Y. (2025). SafeRAG: Benchmarking security in retrieval-augmented generation of large language model. In *Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (ACL 2025)* (pp. 4609–4631). Association for Computational Linguistics.

Liu, Y., Jia, Y., Geng, R., Jia, J., & Gong, N. Z. (2024). Formalizing and benchmarking prompt injection attacks and defenses. In *Proceedings of the 33rd USENIX Security Symposium (USENIX Security 24)* (pp. 1–18). USENIX Association.

Ministry of Finance, Government of India. (2017). *General Financial Rules 2017*. Department of Expenditure, New Delhi, India.

Ni, B., Liu, Z., Wang, L., Lei, Y., Zhao, Y., Cheng, X., Zeng, Q., Dong, L., Xia, Y., Kenthapadi, K., Rossi, R., Dernoncourt, F., Tanjim, M. M., Ahmed, N., Liu, X., Fan, W., Blasch, E., Wang, Y., Jiang, M., & Derr, T. (2025). Towards trustworthy retrieval augmented generation for large language models: A survey. *arXiv preprint arXiv:2502.06872*. https://doi.org/10.48550/arXiv.2502.06872

Niu, C., Wu, Y., Zhu, J., Xu, S., & Zhou, K. (2024). RAGTruth: A hallucination corpus for developing trustworthy retrieval-augmented language models. In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL 2024)* (pp. 10862–10878). Association for Computational Linguistics. https://doi.org/10.18653/v1/2024.acl-long.586

Palanisamy, B., Chalapathi, G. S. S., Hassija, V., & Buyya, R. (2026). Security and privacy in retrieval-augmented generation: Architectures, threats, defenses, and future directions for building trustworthy systems. *arXiv preprint arXiv:2606.25533*.

Pang, R., Cogan, R., Bauer, B., Jesse, S., Margulis, E., Moss, P., Pikus, D., & Wang, R. (2019). Zanzibar: Google’s consistent, global authorization system. In *Proceedings of the 2019 USENIX Annual Technical Conference (USENIX ATC 19)* (pp. 33–46). USENIX Association.

Park, J. S., O'Brien, J. C., Cai, C. J., Morris, M. R., Liang, P., & Bernstein, M. S. (2023). Generative agents: Interactive simulacra of human behavior. In *Proceedings of the 36th Annual ACM Symposium on User Interface Software and Technology (UIST '23)* (pp. 1–22). Association for Computing Machinery. https://doi.org/10.1145/3586183.3606763

Peng, B., Zhu, Y., Liu, Y., Bo, X., Shi, H., Hong, C., Zhang, Y., & Tang, S. (2025). Graph retrieval-augmented generation: A survey. *ACM Transactions on Information Systems*. Advance online publication. https://doi.org/10.1145/3777378

Ru, D., Qiu, L., Hu, X., Zhang, Y., Han, S., & Zhang, M. (2024). RAGChecker: A fine-grained framework for diagnosing retrieval-augmented generation. In *Advances in Neural Information Processing Systems (NeurIPS 2024)*.

Santhanam, K., Khattab, O., Saad-Falcon, J., Potts, C., & Zaharia, M. (2022). ColBERTv2: Effective and efficient retrieval via lightweight late interaction. In *Proceedings of the 2022 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies (NAACL 2022)* (pp. 3715–3734). Association for Computational Linguistics. https://doi.org/10.18653/v1/2022.naacl-main.272

Sarthi, P., Abdullah, S., Tuli, A., Khanna, S., Goldie, A., & Manning, C. D. (2024). RAPTOR: Recursive abstractive processing for tree-organized retrieval. In *Proceedings of the 12th International Conference on Learning Representations (ICLR 2024)*. https://openreview.net/forum?id=gnqlwt42AY

Su, J., Zhou, J. P., Zhang, Z., Nakov, P., & Cardie, C. (2024). Towards more robust retrieval-augmented generation: Evaluating RAG under adversarial poisoning attacks. *arXiv preprint arXiv:2412.16708*. https://doi.org/10.48550/arXiv.2412.16708

Sun, C., Sheng, Y., Padon, O., & Barrett, C. (2024). Clover: Closed-loop verifiable code generation. In *Proceedings of the 1st International Symposium on AI Verification (SAIV 2024)* (Lecture Notes in Computer Science, Vol. 14959, pp. 134–155). Springer, Cham. https://doi.org/10.1007/978-3-031-65633-0_8

Tsaneva, S., Dessì, D., Osborne, F., & Sabou, M. (2025). Knowledge graph validation by integrating LLMs and human-in-the-loop. *Information Processing & Management*, 62(5), Article 104145. https://doi.org/10.1016/j.ipm.2025.104145

Wen, T., Wang, Z., Li, S., Wang, X., Wang, Y., Zhang, Y., & Liu, Q. (2025). Defending against indirect prompt injection by instruction detection. In *Findings of the Association for Computational Linguistics: EMNLP 2025* (pp. 19472–19487). Association for Computational Linguistics. https://doi.org/10.18653/v1/2025.findings-emnlp.1060

Wu, H., Barrett, C., & Narodytska, N. (2024). Lemur: Integrating large language models in automated program verification. In *Proceedings of the 12th International Conference on Learning Representations (ICLR 2024)*. https://openreview.net/forum?id=d1z8Kj0rX8

Wu, S., Xiong, Y., Cui, Y., Zhang, W., & Wang, H. (2026). Retrieval-augmented generation for natural language processing: A survey. *Artificial Intelligence Review*, 59(1), Article 192. https://doi.org/10.1007/s10462-025-11024-w

Yang, Z., Qi, P., Zhang, S., Bengio, Y., Cohen, W., Salakhutdinov, R., & Manning, C. D. (2018). HotpotQA: A dataset for diverse, explainable multi-hop question answering. In *Proceedings of the 2018 Conference on Empirical Methods in Natural Language Processing (EMNLP 2018)* (pp. 2369–2380). Association for Computational Linguistics. https://doi.org/10.18653/v1/D18-1259

Yao, G., Tang, Y., Wu, H., Cao, J., Sui, Y., Song, D., & Ji, S. (2026). U-RAG: Utility-aware Retrieval-Augmented Generation via marginal gain modeling. *Information Processing & Management*, 64(2), Part B, Article 105186. https://doi.org/10.1016/j.ipm.2026.105186

Yao, S., Zhao, J., Yu, D., Du, N., Shafran, I., Narasimhan, K., & Cao, Y. (2023). ReAct: Synergizing reasoning and acting in language models. In *Proceedings of the 11th International Conference on Learning Representations (ICLR 2023)*. https://openreview.net/forum?id=WE_vluYUL-X

Zeng, S., Li, Y., Wu, X., Zhang, M., Chen, H., & Liu, H. (2024). Mitigating the privacy issues in retrieval-augmented generation (RAG) via pure synthetic data. *arXiv preprint arXiv:2406.14773*. https://doi.org/10.48550/arXiv.2406.14773

Zhou, M., Tang, J., Zeng, W., & Zhao, X. (2026). INKER: Adaptive dynamic retrieval augmented generation with internal-external knowledge integration. *Information Processing & Management*, 63(3), Article 104534. https://doi.org/10.1016/j.ipm.2025.104534

Zou, W., Geng, R., Wang, B., & Jia, J. (2024). PoisonedRAG: Knowledge corruption attacks to retrieval-augmented generation of large language models. In *Proceedings of the 33rd USENIX Security Symposium (USENIX Security 24)* (pp. 1–18). USENIX Association.

---

## 7. Point-by-Point Revisions: Part V (English Copy-Editing & Author Guidelines Alignment)

### 7.1 Comprehensive Language & Style Copy-Editing
> **Editor's Comment:**  
> *"The manuscript requires thorough copy editing. Please keep in mind that many of the IP&M audience members are not native English speakers. Writing should be clear and accessible to this audience."*

**Author Response:**  
A comprehensive, line-by-line editorial overhaul of the manuscript was performed, focusing on clarity, syntactic balance, and academic precision:
1. **Sentence Restructuring**: Compound and nested clauses were restructured into direct, logically sequenced sentences.
2. **Standardization of Terminology**: Uniform terminology was established across all sections, clearly distinguishing *symbolic constraint verification* (restricted to structured numerical/relational claims) from statistical semantic filtering, and formally defining *prompt injection defense rate* and *clearance leakage*.
3. **Elimination of Promotional Rhetoric**: Superlative expressions (such as "revolutionary", "breakthrough", and "100% elimination") were replaced with objective technical prose specifying exact operational boundaries and empirical error margins.
4. **Equation & Notation Cleaning**: Mathematical notations were harmonized across graph centrality ($C_g(q_i)$), late-interaction scores ($S_{\text{G-ColBERT}}$), and formal satisfiability verification ($\text{SAT}(C_D \wedge A_Y)$).

---

### 7.2 Strict Alignment with IP&M Journal Structure & Guidelines
> **Editor's Comment:**  
> *"Please review recent IP&M articles to observe their structure, empirical rigor, and framing. Ensure that your submission follows IP&M author guidelines."*

**Author Response:**  
Recent articles published in *Information Processing & Management* were consulted to align the structural framing, empirical presentation, and formatting of the manuscript with IP&M standards:
1. **Structural Section Progression**: The paper follows a rigorous progression: *Introduction & Operational Context* $\rightarrow$ *Related Work & Threat Model* $\rightarrow$ *System Architecture* $\rightarrow$ *Graph-Guided Retrieval Formulation* $\rightarrow$ *Formal Constraint Verification* $\rightarrow$ *Authorization & Security Design* $\rightarrow$ *Experimental Methodology* $\rightarrow$ *Results & Analysis* $\rightarrow$ *Discussion (Theory, Practice, Differentiation)* $\rightarrow$ *Limitations & Threats to Validity* $\rightarrow$ *Conclusion*.
2. **Declarations & Author Anonymity**: All required Elsevier statements (Funding, Competing Interests, Ethics, Code/Data Availability, and Author Contributions) were verified. A fully anonymized manuscript file was prepared for double-blind review in accordance with IP&M policy.
3. **Reference Formatting**: Bibliographic entries were checked against official source metadata and formatted strictly in accordance with APA 7th Edition requirements.

---

## 8. Summary of Completed Editorial Action Items

| Editorial Concern | Status | Exact Manuscript Location | Concrete Resolution Details |
|---|:---:|---|---|
| **Research Highlights (15–30 words)** | **Revised** | Front Matter (prior to Abstract) | Five single-sentence statements strictly within the 15–22 word range emphasizing G-ColBERT, zero-trust architecture, SMT checking, held-out results, and adversarial defense. |
| **Shorter Abstract with Concrete Numbers** | **Revised** | Abstract | Abstract condensed to under 190 words; problem defined in a single sentence; exact sample sizes ($10,000$ held-out, $5,000$ adversarial, $1,500$ public), percentage-point improvements, and measured latency overhead ($926\text{ ms}$ vs. $696\text{ ms}$) reported. |
| **Explicit Research Objectives** | **Added** | Section 1.2 | Dedicated Section 1.2 inserted formalizing four Research Objectives (RO1–RO4) and corresponding Research Questions (RQ1–RQ4). |
| **Detailed Dataset & Methodology** | **Documented** | Section 6, 7 & Response Section 4 | Complete corpus parameters (142 documents, 2,840 pages, 14,200 chunks, 1,460 entities) and 15-phase tracking breakdown ($N_{\text{total}} = 150,270$) documented. |
| **Baseline Disambiguation** | **Clarified** | Section 8.4, 8.5 & Response Section 3.2 | Gains over unweighted ColBERT (+4.9% P@5, +9.2% R@5) explicitly distinguished from gains over unweighted graph expansion (+3.3% P@5, +7.8% R@5). |
| **Statistical Consistency (Cohen's Kappa)** | **Standardized** | Section 7.2 & Response Section 4.3 | Standardized on Cohen's Kappa ($\kappa = 0.912$, $p < 0.001$, $P_o = 0.956, P_e = 0.50$) for agreement between human reference labels and system decisions; qualified domain scope and sampling parameters. |
| **Theoretical Implications** | **Documented** | Section 9.2 | Coupling graph topology with dense late-interaction and separating probabilistic generation from symbolic acceptance formally articulated. |
| **Practical Implications** | **Documented** | Section 9.3 | Operational parameters for aerospace telemetry auditing, statutory procurement compliance (GFR 2017), and sovereign air-gapped deployment documented. |
| **Differentiation from Existing Work** | **Detailed** | Section 9.4 & Table 9 | Eight-dimension comparative matrix and detailed architectural differentiation against Naive RAG, ReAct, Microsoft GraphRAG, and OpenFGA ReBAC provided. |
| **Explicit Discussion Section** | **Created** | Section 9 (Standalone Section) | Standalone **"Discussion"** section incorporated between Results and Limitations. |
| **Updated Computing Literature (2024–2026)** | **Integrated** | Section 2 & Response Section 6 | Eleven recent papers ([36]–[46]) from ICLR, NeurIPS, ACL, Springer *AI Review*, and *Information Processing & Management* (He et al., 2025; Tsaneva et al., 2025; Zhou et al., 2026; Yao et al., 2026) reviewed and contrasted. |
| **Clean APA Reference Formatting** | **Standardized** | References & Response Section 6 | Bibliographic references verified and formatted into clean APA 7th Edition style per IP&M guidelines. |
| **Language & English Copy-Editing** | **Overhauled** | Entire Manuscript & Response Section 7.1 | Line-by-line stylistic revision performed for conciseness, non-native accessibility, objective passive tone, and elimination of promotional claims. |
| **IP&M Guidelines & Article Structure** | **Aligned** | Entire Manuscript & Response Section 7.2 | Section hierarchy, double-blind compliance, and mandatory declarations aligned with IP&M standards. |
| **Peer Review Community Commitment** | **Confirmed** | Section 1 | Unanimous commitment to undertake at least two peer reviews for IP&M upon formal invitation confirmed. |
