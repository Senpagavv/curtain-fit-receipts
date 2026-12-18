import assert from 'node:assert/strict';
export const jobs = {
  Oriole: { roll: 6900, phase: 0 },
  Heron: { roll: 6900, phase: 40 },
};
const specs = { A: [2080, 0], B: [2080, 320], C: [2400, 0] };
const mod = (x) => ((x % 640) + 640) % 640;
const perms = (s) =>
  s.length === 0
    ? ['']
    : [...s].flatMap((c) => perms(s.replace(c, '')).map((x) => c + x));
export function solve({ roll, phase }) {
  assert(Number.isSafeInteger(roll) && roll >= 0 && roll < 1e7);
  assert(Number.isInteger(phase) && phase >= 0 && phase < 640);
  const candidates = perms('ABC').map((order) => {
    let end = 0,
      start = [];
    for (const id of order) {
      const [length, p] = specs[id],
        at = end + mod(p - phase - end);
      assert.equal(mod(at + phase), p);
      assert(at >= end);
      start.push(at);
      end = at + length;
    }
    return { order, start, end, margin: roll - end };
  });
  return candidates.sort((a, b) => a.end - b.end);
}
// Independent feasibility check. Try every first, second, and third
// placement on the motif lattice, including deliberate extra gaps.
function anyFit(roll, phase, ids = 'ABC', after = 0) {
  if (!ids) return true;
  for (const c of ids) {
    const [length, p] = specs[c];
    for (let x = mod(p - phase); x + length <= roll; x += 640)
      if (x >= after && anyFit(roll, phase, ids.replace(c, ''), x + length))
        return true;
  }
  return false;
}
export function verifyBoundaries() {
  const a = solve(jobs.Oriole),
    b = solve(jobs.Heron);
  assert.deepEqual(
    a.filter((x) => x.margin >= 0).map((x) => x.order),
    ['ABC', 'CAB'],
  );
  assert.deepEqual(b[0], {
    order: 'BCA',
    start: [280, 2520, 5080],
    end: 7160,
    margin: -260,
  });
  for (let phase = 0; phase < 640; phase++) {
    const min = solve({ roll: 6900, phase })[0].end;
    assert.equal(anyFit(min, phase), true);
    assert.equal(anyFit(min - 1, phase), false);
  }
  assert.throws(() => solve({ roll: 6900, phase: 640 }));
  assert.throws(() => solve({ roll: 6900.1, phase: 0 }));
  const fits = Array.from(
    { length: 640 },
    (_, phase) => solve({ roll: 6900, phase })[0].margin >= 0,
  );
  assert.deepEqual(
    fits.flatMap((v, i) => (i === 0 || v !== fits[i - 1] ? [i] : [])),
    [0, 1, 300, 321, 620],
  );
  assert.equal(fits.filter(Boolean).length, 42);
  console.log(
    'PASS: all 1,280 capacity checks, input validation, optimal orders, 42 feasible phases',
  );
}
