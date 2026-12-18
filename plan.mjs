import { jobs, solve, verifyBoundaries } from './cut.mjs';

const args = process.argv.slice(2);
if (args.length === 0) {
  verifyBoundaries();
  for (const [name, stock] of Object.entries(jobs)) {
    const best = solve(stock)[0];
    console.log(name, best.margin >= 0 ? 'ACCEPT' : 'HOLD', best);
  }
} else if (args.length === 2 && args.every((x) => /^\d+$/.test(x))) {
  const [roll, phase] = args.map(Number);
  const plans = solve({ roll, phase });
  console.log(
    JSON.stringify(
      {
        roll,
        phase,
        decision: plans[0].margin >= 0 ? 'ACCEPT' : 'HOLD',
        plans,
      },
      null,
      2,
    ),
  );
} else {
  console.error('Usage: node plan.mjs [rollLengthMm initialPhaseMm]');
  process.exitCode = 2;
}
