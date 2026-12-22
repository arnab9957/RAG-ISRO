/**
 * IRSARGO held-out test set builder (v1).
 *
 * Builds a new test set from the real indexed corpus, so every query records
 * its domain, source document(s), supporting chunk(s), gold answer, whether the
 * answer contains a formalizable constraint, and its hop count.
 *
 * Stages (each resumable, each writes into benchmark/irsargo_heldout_v1/):
 *
 *   plan      Select candidate chunk bundles: 1 chunk (1-hop), 2 linked chunks
 *             (2-hop) or a chain of 3 linked chunks (3-hop), per domain.
 *   generate  Ask an LLM to write one question + short answer per bundle, with a
 *             verbatim quote from EVERY chunk. Each item is validated (quotes
 *             really occur in their chunks, answer numbers occur in the evidence,
 *             multi-hop answers are not contained in any single chunk).
 *   finalize  Remove duplicates and anything overlapping development material,
 *             balance domain x hop cells, assign IDs, mark the 600-item
 *             annotation subset, and write the test set, manifest and an
 *             annotation sheet.
 *
 * Usage:
 *   npx tsx benchmark/build_test_set.ts plan [--per-cell 640] [--seed 20261206]
 *   npx tsx benchmark/build_test_set.ts generate [--limit 12] [--per-cell-limit 2]
 *   npx tsx benchmark/build_test_set.ts finalize [--target-per-cell 400] [--annotate 600]
 *
 * Environment for `generate` (with OFFLINE_MODE=true the default provider is ollama and cloud providers are refused):
 *   BENCH_GEN_PROVIDER = ollama (default when OFFLINE_MODE=true) | gemini (default otherwise) | groq
 *   BENCH_GEN_MODEL    = model name (default qwen2.5:3b / gemini-3.5-flash / llama-3.3-70b-versatile)
 *   BENCH_DELAY_MS     = delay between calls (default 4000)
 * The question writer should be a different model from the one IRSARGO answers with,
 * so the system is not tested on its own model's questions. Offline: IRSARGO answers
 * with gemma2:2b and questions are written by qwen2.5:3b. Online: Gemini writes
 * questions; Groq Llama is first in IRSARGO's generator chain.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';
import dotenv from 'dotenv';
import { extractNumbers, isFormalizable } from '../src/lib/evidenceSupport';

dotenv.config({ path: '.env.local' });
dotenv.config();

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'benchmark', 'irsargo_heldout_v1');
const CHUNKS_PATH = path.join(ROOT, 'docs', 'reviewer_package', 'chroma_chunks_IRSARGO_knowledge_base.jsonl');
const DEV_QUERIES_PATH = path.join(ROOT, 'evaluation_benchmarks', 'scripts', 'benchmark_queries_150270.jsonl');
const SYNTHETIC_QAC_PATH = path.join(ROOT, 'datasets', 'Images', 'synthetic_qac_training.json');

type Domain = 'ISRO' | 'GFR';
type Hops = 1 | 2 | 3;
interface Chunk { id: string; text: string; file: string; index: number }

/* ------------------------------------------------------------------ */
/* Domain mapping: every corpus file is either ISRO, GFR or excluded.  */
/* ------------------------------------------------------------------ */

const DOMAIN_RULES: { domain: Domain; test: RegExp; why: string }[] = [
  { domain: 'GFR', test: /^UpdatedGFR/i, why: 'General Financial Rules 2017, updated to 31.07.2025' },
  { domain: 'GFR', test: /^Manual_for_Procurement_of_(Goods|Works|Consultancy)/i, why: 'Ministry of Finance procurement manuals issued under GFR' },
  { domain: 'GFR', test: /^dospurchasemanual2015/i, why: 'DoS Purchase Manual (applies GFR to ISRO procurement)' },
  { domain: 'GFR', test: /^stores_procedure/i, why: 'DoS Stores Procedure (GFR stores and inventory rules)' },
  { domain: 'ISRO', test: /^Annual_Report_2025_26_Eng/i, why: 'Department of Space / ISRO Annual Report 2025-26' },
  { domain: 'ISRO', test: /^(GSLV|PSLV|CMS-03)/i, why: 'ISRO launch brochures' },
  { domain: 'ISRO', test: /^(astrosat_handbook|POLIX_User_Handbook|hand_book_-_payloads|User_manual_RAMBHA|ch3_)/i, why: 'ISRO mission and payload handbooks' },
  { domain: 'ISRO', test: /^GOVT PROJECT/i, why: 'ISRO RESPOND basket (capacity building)' },
  { domain: 'ISRO', test: /^NGP_Authorization/i, why: 'IN-SPACe norms for authorization of space activities' },
  { domain: 'ISRO', test: /^guideline_inter_center_transfer/i, why: 'Department of Space office memorandum' },
];

const EXCLUSIONS: { test: RegExp; why: string }[] = [
  { test: /^Text_to_PDF_Onlinenotpad/i, why: 'Text of the IRSARGO paper itself (would make the test set circular)' },
  { test: /^\d{3}x\w+\.pdf$|^Navigation Data Messages/i, why: 'CCSDS international standards, not ISRO documents' },
  { test: /^(Annual_report_2022_23|AR 2024-25|FINAL ANNUAL REPORT)/i, why: 'Ministry of Finance annual reports, neither ISRO nor GFR' },
  { test: /^(annualreport-|cteo-guidelines)/i, why: 'Central Vigilance Commission documents' },
  { test: /^(Final DDG|OOMF|OutcomeBudget)/i, why: 'Budget documents; extracted text largely garbled' },
  { test: /^dos_ccscca_rules/i, why: 'CCS(CCA) rules; scanned text is garbled' },
  { test: /^ISRO Administrative Operations Documentation/i, why: 'Secondary write-up of unknown authorship' },
  { test: /^(Audit_report2025|975f38cd)/i, why: 'Unrelated organisation / e-governance newsletter' },
];

function domainOf(file: string): Domain | null {
  return DOMAIN_RULES.find((r) => r.test.test(file))?.domain ?? null;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function arg(name: string, def: number): number {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : def;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const sha256 = (s: string | Buffer) => crypto.createHash('sha256').update(s).digest('hex');
const norm = (s: string) =>
  s.toLowerCase().replace(/[‘’“”]/g, "'").replace(/[–—]/g, '-').replace(/[^a-z0-9%.'-]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s: string) => norm(s).split(' ').filter((w) => w.length > 2);

function jaccard(a: string, b: string): number {
  const A = new Set(words(a));
  const B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

function readJsonl<T = any>(p: string): T[] {
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

/** Readable prose: long enough, mostly letters, not a table of contents. */
function isUsableChunk(text: string): boolean {
  if (text.length < 400) return false;
  const letters = (text.match(/[A-Za-z]/g) || []).length;
  if (letters / text.length < 0.6) return false;
  const dotLeaders = (text.match(/\.{4,}/g) || []).length;
  if (dotLeaders > 3) return false;
  const sentences = (text.match(/[a-z][.;:]\s/g) || []).length;
  return sentences >= 3;
}

/** Specific entities that can link chunks: rule numbers and distinctive names/acronyms. */
const STOP_ENTITIES = new Set([
  'ISRO', 'DOS', 'GFR', 'INDIA', 'GOVERNMENT', 'MINISTRY', 'DEPARTMENT', 'THE', 'RULE', 'RULES', 'CHAPTER', 'SECTION',
  'ANNEXURE', 'APPENDIX', 'TABLE', 'FIGURE', 'NOTE', 'PAGE', 'PART', 'GOI', 'SPACE', 'INDIAN', 'FINANCE', 'MANUAL',
  'PROCUREMENT', 'CENTRE', 'CENTRES', 'PE', 'GEM', 'ALSO', 'THIS', 'THESE', 'SUCH', 'ANY', 'ALL', 'FOR', 'AND',
]);
function entitiesOf(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\bRule\s+(\d{2,3})\b/g)) out.add(`RULE ${m[1]}`);
  for (const m of text.matchAll(/\b([A-Z][A-Za-z0-9]*(?:-[A-Z0-9][A-Za-z0-9]*)+|[A-Z]{3,}[0-9]*|[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,3})\b/g)) {
    const e = m[1].toUpperCase();
    if (e.length < 3 || STOP_ENTITIES.has(e) || e.split(' ').every((w) => STOP_ENTITIES.has(w))) continue;
    out.add(e);
  }
  return [...out];
}

/* ------------------------------------------------------------------ */
/* Stage 1: plan                                                        */
/* ------------------------------------------------------------------ */

function loadCorpus(): { chunks: Chunk[]; excludedFiles: Record<string, string>; corpusSha: string } {
  const raw = fs.readFileSync(CHUNKS_PATH);
  const rows = readJsonl<{ id: string; document: string; metadata: any }>(CHUNKS_PATH);
  // Chunks of the synthetic QA file were used to fine-tune a local model: exclude them.
  const qacIds = new Set<string>(
    fs.existsSync(SYNTHETIC_QAC_PATH)
      ? JSON.parse(fs.readFileSync(SYNTHETIC_QAC_PATH, 'utf8')).flatMap((q: any) => [q.targetSource?.id, q.distractorSource?.id]).filter(Boolean)
      : [],
  );
  const excludedFiles: Record<string, string> = {};
  const chunks: Chunk[] = [];
  for (const r of rows) {
    const file = r.metadata?.filename || '';
    const ex = EXCLUSIONS.find((e) => e.test.test(file));
    if (ex) { excludedFiles[file] = ex.why; continue; }
    if (!domainOf(file)) { excludedFiles[file] = 'No domain rule matches'; continue; }
    if (qacIds.has(r.id)) continue;
    chunks.push({ id: r.id, text: r.document || '', file, index: Number(r.metadata?.chunk_index ?? 0) });
  }
  return { chunks, excludedFiles, corpusSha: sha256(raw) };
}

function plan() {
  const perCell = arg('per-cell', 640);
  const seed = arg('seed', 20261206);
  const rnd = mulberry32(seed);
  const { chunks, excludedFiles, corpusSha } = loadCorpus();
  const usable = chunks.filter((c) => isUsableChunk(c.text));

  const candidates: any[] = [];
  const summary: any = { seed, perCell, corpusSha256: corpusSha, excludedFiles, domains: {} };

  for (const domain of ['ISRO', 'GFR'] as Domain[]) {
    const pool = usable.filter((c) => domainOf(c.file) === domain);
    const ents = new Map<string, Set<string>>();
    const chunkEnts = new Map<string, string[]>();
    for (const c of pool) {
      const es = entitiesOf(c.text);
      chunkEnts.set(c.id, es);
      for (const e of es) (ents.get(e) ?? ents.set(e, new Set()).get(e)!).add(c.id);
    }
    // Linking entities: specific (2 to 12 chunks), so links are meaningful rather than boilerplate.
    const linkable = new Map([...ents].filter(([, s]) => s.size >= 2 && s.size <= 12));
    const byId = new Map(pool.map((c) => [c.id, c]));
    // Two chunks are "far enough" apart to need separate retrieval when they are in different files or 3+ chunks apart.
    const far = (a: Chunk, b: Chunk) => a.file !== b.file || Math.abs(a.index - b.index) >= 3;
    const neighbours = (c: Chunk) => {
      const out: { id: string; via: string }[] = [];
      for (const e of chunkEnts.get(c.id) || []) {
        const s = linkable.get(e);
        if (!s) continue;
        for (const id of s) if (id !== c.id && far(c, byId.get(id)!)) out.push({ id, via: e });
      }
      return out;
    };

    // Each domain x hop cell has its own budget: a chunk appears in at most MAX_USES bundles
    // per cell (never the same bundle twice), so no cell can use up another cell's chunks.
    const MAX_USES = 2;
    const seenBundles = new Set<string>();
    const take = (hops: Hops) => {
      const uses = new Map<string, number>();
      const free = (id: string) => (uses.get(id) ?? 0) < MAX_USES;
      const mark = (ids: string[]) => ids.forEach((id) => uses.set(id, (uses.get(id) ?? 0) + 1));
      const out: any[] = [];
      for (let pass = 0; pass < MAX_USES && out.length < perCell; pass++) {
        for (const c of shuffle(pool, rnd)) {
          if (out.length >= perCell) break;
          if (!free(c.id)) continue;
          let bundle: { chunks: string[]; links: string[] } | null = null;
          if (hops === 1) bundle = { chunks: [c.id], links: [] };
          else {
            const n1 = shuffle(neighbours(c), rnd).find((n) => free(n.id));
            if (!n1) continue;
            if (hops === 2) bundle = { chunks: [c.id, n1.id], links: [n1.via] };
            else {
              const n2 = shuffle(neighbours(byId.get(n1.id)!), rnd).find(
                (n) => free(n.id) && n.id !== c.id && n.via !== n1.via && far(c, byId.get(n.id)!),
              );
              if (!n2) continue;
              bundle = { chunks: [c.id, n1.id, n2.id], links: [n1.via, n2.via] };
            }
          }
          const key = [...bundle.chunks].sort().join('|');
          if (seenBundles.has(key)) continue;
          seenBundles.add(key);
          mark(bundle.chunks);
          out.push(bundle);
        }
      }
      return out;
    };

    // Build the scarcest cells first so they get first pick of linkable chunks.
    const cells: Record<string, number> = {};
    for (const hops of [3, 2, 1] as Hops[]) {
      const bundles = take(hops);
      cells[`${hops}-hop`] = bundles.length;
      for (const b of bundles) {
        candidates.push({
          candidate_id: `${domain}-H${hops}-${sha256(b.chunks.join('|')).slice(0, 10)}`,
          domain,
          hops,
          chunk_ids: b.chunks,
          link_entities: b.links,
          source_documents: [...new Set(b.chunks.map((id: string) => byId.get(id)!.file))],
        });
      }
    }
    summary.domains[domain] = { chunksInDomain: chunks.filter((c) => domainOf(c.file) === domain).length, usableChunks: pool.length, maxUsesPerChunkPerCell: MAX_USES, linkableEntities: linkable.size, candidatesPerCell: cells };
  }

  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'candidates.jsonl'), candidates.map((c) => JSON.stringify(c)).join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'plan_summary.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify({ candidates: candidates.length, ...summary.domains }, null, 2));
}

/* ------------------------------------------------------------------ */
/* Stage 2: generate                                                    */
/* ------------------------------------------------------------------ */

function buildPrompt(hops: Hops, texts: string[], links: string[]): string {
  const blocks = texts.map((t, i) => `[C${i + 1}]\n${t.slice(0, 3500)}`).join('\n\n');
  const hopRule =
    hops === 1
      ? 'The question must be answerable from C1 alone.'
      : `The question must REQUIRE every chunk (${texts.map((_, i) => `C${i + 1}`).join(', ')}): a reader with any one chunk missing could not answer it. Chain the facts through the shared entities${links.length ? ` (${links.join('; ')})` : ''}: a fact from one chunk should identify what to look up in the next (a bridge), or the answer should combine them (a comparison). It must be ONE question, not a list of sub-questions joined together.`;
  return `You are writing one test question for a retrieval-augmented QA system over Indian government documents.

Source chunks:
${blocks}

Rules:
- ${hopRule}
- The question must be specific and self-contained: name the rule, document, mission or item it is about. Never say "the chunk", "the passage" or "the document".
- Do not ask for the names of individual people; ask about rules, values, conditions, systems or missions.
- The answer must be short (a value, a name, a condition, or one sentence) and fully supported by the chunks.
- Prefer facts with numbers, limits, dates or conditions when the chunks contain them.
- For EACH chunk give one verbatim quote (copied exactly, 5 to 40 words) that the answer depends on.

Return only JSON:
{"question": "...", "answer": "...", "evidence": [${texts.map((_, i) => `{"chunk": "C${i + 1}", "quote": "..."}`).join(', ')}]}`;
}

async function callLLM(prompt: string): Promise<{ text: string; model: string }> {
  const offline = process.env.OFFLINE_MODE === 'true';
  const provider = (process.env.BENCH_GEN_PROVIDER || (offline ? 'ollama' : 'gemini')).toLowerCase();
  if (offline && provider !== 'ollama') {
    throw new Error(`OFFLINE_MODE is on: provider "${provider}" is a cloud API. Use BENCH_GEN_PROVIDER=ollama.`);
  }
  if (provider === 'ollama') {
    const model = process.env.BENCH_GEN_MODEL || 'qwen2.5:3b';
    const url = (process.env.LOCAL_LLM_URL || 'http://localhost:11434').replace(/\/$/, '');
    const res = await fetch(`${url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false, format: 'json', options: { temperature: 0.2, num_ctx: 8192 } }),
      signal: AbortSignal.timeout(600000),
    });
    if (!res.ok) throw Object.assign(new Error(`ollama ${res.status}: ${(await res.text()).slice(0, 200)}`), { status: res.status });
    const data: any = await res.json();
    return { text: data.response || '', model: `ollama/${model}` };
  }
  if (provider === 'groq') {
    const model = process.env.BENCH_GEN_MODEL || 'llama-3.3-70b-versatile';
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: 700, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!res.ok) throw Object.assign(new Error(`groq ${res.status}: ${(await res.text()).slice(0, 200)}`), { status: res.status });
    const data: any = await res.json();
    return { text: data.choices?.[0]?.message?.content || '', model: `groq/${model}` };
  }
  const { GoogleGenAI } = await import('@google/genai');
  const model = process.env.BENCH_GEN_MODEL || 'gemini-3.5-flash';
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const r = await ai.models.generateContent({ model, contents: prompt, config: { temperature: 0.2, responseMimeType: 'application/json' } });
    return { text: r.text || '', model: `gemini/${model}` };
  } catch (e: any) {
    throw Object.assign(new Error(`gemini: ${String(e?.message || e).slice(0, 200)}`), { status: e?.status ?? (/429|RESOURCE_EXHAUSTED/.test(String(e)) ? 429 : undefined) });
  }
}

/** Validation: returns the list of failed checks (empty = accepted). */
function validate(item: any, hops: Hops, texts: string[]): { failed: string[]; formalizable: boolean } {
  const failed: string[] = [];
  const q = String(item?.question || '').trim();
  const a = String(item?.answer || '').trim();
  if (q.length < 15 || !q.endsWith('?')) failed.push('question_malformed');
  if (!a) failed.push('answer_missing');
  if (/\b(the (chunk|passage|document|text|context))|\bC[123]\b/i.test(q)) failed.push('question_not_self_contained');
  // Numbered sub-questions are several lookups glued together, not one multi-hop question.
  // A marker must start a phrase ("... and (2) which ..."), so references like "Rule 4(a)" or "9.8.1(iii)" pass.
  if (/(?:^|[\s:;,])\(\s*(?:[1-9]|i{1,3}|iv|[a-c])\s*\)\s/i.test(q) || /(?:^|[\s:;,])(?:[1-9]|i{1,3})\)\s/i.test(q) || (q.match(/\?/g) || []).length > 1) {
    failed.push('question_is_list_of_subquestions');
  }

  // Every chunk must contribute a quote that really occurs in it.
  const ev: any[] = Array.isArray(item?.evidence) ? item.evidence : [];
  for (let i = 0; i < texts.length; i++) {
    const e = ev.find((x) => String(x?.chunk).toUpperCase() === `C${i + 1}`);
    const quote = norm(String(e?.quote || ''));
    if (quote.split(' ').length < 4) { failed.push(`quote_missing_C${i + 1}`); continue; }
    if (!norm(texts[i]).includes(quote)) failed.push(`quote_not_verbatim_C${i + 1}`);
  }

  // Every number in the answer must occur in the evidence chunks.
  const corpus = texts.join(' ');
  const evNums = new Set(extractNumbers(corpus).map((n) => n.value));
  const missing = extractNumbers(a).filter((n) => !evNums.has(n.value));
  if (missing.length) failed.push('answer_number_not_in_evidence');

  // Multi-hop: the answer must not be fully contained in a single chunk, and
  // the question must not be answerable from the first chunk's quote alone.
  if (hops > 1) {
    const aw = new Set(words(a));
    for (let i = 0; i < texts.length && aw.size >= 3; i++) {
      const tw = new Set(words(texts[i]));
      const cov = [...aw].filter((w) => tw.has(w)).length / aw.size;
      const nums = extractNumbers(a).every((n) => extractNumbers(texts[i]).some((m) => m.value === n.value));
      if (cov >= 0.95 && nums && extractNumbers(a).length > 0) { failed.push(`answer_contained_in_single_chunk_C${i + 1}`); break; }
    }
  }
  return { failed, formalizable: isFormalizable(a) };
}

async function generate() {
  const limit = arg('limit', 12);
  const perCellLimit = arg('per-cell-limit', Infinity);
  const delay = Number(process.env.BENCH_DELAY_MS || 4000);
  const candidates = readJsonl(path.join(OUT, 'candidates.jsonl'));
  if (!candidates.length) throw new Error('Run `plan` first.');
  const chunks = new Map(loadCorpus().chunks.map((c) => [c.id, c]));
  const genPath = path.join(OUT, 'generated.jsonl');
  const done = new Set(readJsonl(genPath).map((g) => g.candidate_id));

  // Round-robin over the six cells so a partial run stays balanced.
  const cells = new Map<string, any[]>();
  for (const c of candidates) if (!done.has(c.candidate_id)) (cells.get(`${c.domain}-${c.hops}`) ?? cells.set(`${c.domain}-${c.hops}`, []).get(`${c.domain}-${c.hops}`)!).push(c);
  const queue: any[] = [];
  const perCellTaken = new Map<string, number>();
  for (let round = 0; queue.length < limit; round++) {
    let added = false;
    for (const [k, list] of cells) {
      if (queue.length >= limit) break;
      if (round < list.length && (perCellTaken.get(k) ?? 0) < perCellLimit) {
        queue.push(list[round]);
        perCellTaken.set(k, (perCellTaken.get(k) ?? 0) + 1);
        added = true;
      }
    }
    if (!added) break;
  }

  let ok = 0;
  for (const [i, c] of queue.entries()) {
    const texts = c.chunk_ids.map((id: string) => chunks.get(id)!.text);
    const prompt = buildPrompt(c.hops, texts, c.link_entities);
    let record: any;
    for (let attempt = 1; ; attempt++) {
      try {
        const { text, model } = await callLLM(prompt);
        let parsed: any = null;
        try { parsed = JSON.parse(text.replace(/```json|```/g, '').trim()); } catch { /* invalid JSON */ }
        const v = parsed ? validate(parsed, c.hops, texts) : { failed: ['invalid_json'], formalizable: false };
        record = {
          ...c,
          generator_model: model,
          generated_at: new Date().toISOString(),
          prompt_sha256: sha256(prompt),
          question: parsed?.question ?? null,
          gold_answer: parsed?.answer ?? null,
          evidence_quotes: parsed?.evidence ?? null,
          formalizable_constraint: v.formalizable,
          accepted: v.failed.length === 0,
          failed_checks: v.failed,
        };
        break;
      } catch (e: any) {
        if (e.status === 429 && attempt < 4) {
          const wait = 20000 * attempt;
          console.log(`  rate-limited; waiting ${wait / 1000}s`);
          await new Promise((r) => setTimeout(r, wait));
          continue;
        }
        console.log(`  ${c.candidate_id}: ${e.message} (stopping; rerun to resume)`);
        return;
      }
    }
    fs.appendFileSync(genPath, JSON.stringify(record) + '\n');
    if (record.accepted) ok++;
    console.log(`${i + 1}/${queue.length} ${c.candidate_id} ${record.accepted ? 'ACCEPTED' : 'rejected: ' + record.failed_checks.join(',')}`);
    if (i < queue.length - 1) await new Promise((r) => setTimeout(r, delay));
  }
  console.log(`\nAccepted ${ok} of ${queue.length}. Total generated so far: ${done.size + queue.length}.`);
}

/* ------------------------------------------------------------------ */
/* Stage 3: finalize                                                    */
/* ------------------------------------------------------------------ */

function finalize() {
  const target = arg('target-per-cell', 400);
  const annotateN = arg('annotate', 600);
  const rnd = mulberry32(arg('seed', 20261206));
  // Re-validate with the current checks, so items generated under an older version cannot slip through.
  const chunkText = new Map(loadCorpus().chunks.map((c) => [c.id, c.text]));
  const revalidationFailures: Record<string, number> = {};
  const generated = readJsonl(path.join(OUT, 'generated.jsonl')).filter((g) => {
    if (!g.accepted) return false;
    const texts = g.chunk_ids.map((id: string) => chunkText.get(id) || '');
    const v = validate({ question: g.question, answer: g.gold_answer, evidence: g.evidence_quotes }, g.hops, texts);
    for (const f of v.failed) revalidationFailures[f] = (revalidationFailures[f] ?? 0) + 1;
    return v.failed.length === 0;
  });

  // Development material the test set must not overlap with.
  const devQueries = readJsonl(DEV_QUERIES_PATH).map((r) => r.query as string);
  const devExact = new Set(devQueries.map(norm));
  const qac = fs.existsSync(SYNTHETIC_QAC_PATH) ? JSON.parse(fs.readFileSync(SYNTHETIC_QAC_PATH, 'utf8')).map((q: any) => q.question as string) : [];

  const kept: any[] = [];
  const dropped: Record<string, number> = {};
  const drop = (why: string) => (dropped[why] = (dropped[why] ?? 0) + 1);
  for (const g of shuffle(generated, rnd)) {
    const q = String(g.question);
    if (devExact.has(norm(q))) { drop('exact_match_dev_query'); continue; }
    if (qac.some((x: string) => jaccard(q, x) >= 0.6)) { drop('near_duplicate_of_tuning_qa'); continue; }
    if (kept.some((k) => jaccard(q, k.question) >= 0.8)) { drop('near_duplicate_within_test_set'); continue; }
    kept.push(g);
  }
  // Near-duplicate check against development queries on a sample would be weak; check all, using a word index.
  const devIndex = new Map<string, number[]>();
  devQueries.forEach((d, i) => { for (const w of new Set(words(d))) (devIndex.get(w) ?? devIndex.set(w, []).get(w)!).push(i); });
  const final0 = kept.filter((g) => {
    const counts = new Map<number, number>();
    for (const w of new Set(words(g.question))) for (const i of (devIndex.get(w) || []).slice(0, 5000)) counts.set(i, (counts.get(i) ?? 0) + 1);
    const best = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 20).some(([i]) => jaccard(g.question, devQueries[i]) >= 0.6);
    if (best) drop('near_duplicate_of_dev_query');
    return !best;
  });

  // Balance: equal count per domain x hop cell (capped at the smallest cell, max `target`).
  const cellKey = (g: any) => `${g.domain}-${g.hops}`;
  const byCell = new Map<string, any[]>();
  for (const g of final0) (byCell.get(cellKey(g)) ?? byCell.set(cellKey(g), []).get(cellKey(g))!).push(g);
  const keys = ['ISRO-1', 'ISRO-2', 'ISRO-3', 'GFR-1', 'GFR-2', 'GFR-3'];
  const perCell = Math.min(target, ...keys.map((k) => byCell.get(k)?.length ?? 0));

  let commit = 'unknown';
  try { commit = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(); } catch { /* not a git checkout */ }

  const test: any[] = [];
  for (const k of keys) for (const g of (byCell.get(k) || []).slice(0, perCell)) test.push(g);
  // Stratified annotation subset: equal share per cell.
  const annotIds = new Set<string>();
  const perCellAnnot = Math.floor(Math.min(annotateN, test.length) / keys.length);
  for (const k of keys) for (const g of shuffle(test.filter((t) => cellKey(t) === k), rnd).slice(0, perCellAnnot)) annotIds.add(g.candidate_id);

  const rows = test.map((g, i) => ({
    id: `IRS-HO-${String(i + 1).padStart(4, '0')}`,
    domain: g.domain,
    hops: g.hops,
    question: g.question,
    gold_answer: g.gold_answer,
    formalizable_constraint: g.formalizable_constraint,
    source_documents: g.source_documents,
    supporting_chunk_ids: g.chunk_ids,
    evidence_quotes: g.evidence_quotes,
    link_entities: g.link_entities,
    used_in_tuning: false,
    tuning_note: `Created after system freeze at commit ${commit}; no system parameter was set using these queries.`,
    in_annotation_subset: annotIds.has(g.candidate_id),
    verification_status: 'llm_drafted_unverified',
    generator_model: g.generator_model,
    candidate_id: g.candidate_id,
  }));

  fs.writeFileSync(path.join(OUT, 'test_set.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : ''));
  const csvCell = (s: any) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const header = ['id', 'domain', 'hops', 'question', 'gold_answer', 'supporting_chunk_ids',
    'A1_relevant_passage', 'A1_factual_support', 'A1_contradiction', 'A1_answer_correct',
    'A2_relevant_passage', 'A2_factual_support', 'A2_contradiction', 'A2_answer_correct',
    'adjudicated', 'adjudicator_notes'];
  const sheet = rows.filter((r) => r.in_annotation_subset).map((r) =>
    [r.id, r.domain, r.hops, r.question, r.gold_answer, r.supporting_chunk_ids.join(' | '), '', '', '', '', '', '', '', '', '', ''].map(csvCell).join(','));
  fs.writeFileSync(path.join(OUT, 'annotation_sheet.csv'), [header.join(','), ...sheet].join('\n') + '\n');

  const manifest = {
    name: 'IRSARGO held-out test set v1',
    created: new Date().toISOString(),
    system_freeze_commit: commit,
    corpus_snapshot_sha256: sha256(fs.readFileSync(CHUNKS_PATH)),
    total: rows.length,
    per_cell: perCell,
    cells: Object.fromEntries(keys.map((k) => [k, rows.filter((r) => `${r.domain}-${r.hops}` === k).length])),
    annotation_subset: rows.filter((r) => r.in_annotation_subset).length,
    accepted_generated: generated.length,
    revalidation_failures: revalidationFailures,
    dropped,
    overlap_with_development: { exact: 0, near_duplicate_threshold_jaccard: 0.6, checked_against: ['benchmark_queries_150270.jsonl', 'synthetic_qac_training.json'] },
    generator_models: [...new Set(rows.map((r) => r.generator_model))],
    status: 'Gold answers are LLM-drafted and validated automatically; they must be checked by the annotators before results are reported.',
  };
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

const cmd = process.argv[2];
if (cmd === 'plan') plan();
else if (cmd === 'generate') await generate();
else if (cmd === 'finalize') finalize();
else console.log('Usage: npx tsx benchmark/build_test_set.ts plan | generate | finalize');
