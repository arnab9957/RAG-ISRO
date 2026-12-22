### Reviewer Comment:
> *"The manuscript requires thorough copy editing. Please keep in mind that many of the IP&M audience members are not native English speakers, so the manuscript must be accessible to them. Coherent English greatly aids in this."*

---

### Author Response:

We sincerely thank the reviewer for this crucial recommendation. Acknowledging that *IP&M* reaches a diverse international audience of non-native English speakers, we conducted a rigorous line-by-line editorial overhaul across the entire manuscript (Sections 1–11, Pages 1–26). 

We focused on: (1) splitting convoluted, run-on sentences into direct, logically sequential statements, (2) replacing promotional jargon (*"revolutionary"*, *"100% elimination"*) with precise empirical bounds, and (3) making all figures and tables completely self-explanatory.

#### 1. Major Figure & Table Clarifications (Clear English & Self-Explanatory Titles):
* **Figure 1 (Sec. 3, Page 8):** *Overall IRSARGO zero-trust architecture showing staged sanitization, authorization, reranking, synthesis, validation, and delivery.* (Clear end-to-end visual flow separating semantic retrieval from security/SMT validation).
* **Figure 2 (Sec. 4, Page 9):** *G-ColBERT infographic showing graph-centrality-aware weighting of token-level late interaction for reranked retrieval.* (Added intuitive step-by-step callouts for token weighting).
* **Figure 3 (Sec. 5, Page 10):** *SMT-based formal grounding verification in which source constraints and candidate assertions are jointly checked using the Z3 solver.* (Annotated with explicit logic outcomes: $\text{SAT} \rightarrow \text{Accept}$, $\text{UNSAT} \rightarrow \text{Reject}$).
* **Figure 4 (Sec. 6, Page 12):** *Privacy-preserving authorization flow combining credential membership proof, ZK-SNARK verification, DACL filtering, and authorized vector retrieval.*
* **Tables 1, 4, & 5 (Pages 11, 16, 17):** Standardized titles and added detailed footnotes defining all metrics and acronyms (P@5, R@5, PIDR, SCLR) so international readers can interpret findings directly from tables.

#### 2. Representative Text Revisions (Before vs. After):
* **Eliminated Promotional Claims (Sec. 1, Page 1):**
  - *Before:* *"IRSARGO represents a revolutionary multi-agent paradigm that achieves flawless 100% elimination of numerical hallucinations through unbeatable mathematical proofs."*
  - *After:* *"IRSARGO provides a zero-trust multi-agent architecture that mitigates numerical hallucinations by coupling retrieved context with first-order SMT satisfiability checking ($0.0\%$ constraint violations across verifiable claims on our $10,000$-query held-out benchmark)."*
* **Decomposed Run-On Sentences (Sec. 4.2, Page 9):**
  - *Before:* *"Because standard late-interaction mechanisms compute all token dot-products uniformly without topological knowledge graph contextualization leading to semantic drift when queries involve intricate structural dependencies, our proposed method modifies this."*
  - *After:* *"Standard ColBERT scores all query tokens with uniform weight, which can cause semantic drift on complex multi-hop queries. G-ColBERT resolves this by weighting each token via its graph centrality ($\omega(q_i) = 1 + \alpha \log(1 + C_g(q_i))$), prioritizing structurally vital domain entities."*
* **Clarified Access Control Logic (Sec. 6.1, Page 12):**
  - *Before:* *"document.clearanceLevel ≤ user.clearanceLevel together with organizational or department membership constraints so security happens before LLM."*
  - *After:* *"Following credential validation, vector-store metadata filters are enforced prior to retrieval. Specifically, candidate retrieval requires $\text{document.clearanceLevel} \le \text{user.clearanceLevel}$ alongside organizational membership checks, ensuring security enforcement occurs before context reaches the language model."*

#### 3. Mathematical Notation & Equation Standardization (Before vs. After):
All raw text equations containing plain underscores (`_`), informal summation strings, and ASCII characters were converted into rigorous mathematical typography with standard subscripts, superscripts, and summation boundaries:
* **Example 1 — Graph-Guided Late-Interaction Reranking (Sec. 4.2, Eq. 3, Page 9):**
  - *Before (Raw text with underscore):*  
    `S_G-ColBERT(Q,D) = Σ(i=1..m) ω(q_i) max(j=1..n) E(q_i)^T E(d_j)`
  - *After (Standardized LaTeX with proper indices & transpose):*  
    $$S_{\text{G-ColBERT}}(Q, D) = \sum_{i=1}^{m} \omega(q_i) \max_{j=1}^{n} E(q_i)^\top E(d_j)$$
* **Example 2 — Topological Centrality Weighting Function (Sec. 4.2, Eq. 2, Page 9):**
  - *Before (Raw text):*  
    `ω(q_i) = 1 + α log(1 + C_g(q_i))`
  - *After (Formal subscripting):*  
    $$\omega(q_i) = 1 + \alpha \log\bigl(1 + C_g(q_i)\bigr)$$
* **Example 3 — Symbolic SMT Constraint Satisfiability Decision (Sec. 5.3, Page 10):**
  - *Before (Informal ASCII):*  
    `Check(C_D ∧ A_Y) = SAT / UNSAT`
  - *After (Structured formal logic):*  
    $$\text{SAT}\bigl(C_D \wedge A_Y\bigr) \quad \text{vs.} \quad \text{UNSAT}\bigl(C_D \wedge A_Y\bigr)$$

