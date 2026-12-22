/**
 * Tests for the Z3 constraint-consistency engine (real Z3 via z3-solver).
 * Run: npx tsx scripts/test_z3_engine.ts
 */
import assert from 'node:assert/strict';
import { extractSMTConstraints, solveSMTConstraints, warmUpZ3 } from '../src/lib/z3SolverEngine';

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

const t0 = performance.now();
const loaded = await warmUpZ3();
console.log(`Z3 loaded: ${loaded} (${Math.round(performance.now() - t0)} ms)\n`);
if (!loaded) {
  console.log('Z3 could not be loaded on this host (its WASM build reserves 2 GB). Free memory and retry.');
  process.exit(1);
}

const ce20 = 'The CE-20 cryogenic engine operates with a nominal vacuum thrust of 186.18 kN. Its specific impulse is 443 seconds.';

await test('extraction keeps decimals and invents no constraints', () => {
  const c = extractSMTConstraints(ce20);
  assert.ok(c.some((x) => x.variable === 'thrust' && x.value === 186.18 && x.operator === '=='));
  assert.equal(extractSMTConstraints('The CE-20 is a cryogenic engine built for GSLV.').length, 0);
});

await test('matching value is SAT and the proof trace is Z3 output', async () => {
  const r = await solveSMTConstraints('The engine thrust is 186.18 kN.', extractSMTConstraints(ce20));
  assert.equal(r.smtStatus, 'SAT');
  assert.equal(r.claimAssertionsChecked, 1);
  assert.match(r.solverEngine, /Z3/);
  assert.match(r.proofTrace, /\(check-sat\) ; -> sat/);
});

await test('value within the 0.5% equality tolerance is SAT; outside it is UNSAT', async () => {
  const src = extractSMTConstraints(ce20);
  assert.equal((await solveSMTConstraints('The engine thrust is 186.5 kN.', src)).smtStatus, 'SAT');
  const r = await solveSMTConstraints('The engine thrust is 200 kN.', src);
  assert.equal(r.smtStatus, 'UNSAT');
  assert.equal(r.violatedCount, 1);
  assert.match(r.conflicts[0], /thrust == 200/);
});

await test('lower bound from the source: below it is UNSAT, above it is SAT', async () => {
  const src = extractSMTConstraints('Procurement value above 500000 INR requires open tender.');
  assert.equal(src[0].operator, '>=');
  assert.equal((await solveSMTConstraints('The value is 750000 INR.', src)).smtStatus, 'SAT');
  assert.equal((await solveSMTConstraints('The value is 400000 INR.', src)).smtStatus, 'UNSAT');
});

await test('claim with no value for a constrained variable is vacuously SAT (0 checked)', async () => {
  const r = await solveSMTConstraints('The CE-20 is used on the upper stage.', extractSMTConstraints(ce20));
  assert.equal(r.smtStatus, 'SAT');
  assert.equal(r.claimAssertionsChecked, 0);
});

await test('mutually inconsistent source constraints give UNKNOWN, not SAT', async () => {
  const src = extractSMTConstraints('Thrust is 186 kN in vacuum. Thrust is 150 kN at sea level.');
  const r = await solveSMTConstraints('The thrust is 186 kN.', src);
  assert.equal(r.smtStatus, 'UNKNOWN');
  assert.equal(r.isSatisfiable, false);
});

await test('concurrent checks are serialized and all return correct results', async () => {
  const src = extractSMTConstraints(ce20);
  const claims = Array.from({ length: 10 }, (_, i) => `The engine thrust is ${i % 2 ? 186.18 : 300} kN.`);
  const res = await Promise.all(claims.map((c) => solveSMTConstraints(c, src)));
  assert.deepEqual(res.map((r) => r.smtStatus), claims.map((_, i) => (i % 2 ? 'SAT' : 'UNSAT')));
});

console.log(failures === 0 ? '\nAll tests passed.' : `\n${failures} test(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
