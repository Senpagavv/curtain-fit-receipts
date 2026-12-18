import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { jobs, solve, verifyBoundaries } from './cut.mjs';
verifyBoundaries();
const root = fileURLToPath(new URL('.', import.meta.url));
const raw = (f) => readFileSync(new URL(f, import.meta.url));
const image = raw('evidence/skills.v5');
const sha = (b) => createHash('sha256').update(b).digest('hex');
assert.equal(
  sha(image),
  '88b6b0f04cc3afa41497bf1b38c5df1dbb6d1a0ca367c16d9aadf17c6245a7d7',
);
const ids = {
  Oriole:
    'sha256-aceb7c8ff35abe317afc1eec63d24a22c0a3bbcccb2db78340af41022db6f6ce',
  Heron:
    'sha256-84919f54eebe275446a9b1c4ea1c7bdcc7c1cd47a76960af3a6399256fff07e9',
};
function bind(key, bundle) {
  const r = bundle.receipt;
  assert.equal(r.query, key + ' curtain', 'wrong workshop ticket');
  assert.deepEqual(
    r.queryResult.plan.textQuery.terms.map((t) => t.text),
    [key.toLowerCase(), 'curtain'],
  );
  assert.equal(r.returned.length, 1);
  assert.equal(r.returned[0].objectId, ids[key]);
  assert.equal(r.queryResult.hits[0].objectId, ids[key]);
}
for (const key of Object.keys(jobs)) {
  const doc = raw('skills/' + key.toLowerCase() + '/SKILL.md')
    .toString()
    .replaceAll('\r\n', '\n')
    .trim();
  assert(image.includes(doc));
  const best = solve(jobs[key])[0];
  assert(doc.includes('is ' + jobs[key].phase + ' mm.'));
  assert(doc.includes(best.end + ' mm'));
  assert(doc.includes(Math.abs(best.margin) + ' mm'));
  assert(doc.includes(best.margin >= 0 ? 'ACCEPT.' : 'HOLD.'));
  const f = 'evidence/' + key + '.json',
    bundle = JSON.parse(raw(f)),
    proof = JSON.parse(raw('evidence/' + key + '.proof.json'));
  assert.equal(proof.cite.bundleSha256, 'sha256-' + sha(raw(f)));
  assert.equal(proof.verify.ok, true);
  for (const action of ['verify', 'cite']) {
    const r = execFileSync(
      process.execPath,
      [
        process.argv[2] || './node_modules/@knolo/cli/bin/knolo.mjs',
        'receipt',
        action,
        f,
        '--pack',
        'evidence/skills.v5',
      ],
      { cwd: root, encoding: 'utf8', timeout: 30000 },
    );
    assert.deepEqual(JSON.parse(r), proof[action]);
  }
  bind(key, bundle);
  assert.throws(
    () => bind(key === 'Heron' ? 'Oriole' : 'Heron', bundle),
    /wrong workshop ticket/,
  );
  console.log(key, 'verify and cite reproduced; swapped ticket rejected');
}
