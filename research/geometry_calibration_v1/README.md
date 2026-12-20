# Geometry calibration v1 — fixed public controls

This is a portable catalogue and replay of **existing** Octonion Spaceflight experiments, not a new harder benchmark, a native neural-agent result, or a blind evaluation. The source checkpoint is `Troy-Osborne/Octonion_Spaceflight@16529d1390bd9e8b8e30ccf7e34baf16b2a7028a`. Source receipt blob hashes are recorded in `calibration_facts.pl`; the replay additionally pins the seven executable modules and four result files. No game code, server, or workflow is changed.

## What is preserved

| Control | Existing evidence | Interpretation |
|---|---|---|
| Masked table and sampled headings (8 modes) | 8 fitted identities, 4 associative tables, 4 associator counterexamples, 5 sparse zero-divisor witnesses | Absence of a bounded witness is not a proof of absence. Sampled span is not controllability. |
| Linear imitation vs oracle model vs coast | 20/24 teacher, 0/24 imitation, 0/24 coast; dev 11,23,41 / eval 101,103,107; 256 actions | Failure is a useful baseline; no native SNN trained. |
| Measured normalized actuator model | 20/24 both fitted and teacher; 211,223,227; 256 actions | A different public panel, not a matched comparison against the imitation panel. Calibration cost is reported separately. |
| Indirect split-quaternion course | 12/12 waypoint planner vs 3/12 previous teacher; 512 actions | A post-tuning public diagnostic panel, not a blind holdout. All measured headings had positive Q; negative-Q target displacement can be reached indirectly. |
| Signed-axis diagnosis, orientation plateau | 3944/3944 exact mapping recoveries; fresh orientation 60/64 greedy, 61/64 depth-2, 64/64 depth-3 | Known reset frame, exact observations and known turn model; orientation is not arrival. |
| Global polarity transfer | 192 specified matched cases (seeds 100–131 × 2 polarities × 3 policies) | Replay its separate campaign; no outcome invented here. |
| Atlas | E8 roots, cube, D4 roots, Hopf samples, associator curves, embedded torus | Geometry fixture checks, not six autonomous navigation benchmarks. |

`mode/4` records the ambient algebra and effective steering family independently. Euclidean-8 reuses octonion multiplication but uses plane steering; product data alone cannot distinguish the world labels. The matrix sample has rank 8 in 16 dimensions from the selected start. Signed-permuted coordinates are not a general basis change or secure blinding.

## Local reproducibility (Windows/Linux)

Use a trusted local checkout of the pinned public source (a later checkout with identical pinned blobs also works). The catalogue can be loaded anywhere. From this directory:

```text
swipl -q -s test_calibration.pl -g run_tests -t halt
node replay.cjs "C:\path\to\Octonion_Spaceflight" smoke smoke-new.json
node replay.cjs "C:\path\to\Octonion_Spaceflight" full full-new.json
```

Linux: replace the checkout argument with its local path. The replay validates source blob hashes, uses a fresh output path, caps worker heap at 256 MiB and wall time at 60/300 s, runs sequentially, and does not access the network. This is a heap cap, not an OS-level RAM limit or security sandbox; only run trusted source. Smoke checks octonion and split-quaternion, one evaluation seed per policy, one indirect route; full checks all eight, all original panels and the 12 indirect routes. Each group compares fixed historical outcomes, distances (tolerance 1e-8), steps, and calibration counts; failed matches fail the process and are recorded. The output includes observed summaries, split route actions, local CPU and elapsed time. It is not a complete interaction trace. Raw historical sources and original runners remain authoritative.

The public replay was run locally in Linux Node v24.24.0 using the pinned modules and receipts fetched from GitHub: smoke 7/7 groups, full 25/25 groups; `replay_summary.json` is the fresh full-run summary. No native SWI-Prolog execution, Windows test, browser, live server test or independent blind-agent experiment was performed in this replay.

For the older, separately scoped controls and full traces, use the pinned Octonion checkout root (fresh filenames):
```text
node --test dedicated/test_navigation_lab.cjs dedicated/test_transfer_lab.cjs dedicated/test_signed_axis_lab.cjs
node dedicated/transfer-lab.cjs transfer-new.json
node dedicated/signed-axis-lab.cjs signed-new.json
node game/test_geometry.cjs
node --test tools/test_geometry_lab.cjs tools/test_geometry_benchmark.cjs tools/test_geometry_discovery.cjs tools/test_split_pilot.cjs
node tools/geometry-discovery.cjs discovery-new.json
node tools/geometry-system-id.cjs octonion model-new.json native
node tools/geometry-benchmark.cjs octonion imitation-new.json native
node tools/split-pilot-benchmark.cjs split-new.json
```
These are references to the original executable benchmarks; the present local replay did not run the older signed-axis, polarity or atlas suites. Original docs: `docs/SIGNED_AXIS_DIAGNOSTICS.md`, `docs/STEERING_TRANSFER.md`, `docs/GEOMETRY_ATLAS.md`, `docs/GEOMETRY_DISCOVERY.md`, `docs/HYPERCOMPLEX_LAB.md`, `docs/SPLIT_QUATERNION_SHOWCASE.md`.

## Fact interface

```prolog
?- use_module(calibration_facts).
?- table_result(Mode, Products, Associativity, Identity, WitnessStatus, Rank).
?- episode(Panel, Mode, Arm, Seed, Success, outcome(Steps,Distance)).
?- zero_witness(Mode,A,B).
?- split_episode(Seed,TargetQ,Success,Distance,Steps,MinHeadingQ,OldSuccess,OldDistance).
```

`episode/6` includes every recorded final result from the 72 imitation-panel and 48 actuator-panel episodes. Split is a separate 12-pair relation. The facts are retrospective **evidence**, not an oracle for a blind contestant; release to authorized analysts only after scores are frozen, or intentionally label a prior-knowledge arm. PLUnit checks catalogue consistency, not correctness of simulator laws. These records support future alignment, typed anti-unification and relation induction without treating their derived hypotheses as observations. Do not combine differing panels as if matched. Do not interpret dimension (or an enumerative candidate count) as a difficulty lower bound.
