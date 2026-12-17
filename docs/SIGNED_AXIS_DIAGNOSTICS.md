# Independent signed axes and signed permutation diagnosis

This offline follow-up preserves the original 192-episode global polarity/navigation experiment and does not change the live game. Base revision: `1623e7801c3810bb869a5d7bd6be46e086b97f45`. Native laboratory: dedicated/navigation-lab.cjs; flight algebra: game/flight-core.js.

## Method

An external wrapper maps each commanded turn to a fixed signed physical axis. The estimator sees only delivered local_delta, turn_alignment, speed, step and terminal observations, its commands, the known reset frame (identity), and the documented rotation model. The initial local_delta supplies the stationary target in that frame. No actual mapping is supplied to inference; it is used by the wrapper and offline scoring only. Rotate the reconstructed frame for each candidate, compare all eight predicted target projections with the observed vector, and accept only a unique match within 1e-8 relative Euclidean error. The model assumes known angle 0.096 radians, no motion during turning, exact observation and a constant one-to-one mapping.

Independent signs: probe each unknown axis once, twice with opposite commands, or once with order and sign selected by current task alignment. All probes consume actual native actions. Signed permutations: infer both physical axis and sign, excluding previously identified axes. Seven independent sign bits give 128 configurations; seven signed permuted axes give 128*7! = 645120 configurations. The permutation panel samples 64 distinct maps, not the full space. No noise robustness or unknown initial frame is claimed.

## Executed evidence

The committed implementation at `87b9562055d1dd709fd2f60ab1d892413198732c` was evaluated with the actual repository JS modules loaded in an isolated V8 runtime. Node's CPU timer was unavailable there and shimmed; its output must not be treated as measured CPU. Counts below are actual observed results, not predictions. The subsequent evidence-retention change only attaches failed traces. Node CI independently runs the same campaign and reports real CPU time.

| Unknown sign axes | Maps | Seeds | Cases per mode | Correct per mode | Single / paired actions per case |
|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 4 | 8 | 8 | 1 / 2 |
| 2 | 4 | 4 | 16 | 16 | 2 / 4 |
| 3 | 8 | 4 | 32 | 32 | 3 / 6 |
| 4 | 16 | 4 | 64 | 64 | 4 / 8 |
| 5 | 32 | 4 | 128 | 128 | 5 / 10 |
| 6 | 64 | 4 | 256 | 256 | 6 / 12 |
| 7 | 128 | 4 | 512 | 512 | 7 / 14 |
| Signed permutations | 64 | 4 | 256 | 256 | 7 / 14 |

Across three sign policies (single, paired, directed), two permutation policies, and the separate orientation panels: 3944/3944 complete mapping recoveries in this deterministic panel.

## Orientation plateaus and recovery

A perfect mapping alone did not guarantee orientation. Fixed 0.096-radian turns and greedy alignment can settle at a local maximum below the threshold 0.996. At a plateau, search increasingly long model-predicted sequences, up to depth 2 or 3, and execute only an improving plan. This uses the already learned mapping and charges all executed actions. Intermediate moves can temporarily worsen alignment. The first panel motivated adding depth 3; the second panel uses distinct target seeds and sign maps, selected before execution of the revised campaign. Both use the same 128-action ceiling including seven diagnostic actions.

| Policy | Development aligned /64 | Development actions total | Fresh aligned /64 | Fresh actions total |
|---|---:|---:|---:|---:|
| Greedy | 61 | 2510 | 60 | 2579 |
| Depth 2 | 61 | 2510 | 61 | 2585 |
| Depth 3 | 64 | 2527 | 64 | 2594 |

Failed cases are retained rather than silently corrected. Depth 3 is not a proof of universal reachability; prediction search consumes compute not captured by action counts, and the panel covers stationary orientation only, not thrust, braking or arrival. There is no claim of neural learning or cross-environment generality.

## Reproduce

From the repository root, Node 22:

```sh
node --test dedicated/test_signed_axis_lab.cjs
node dedicated/signed-axis-lab.cjs signed-axis-results.json
```

The output path must not exist. The JSON includes the complete case grid, aggregate counts, per-case CPU and terminal outcomes, and traces for failed diagnosis or orientation. CI retains the artifact for 14 days.

## Next

1. Establish a reliable full navigation baseline on separate development seeds, then freeze and evaluate on new targets.
2. Add observation uncertainty and a confidence/abstention policy, test repeated noisy measurements, then perturb gains or cross-axis couplings. Separate interface recovery from arrival and measure actual CPU tradeoffs.
3. Reuse model-based diagnostic sequence search in other embodied laboratories only after establishing compatible observables and dynamics.
