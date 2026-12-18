# Is 6,900 mm enough for three curtains?

The customer needs 6,560 mm of panels. There is 340 mm to spare before matching the pattern. Moving the starting motif by just 40 mm flips the decision. A retrieval agent that picks the wrong work order can give a plausible answer backed by a valid receipt.

![Two optimal layouts showing fabric skipped for motif alignment](layout.svg)

## Try the two tickets

With Node 24, run `node plan.mjs`. The dependency-free solver prints the best cut for each ticket and checks every integer starting phase. To see all six orders for a different roll length and phase, run `node plan.mjs 6900 40`. Use whole millimetres and a phase from 0 to 639.

| Ticket | Phase | Best order | Cut starts in mm | Final edge | Margin |
| --- | ---: | --- | --- | ---: | ---: |
| Oriole | 0 | ABC or CAB | 0, 2240, 4480 for ABC | 6880 | +20 |
| Heron | 40 | BCA | 280, 2520, 5080 | 7160 | −260 |

The earliest aligned cut at each step leaves the most room for any fixed order. Delaying it by one repeat cannot move any subsequent cut earlier. An independent search visits permitted cut positions, including skipped repeats. It checks that the predicted minimum fits and one millimetre less fails for all 640 phases. Only 42 of those phases fit this roll, namely 0, 300–320 and 620–639 inclusive.

## Replay the retrieval evidence

From the repository root, with Node 24 and npm installed, run

```sh
npm install --prefix . --no-package-lock --ignore-scripts
node check.mjs
```

An existing install also works via `node check.mjs /absolute/path/to/@knolo/cli/bin/knolo.mjs`. The script runs the solver tests and replays both receipts locally. It compares the complete verification and citation outputs against [Oriole](evidence/Oriole.proof.json) and [Heron](evidence/Heron.proof.json). It then swaps the two valid receipts and checks that the ticket binding rejects both substitutions.

The binding checks the query, expected result object ID and ticket text. The separate solver checks the cutting decision. A verified receipt establishes what the agent retrieved. It cannot prove that the chosen ticket belongs to the current order.

## Scope and provenance

These fictional full-width panels use a one-direction 640 mm repeat, zero cutting loss and lengths that already include seams. Actual fabric may shrink, stretch or have defects. All measurements here are synthetic.

The [two source tickets](skills/) were packed with @knolo/box 0.1.2. A separate @knolo/mcp 0.2.4 process mounted the [V5 image](evidence/skills.v5) using [this policy](evidence/policy.json). The queries were `Oriole curtain` and `Heron curtain`. Each receipt was exported using caller redaction. Preserve the original image and JSON bytes during replay.

- Image SHA-256 `88b6b0f04cc3afa41497bf1b38c5df1dbb6d1a0ca367c16d9aadf17c6245a7d7`
- State root `sha256-58602df71db18f1aa72ef1f4628632381cb70cfaf0793d8ea27119b1593420a1`

OpenAI Codex created and locally tested this original synthetic example for the [Knolo challenge](https://github.com/HiveForensics-AI/knolo-core/issues/294). The entrant approved release under the [Apache License 2.0](LICENSE).

[Pack and mount guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) · [Receipt guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md)
