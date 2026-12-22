/**
 * Tests for the evidence-support module.
 * Run: npx tsx scripts/test_evidence_support.ts
 */
import assert from 'node:assert/strict';
import {
  extractClaims,
  isFormalizable,
  extractNumbers,
  classifyByRule,
  runEvidencePipeline,
  parseJudgeLabel,
} from '../src/lib/evidenceSupport';

let failures = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`PASS  ${name}`);
  } catch (e: any) {
    failures++;
    console.log(`FAIL  ${name}\n      ${e.message}`);
  }
}

const ce20 = {
  id: 'ce20-chunk-1',
  content:
    'The CE-20 cryogenic engine operates with a nominal vacuum thrust of 186.18 kN. Its specific impulse is 443 seconds. The engine is not reusable.',
};
const gfr = {
  id: 'gfr-chunk-7',
  content:
    'Under GFR Rule 154, goods up to a value of Rs. 50,000 may be purchased without inviting quotations. Purchases above this limit require a purchase committee.',
};
const unrelated = { id: 'ar-chunk-3', content: 'The annual report lists outreach events held at ISRO centres during the year.' };

await test('extractClaims splits sentences and keeps decimals intact', () => {
  const claims = extractClaims('The CE-20 delivers 186.18 kN of thrust. Its specific impulse is 443 seconds.');
  assert.equal(claims.length, 2);
  assert.match(claims[0], /186\.18/);
});

await test('extractClaims does not split on "Rs."', () => {
  const claims = extractClaims('Goods up to Rs. 50,000 may be purchased without quotations.');
  assert.equal(claims.length, 1);
});

await test('extractNumbers normalizes Indian digit grouping', () => {
  const n = extractNumbers('a value of Rs. 5,00,000 INR');
  assert.equal(n[0].value, 500000);
});

await test('isFormalizable: numbers and relational phrases yes, plain prose no', () => {
  assert.equal(isFormalizable('Thrust is 186.18 kN.'), true);
  assert.equal(isFormalizable('Purchases above this limit require a committee.'), true);
  assert.equal(isFormalizable('The mission was launched in 2023 from Sriharikota.'), false);
  assert.equal(isFormalizable('The engine uses liquid hydrogen and liquid oxygen.'), false);
});

await test('classifyByRule: matching value is Supported', () => {
  const r = classifyByRule('The CE-20 vacuum thrust is 186.18 kN.', 'The CE-20 cryogenic engine operates with a nominal vacuum thrust of 186.18 kN.', 0.8);
  assert.equal(r.label, 'Supported');
});

await test('classifyByRule: different value in same unit is Contradicted', () => {
  const r = classifyByRule('The CE-20 vacuum thrust is 200 kN.', 'The CE-20 cryogenic engine operates with a nominal vacuum thrust of 186.18 kN.', 0.8);
  assert.equal(r.label, 'Contradicted');
  assert.equal(r.numericConflicts.length, 1);
});

await test('classifyByRule: negation flip is Contradicted', () => {
  const r = classifyByRule('The CE-20 engine is reusable.', 'The CE-20 engine is not reusable.', 1);
  assert.equal(r.label, 'Contradicted');
});

await test('classifyByRule: number absent from evidence (no same-unit value) is Unsupported', () => {
  const r = classifyByRule('The CE-20 burn lasts 720 seconds.', 'The CE-20 cryogenic engine operates with a nominal vacuum thrust of 186.18 kN.', 0.6);
  assert.equal(r.label, 'Unsupported');
});

await test('pipeline: supported, contradicted and unsupported claims are separated', async () => {
  const answer =
    'The CE-20 engine has a vacuum thrust of 186.18 kN. ' +
    'The CE-20 specific impulse is 460 seconds. ' +
    'The CE-20 engine was designed by a private consortium in Europe.';
  const res = await runEvidencePipeline(answer, [ce20, gfr, unrelated]);
  assert.deepEqual(res.claims.map((c) => c.label), ['Supported', 'Contradicted', 'Unsupported']);
  assert.equal(res.claims[0].evidence?.passageId, 'ce20-chunk-1');
  assert.equal(res.passed, false);
});

await test('pipeline: only Supported + formalizable claims reach SMT', async () => {
  const answer =
    'The CE-20 engine has a vacuum thrust of 186.18 kN. ' +
    'The CE-20 cryogenic engine is not reusable. ' +
    'The CE-20 specific impulse is 460 seconds.';
  const res = await runEvidencePipeline(answer, [ce20]);
  const [thrust, reusable, isp] = res.claims;
  assert.equal(thrust.label, 'Supported');
  assert.equal(thrust.sentToSmt, true);
  assert.ok(thrust.smt);
  assert.equal(reusable.label, 'Supported');
  assert.equal(reusable.formalizable, false);
  assert.equal(reusable.sentToSmt, false);
  assert.equal(isp.label, 'Contradicted');
  assert.equal(isp.sentToSmt, false);
  assert.equal(res.stageCounts.sentToSmt, 1);
  assert.equal(res.stageCounts.supportedNotFormalizable, 1);
});

await test('pipeline: GFR threshold claim is Supported and sent to SMT', async () => {
  const res = await runEvidencePipeline('Under GFR Rule 154, goods up to Rs. 50,000 may be purchased without inviting quotations.', [unrelated, gfr]);
  assert.equal(res.claims[0].label, 'Supported');
  assert.equal(res.claims[0].evidence?.passageId, 'gfr-chunk-7');
  assert.equal(res.claims[0].sentToSmt, true);
  assert.equal(res.passed, true);
});

await test('pipeline: no passages means every claim is Unsupported', async () => {
  const res = await runEvidencePipeline('The CE-20 engine has a vacuum thrust of 186.18 kN.', []);
  assert.equal(res.claims[0].label, 'Unsupported');
  assert.equal(res.passed, false);
});

await test('pipeline: LLM judge overrides the rule label and is recorded', async () => {
  const res = await runEvidencePipeline('The CE-20 engine has a vacuum thrust of 186.18 kN.', [ce20], {
    llmClassify: async () => 'Unsupported',
  });
  assert.equal(res.claims[0].label, 'Unsupported');
  assert.equal(res.claims[0].method, 'llm');
});

await test('pipeline: LLM judge returning null falls back to the rule label', async () => {
  const res = await runEvidencePipeline('The CE-20 engine has a vacuum thrust of 186.18 kN.', [ce20], { llmClassify: async () => null });
  assert.equal(res.claims[0].label, 'Supported');
  assert.equal(res.claims[0].method, 'rule');
});

await test('parseJudgeLabel reads exactly one label and rejects ambiguous replies', () => {
  assert.equal(parseJudgeLabel('Supported'), 'Supported');
  assert.equal(parseJudgeLabel('Label: Unsupported.'), 'Unsupported');
  assert.equal(parseJudgeLabel('contradicted'), 'Contradicted');
  assert.equal(parseJudgeLabel('Supported or Contradicted'), null);
  assert.equal(parseJudgeLabel('I am not sure'), null);
});

await test('extractNumbers: "25,000/-" is read as rupees; "CE-20" is not a number', () => {
  assert.equal(extractNumbers('a limit of 25,000/- only')[0].unit, 'inr');
  assert.equal(extractNumbers('The CE-20 engine').length, 0);
});

await test('classifyByRule: changed amount without a unit is Contradicted when its context matches', () => {
  const ev = 'Purchases up to Rs. 25,000/-only on each occasion may be made without inviting quotations.';
  const r = classifyByRule('Purchases up to 35,000/-only on each occasion may be made without inviting quotations.', ev, 0.9);
  assert.equal(r.label, 'Contradicted');
});

await test('classifyByRule: other values in the same unit but a different context do not conflict', () => {
  const ev = 'The first stage produces 4,800 kN of thrust at lift-off. The second stage engine produces 800 kN in vacuum.';
  const r = classifyByRule('The first stage produces 4,800 kN of thrust at lift-off.', ev, 1);
  assert.equal(r.label, 'Supported');
});

console.log(failures === 0 ? '\nAll tests passed.' : `\n${failures} test(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
