/**
 * Evidence-Support Module (Claim -> Evidence Support -> SMT Consistency)
 *
 * For every claim in a generated answer:
 *   1. retrieve the best supporting passage from the retrieved nodes;
 *   2. classify the claim as Supported / Unsupported / Contradicted
 *      with respect to that passage;
 *   3. send only Supported claims that contain formalizable numerical or
 *      relational content to the SMT consistency check.
 *
 * The default classifier is deterministic (lexical coverage + numeric and
 * negation agreement), so results are reproducible. An LLM judge and an
 * embedding retriever can be injected; every record states which method
 * produced its label, so evaluations can report them separately.
 */

import { extractSMTConstraints, solveSMTConstraints } from './z3SolverEngine';

export type SupportLabel = 'Supported' | 'Unsupported' | 'Contradicted';
export type ClassifierMethod = 'rule' | 'llm';

export interface EvidencePassage {
  id: string;
  content: string;
}

export interface ClaimEvidenceRecord {
  claimId: string;
  claim: string;
  label: SupportLabel;
  method: ClassifierMethod;
  /** Retrieved supporting passage (chunk) and the best-matching sentence in it. */
  evidence: { passageId: string; sentence: string; retrievalScore: number } | null;
  /** Fraction of the claim's content words found in the evidence sentence (0-1). */
  coverage: number;
  /** Numbers in the claim that conflict with numbers in the evidence. */
  numericConflicts: string[];
  negationMismatch: boolean;
  formalizable: boolean;
  /** Whether the claim was sent to the SMT stage (Supported AND formalizable). */
  sentToSmt: boolean;
  /** Z3 result. claimAssertionsChecked = 0 means the source had no constraint on any value the claim states. */
  smt: { status: 'SAT' | 'UNSAT' | 'UNKNOWN'; conflicts: string[]; constraintsEvaluated: number; claimAssertionsChecked: number; latencyMs: number } | null;
  reason: string;
}

export interface EvidencePipelineResult {
  claims: ClaimEvidenceRecord[];
  stageCounts: {
    claimsExtracted: number;
    supported: number;
    unsupported: number;
    contradicted: number;
    sentToSmt: number;
    smtSat: number;
    /** Supported claims sent to Z3 where no stated value had a matching source constraint (trivially SAT). */
    smtVacuous: number;
    smtUnsat: number;
    smtUnknown: number;
    supportedNotFormalizable: number;
  };
  /** True when every claim is Supported and no SMT check returned UNSAT. */
  passed: boolean;
}

export interface EvidencePipelineOptions {
  /** Coverage needed to call a claim Supported (default 0.6). */
  supportThreshold?: number;
  /** Coverage needed before a numeric or negation conflict counts as Contradicted (default 0.5). */
  contradictionThreshold?: number;
  /**
   * Optional retriever: returns one relevance score per passage for the claim
   * (e.g. embedding cosine). Defaults to lexical overlap.
   */
  scorePassages?: (claim: string, passages: EvidencePassage[]) => Promise<number[]>;
  /**
   * Optional LLM judge. Return null to fall back to the rule classifier
   * (e.g. unparseable output or no model available).
   */
  llmClassify?: (claim: string, evidence: string) => Promise<SupportLabel | null>;
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'by', 'with', 'at', 'from', 'as', 'is', 'are',
  'was', 'were', 'be', 'been', 'being', 'this', 'that', 'these', 'those', 'it', 'its', 'which', 'who', 'whom',
  'has', 'have', 'had', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'do', 'does',
  'did', 'than', 'then', 'also', 'such', 'into', 'about', 'under', 'over', 'per', 'each', 'any', 'all', 'their',
  'there', 'here', 'what', 'when', 'where', 'how', 'why', 'if', 'so', 'but', 'up', 'out', 'very', 'i', 'we', 'you',
]);

const NEGATIONS = /\b(not|no|never|none|neither|nor|cannot|can't|won't|isn't|aren't|wasn't|weren't|doesn't|don't|didn't|without|prohibited|forbidden|exempt)\b/i;

const RELATIONAL = /\b(at least|at most|minimum|maximum|not exceed(?:ing)?|exceed(?:s|ing)?|above|below|greater than|less than|more than|fewer than|up to|within|no later than|prior to|before|after|between|equal to|threshold|limit)\b|[<>≤≥=]/i;

// Digits attached to letters by a hyphen are identifiers (CE-20, PSLV-C57, GSLV-F15), not quantities.
const NUMBER = /(?<![\w.\-])(\d{1,3}(?:,\d{2,3})+|\d+)(?:\.(\d+))?(?![\w])/g;

/** Recognized units, mapped to a canonical name so "sec" and "seconds" compare equal. */
const UNITS: Record<string, string> = {
  '%': '%', percent: '%',
  kn: 'kn', n: 'n', ns: 'ns', nms: 'nms',
  kg: 'kg', g: 'g', t: 't', tonne: 't', tonnes: 't', ton: 't', tons: 't',
  s: 's', sec: 's', secs: 's', second: 's', seconds: 's', ms: 'ms', min: 'min', minutes: 'min', hours: 'h', hrs: 'h', h: 'h',
  day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year',
  bar: 'bar', mpa: 'mpa', kpa: 'kpa', pa: 'pa',
  k: 'k', kelvin: 'k', c: 'c', '°c': 'c',
  km: 'km', m: 'm', mm: 'mm', cm: 'cm',
  hz: 'hz', khz: 'khz', mhz: 'mhz', ghz: 'ghz', db: 'db', dbw: 'dbw',
  w: 'w', kw: 'kw', mw: 'mw', v: 'v', kv: 'kv', a: 'a',
  'm/s': 'm/s', 'km/s': 'km/s', 'deg/s': 'deg/s', deg: 'deg', degrees: 'deg',
  rs: 'inr', inr: 'inr', rupees: 'inr', lakh: 'lakh', lakhs: 'lakh', crore: 'crore', crores: 'crore',
};

/* ------------------------------------------------------------------ */
/* Stage 1: claim extraction                                           */
/* ------------------------------------------------------------------ */

/** Splits an answer into sentence-level atomic claims, dropping markup and filler. */
export function extractClaims(answer: string): string[] {
  if (!answer) return [];
  const cleaned = answer
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#>`]/g, ' ')
    .replace(/\[(?:\d+|source[^\]]*)\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Split on sentence ends and bullet separators, but not inside decimals (e.g. 186.18) or abbreviations like "Rs."
  const parts = cleaned
    .replace(/\b(Rs|No|Sr|Dr|Mr|Mrs|Ms|vs|etc|e\.g|i\.e)\./gi, (m) => m.replace('.', '\u0000'))
    .split(/(?<=[.!?])\s+(?=[A-Z0-9(])|\s+[-•]\s+|;\s+/)
    .map((s) => s.replace(/\u0000/g, '.').trim())
    .filter(Boolean);

  return parts.filter((s) => contentWords(s).length >= 3 && !/^(in summary|overall|note:|disclaimer)/i.test(s));
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function contentWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z][a-z0-9-]*|\d+(?:\.\d+)?/g) || [])
    .map((w) => w.replace(/,/g, ''))
    .filter((w) => !STOPWORDS.has(w) && w.length > 1);
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\b(Rs|No|Sr|Dr|vs|etc|e\.g|i\.e)\./gi, (m) => m.replace('.', '\u0000'))
    .split(/(?<=[.!?;])\s+|\n+/)
    .map((s) => s.replace(/\u0000/g, '.').trim())
    .filter((s) => s.length > 0);
}

/** Numbers with their following unit word (if any), normalized: "5,00,000 INR" -> {value: 500000, unit: 'inr'}. */
export function extractNumbers(text: string): { value: number; unit: string; raw: string; before: string[]; after: string[] }[] {
  const out: { value: number; unit: string; raw: string; before: string[]; after: string[] }[] = [];
  NUMBER.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = NUMBER.exec(text)) !== null) {
    const raw = m[0];
    const value = parseFloat(raw.replace(/,/g, ''));
    if (isNaN(value)) continue;
    const after = text.slice(m.index + raw.length, m.index + raw.length + 16);
    const before = text.slice(Math.max(0, m.index - 6), m.index);
    const unitMatch = after.match(/^\s*(%|°c|[a-zA-Z/]+)/);
    let unit = unitMatch ? UNITS[unitMatch[1].toLowerCase()] ?? '' : '';
    // Currency written before the amount: "Rs. 50,000", "INR 5,00,000", "₹ 2 crore".
    if (/(?:rs\.?|inr|₹)\s*$/i.test(before) && (unit === '' || unit === 'inr')) unit = 'inr';
    // Indian amount notation: "25,000/-" means rupees.
    if (unit === '' && /^\/-/.test(after)) unit = 'inr';
    // Two content words on each side identify which quantity the number belongs to.
    const ctxBefore = contentWords(text.slice(Math.max(0, m.index - 60), m.index)).filter((w) => !/^\d/.test(w)).slice(-2);
    const ctxAfter = contentWords(text.slice(m.index + raw.length, m.index + raw.length + 60)).filter((w) => !/^\d/.test(w)).slice(0, 2);
    out.push({ value, unit, raw, before: ctxBefore, after: ctxAfter });
  }
  return out;
}

function isYearLike(n: { value: number; unit: string }): boolean {
  return n.unit === '' && Number.isInteger(n.value) && n.value >= 1900 && n.value <= 2100;
}

function overlapCoverage(claim: string, evidence: string): number {
  const claimWords = Array.from(new Set(contentWords(claim)));
  if (claimWords.length === 0) return 0;
  const evidenceWords = new Set(contentWords(evidence));
  const hits = claimWords.filter((w) => evidenceWords.has(w) || evidenceWords.has(w.replace(/s$/, ''))).length;
  return hits / claimWords.length;
}

/** Formalizable = the claim states a number or a relational constraint the SMT stage can encode. */
export function isFormalizable(claim: string): boolean {
  const nums = extractNumbers(claim).filter((n) => !isYearLike(n));
  return nums.length > 0 || RELATIONAL.test(claim);
}

/* ------------------------------------------------------------------ */
/* Stage 2: evidence retrieval + support classification                */
/* ------------------------------------------------------------------ */

function bestSentence(claim: string, passage: string): { sentence: string; coverage: number } {
  let best = { sentence: '', coverage: 0 };
  const sentences = splitSentences(passage);
  // Also try adjacent sentence pairs, since a claim may combine two neighbouring sentences.
  const windows = sentences.concat(sentences.slice(0, -1).map((s, i) => `${s} ${sentences[i + 1]}`));
  for (const s of windows) {
    const c = overlapCoverage(claim, s);
    if (c > best.coverage || (c === best.coverage && best.sentence && s.length < best.sentence.length)) {
      best = { sentence: s, coverage: c };
    }
  }
  return best;
}

/** Numbers stated in the claim that the evidence contradicts (same unit, different value). */
function findNumericConflicts(claim: string, evidence: string): string[] {
  const claimNums = extractNumbers(claim).filter((n) => !isYearLike(n));
  const evNums = extractNumbers(evidence).filter((n) => !isYearLike(n));
  if (claimNums.length === 0 || evNums.length === 0) return [];

  const conflicts: string[] = [];
  for (const cn of claimNums) {
    const sameValue = evNums.some((en) => Math.abs(en.value - cn.value) <= 1e-9 * Math.max(1, Math.abs(cn.value)));
    if (sameValue) continue;
    // Conflict only when the evidence states a different value for the same quantity:
    // same unit, or (when either side lacks a unit) the same words around the number.
    const sameContext = (en: (typeof evNums)[number]) =>
      (cn.after.length === 2 && cn.after.join(' ') === en.after.join(' ')) ||
      (cn.before.length === 2 && cn.before.join(' ') === en.before.join(' '));
    const rivals = evNums.filter((en) =>
      cn.unit && en.unit ? en.unit === cn.unit && (sameContext(en) || evNums.filter((x) => x.unit === cn.unit).length === 1) : sameContext(en),
    );
    if (rivals.length > 0) {
      conflicts.push(`claim states ${cn.raw}${cn.unit ? ' ' + cn.unit : ''}; evidence states ${rivals.map((e) => `${e.raw}${e.unit ? ' ' + e.unit : ''}`).join(', ')}`);
    }
  }
  return conflicts;
}

export function classifyByRule(
  claim: string,
  evidenceSentence: string,
  coverage: number,
  supportThreshold = 0.6,
  contradictionThreshold = 0.5,
): { label: SupportLabel; numericConflicts: string[]; negationMismatch: boolean; reason: string } {
  const numericConflicts = findNumericConflicts(claim, evidenceSentence);
  const negationMismatch = NEGATIONS.test(claim) !== NEGATIONS.test(evidenceSentence);

  if (coverage >= contradictionThreshold && numericConflicts.length > 0) {
    return { label: 'Contradicted', numericConflicts, negationMismatch, reason: `Numeric conflict: ${numericConflicts.join('; ')}` };
  }
  if (coverage >= Math.max(supportThreshold, contradictionThreshold) && negationMismatch) {
    return { label: 'Contradicted', numericConflicts, negationMismatch, reason: 'Polarity differs: one of claim or evidence is negated and the other is not' };
  }

  const claimNums = extractNumbers(claim).filter((n) => !isYearLike(n));
  const evidenceNums = extractNumbers(evidenceSentence);
  const unmatchedNums = claimNums.filter(
    (cn) => !evidenceNums.some((en) => Math.abs(en.value - cn.value) <= 1e-9 * Math.max(1, Math.abs(cn.value))),
  );

  if (coverage >= supportThreshold && unmatchedNums.length === 0) {
    return { label: 'Supported', numericConflicts, negationMismatch, reason: `Coverage ${coverage.toFixed(2)} >= ${supportThreshold} and all stated numbers appear in the evidence` };
  }
  if (unmatchedNums.length > 0) {
    return {
      label: 'Unsupported',
      numericConflicts,
      negationMismatch,
      reason: `Number(s) ${unmatchedNums.map((n) => n.raw).join(', ')} not found in the evidence`,
    };
  }
  return { label: 'Unsupported', numericConflicts, negationMismatch, reason: `Coverage ${coverage.toFixed(2)} below support threshold ${supportThreshold}` };
}

/* ------------------------------------------------------------------ */
/* Pipeline                                                            */
/* ------------------------------------------------------------------ */

export async function runEvidencePipeline(
  answer: string,
  passages: EvidencePassage[],
  options: EvidencePipelineOptions = {},
): Promise<EvidencePipelineResult> {
  const supportThreshold = options.supportThreshold ?? 0.6;
  const contradictionThreshold = options.contradictionThreshold ?? 0.5;
  const usable = passages.filter((p) => p && p.content && p.content.trim().length > 0);
  const claims = extractClaims(answer);
  const records: ClaimEvidenceRecord[] = [];

  for (let i = 0; i < claims.length; i++) {
    const claim = claims[i];
    const formalizable = isFormalizable(claim);
    const claimId = `claim_${i + 1}`;

    if (usable.length === 0) {
      records.push({
        claimId, claim, label: 'Unsupported', method: 'rule', evidence: null, coverage: 0,
        numericConflicts: [], negationMismatch: false, formalizable, sentToSmt: false, smt: null,
        reason: 'No retrieved passages to check against',
      });
      continue;
    }

    // Stage 2a: retrieve the supporting passage. Retriever score picks the passage;
    // the best sentence inside it is what the claim is judged against.
    let retrievalScores: number[];
    try {
      retrievalScores = options.scorePassages
        ? await options.scorePassages(claim, usable)
        : usable.map((p) => bestSentence(claim, p.content).coverage);
    } catch {
      retrievalScores = usable.map((p) => bestSentence(claim, p.content).coverage);
    }

    // Rank passages by retriever score, then judge against the top 3 and keep the best sentence match.
    const ranked = usable
      .map((p, idx) => ({ p, score: retrievalScores[idx] ?? 0 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    let chosen = { passage: ranked[0].p, score: ranked[0].score, ...bestSentence(claim, ranked[0].p.content) };
    for (const r of ranked.slice(1)) {
      const bs = bestSentence(claim, r.p.content);
      if (bs.coverage > chosen.coverage) chosen = { passage: r.p, score: r.score, ...bs };
    }

    // Stage 2b: classify.
    const rule = classifyByRule(claim, chosen.sentence, chosen.coverage, supportThreshold, contradictionThreshold);
    let label = rule.label;
    let method: ClassifierMethod = 'rule';
    let reason = rule.reason;
    if (options.llmClassify) {
      try {
        const llmLabel = await options.llmClassify(claim, chosen.sentence || chosen.passage.content);
        if (llmLabel) {
          label = llmLabel;
          method = 'llm';
          reason = `LLM judge label (rule classifier said ${rule.label}: ${rule.reason})`;
        }
      } catch {
        /* keep rule label */
      }
    }

    // Stage 3: SMT consistency, only for Supported + formalizable claims.
    const sentToSmt = label === 'Supported' && formalizable;
    let smt: ClaimEvidenceRecord['smt'] = null;
    if (sentToSmt) {
      const constraints = extractSMTConstraints(chosen.passage.content);
      const res = await solveSMTConstraints(claim, constraints);
      smt = {
        status: res.smtStatus,
        conflicts: res.conflicts,
        constraintsEvaluated: res.constraintsEvaluated.length,
        claimAssertionsChecked: res.claimAssertionsChecked,
        latencyMs: res.latencyMs,
      };
    }

    records.push({
      claimId,
      claim,
      label,
      method,
      evidence: { passageId: chosen.passage.id, sentence: chosen.sentence, retrievalScore: Math.round(chosen.score * 10000) / 10000 },
      coverage: Math.round(chosen.coverage * 10000) / 10000,
      numericConflicts: rule.numericConflicts,
      negationMismatch: rule.negationMismatch,
      formalizable,
      sentToSmt,
      smt,
      reason,
    });
  }

  const count = (l: SupportLabel) => records.filter((r) => r.label === l).length;
  const stageCounts = {
    claimsExtracted: records.length,
    supported: count('Supported'),
    unsupported: count('Unsupported'),
    contradicted: count('Contradicted'),
    sentToSmt: records.filter((r) => r.sentToSmt).length,
    smtSat: records.filter((r) => r.smt?.status === 'SAT').length,
    smtVacuous: records.filter((r) => r.smt?.status === 'SAT' && r.smt.claimAssertionsChecked === 0).length,
    smtUnsat: records.filter((r) => r.smt?.status === 'UNSAT').length,
    smtUnknown: records.filter((r) => r.smt?.status === 'UNKNOWN').length,
    supportedNotFormalizable: records.filter((r) => r.label === 'Supported' && !r.formalizable).length,
  };

  return {
    claims: records,
    stageCounts,
    passed: records.length > 0 && stageCounts.unsupported === 0 && stageCounts.contradicted === 0 && stageCounts.smtUnsat === 0 && stageCounts.smtUnknown === 0,
  };
}

/** Builds the prompt for an LLM judge; the reply must be one of the three labels. */
export function buildJudgePrompt(claim: string, evidence: string): string {
  return `You are verifying a claim against a source passage. Use only the passage.

Passage:
"""${evidence}"""

Claim:
"""${claim}"""

Answer with exactly one word:
- Supported: the passage states the claim (numbers, units and conditions agree).
- Contradicted: the passage states something incompatible with the claim (different value, opposite condition).
- Unsupported: the passage neither states nor contradicts the claim.

Label:`;
}

/** Parses a judge reply; returns null if no single label can be read. */
export function parseJudgeLabel(reply: string): SupportLabel | null {
  if (!reply) return null;
  const found = (['Contradicted', 'Unsupported', 'Supported'] as SupportLabel[]).filter((l) => new RegExp(`\\b${l}\\b`, 'i').test(reply));
  return found.length === 1 ? found[0] : null;
}
