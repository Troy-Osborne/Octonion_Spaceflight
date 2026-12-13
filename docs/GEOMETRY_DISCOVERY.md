# Geometry discovery and measured piloting — experimental v1

Companion to [Hypercomplex Worlds PR #4](https://github.com/Troy-Osborne/Octonion_Spaceflight/pull/4). This branch is stacked on its reviewed candidate, not merged into main. No new public server endpoint, no changes to the live multiplayer ship.

## What an external organism can do

The geometry instrument is independent of a flight episode. Select a mode, seed, probe budget, steering and whether to hide the canonical signed basis. In blind mode the instrument permutes axes and their signs deterministically and omits the geometry label from responses. The dimension and actuator vocabulary remain visible. The harness/operator knows the answer; a policy given only the instrument interface need not. This is a masked-basis experiment, not a cryptographically blind benchmark: seed and implementation knowledge may disclose the transform, and a client choosing the geometry knows its identity.

- Measure products of arbitrary bounded real coordinate vectors; learn the complete bilinear multiplication tensor using n² basis products.
- Derive an identity candidate, test associativity on the fitted finite basis and search for nonzero pairs with zero product. A finite counterexample is meaningful; failing a bounded sparse search does not prove no zero divisors exist.
- Induce an orthogonal basis of sampled heading span through incremental Gram–Schmidt. This measures the span of reachable samples from a declared starting vector, not full nonlinear controllability, and can be less than n.
- Measure the normalized effect of each steering actuator, reconstruct its linear map up to a scalar using normalized basis and pair observations, and freeze that learned model before using a symbolic planner. This is a measured linear neural-layer model plus explicit action selection, not end-to-end ANN, SNN or native resonant firing training.

The Euclidean control mode deliberately shares octonion algebra for procedural generation; product measurements cannot distinguish those two mode labels. Their actuator dynamics can differ. Do not teach an organism to classify identical algebraic observations as different algebras.

## Run locally (Node 18+)

```sh
node --test tools/test_geometry_discovery.cjs
node tools/geometry-discovery.cjs discovery-evidence.json
node tools/geometry-system-id.cjs sedenion sedenion-model.json native
```

Use fresh output filenames. The discovery command stores the measured tensor, finite witnesses and span evidence; the piloting command stores the fitted actuator layers and full trajectories from public evaluation seeds 211,223,227. Calibration uses basis probes, not evaluation trajectories. The planner intentionally has the same action-selection rule as the analytic reference, changing only its transition predictions.

## Python / JSONL / Prolog interfaces

Existing tools/geometry-lab.cjs keeps a flight episode and a measurement instrument separately. JSONL operations:
- {"op":"probe_reset","configuration":{"geometry":"sedenion","seed":42,"budget":2048,"blind":true}}
- {"op":"probe_describe"}
- {"op":"probe_product","a":[...],"b":[...]}
- {"op":"probe_turn","heading":[...],"action":"turn-1+"}

A measurement has schema octo.geometry.measurement/1, result vector, remaining instrument budget. Inputs must have the manifest dimension, finite coefficients with magnitude <=16; headings must be unit vectors. Each product or turn costs one probe. Session-wide request cap is 8192 including resets and observations; the independent instrument cap is at most 8192. No remote listener, generated code execution or real-world actions. Keep worker jobs on reviewed checkouts and enforce external process budgets.

Python tools/geometry_client.py now supports probe_reset, probe_product, probe_turn and probe_describe. For example from root:

```python
import sys
sys.path.insert(0, "tools")
from geometry_client import GeometryClient

with GeometryClient() as c:
    d = c.probe_reset("sedenion", budget=1024, blind=True)
    n = d["dimension"]
    e = [[int(i == j) for j in range(n)] for i in range(n)]
    table = [[c.probe_product(a, b)["result"] for b in e] for a in e]
```

SWI-Prolog example: swipl -q -s tools/geometry_discovery_prolog.pl -g discovery_demo -t halt. The existing direct JS module exports instrument, learnTable, product, analyzeTable, discoverSpan, characterize. The measured actuator policy can be replaced by an NSR organism, a spike decoder, or a recurrent controller; no native NSR network is trained in this PR.

## Actual preliminary execution

The checked-in [calibrated-controller results](geometry_discovery_v1_results.json) and [table-discovery results](geometry_table_results.json) were obtained by executing the JavaScript modules in an isolated JS runtime, not Node CI. All 24 learned-model trajectories matched the reference outcomes; both succeeded 20/24 on the new three-seed panel. The split-quaternion pilot failed all three; quaternion matrices failed one. These results concern a particular planner, start state, target distribution and finite step budget, not universal reachability.

The learned product tables yielded nonassociativity witnesses for octonion/sedenion/32D (also the Euclidean control's reused octonion product). Sparse zero-divisor witnesses were found for sedenions, 32D Cayley–Dickson, Clifford, split quaternions and quaternion matrices. Quaternion and octonion searches returned no witness. The sampled heading span reached dimension 16 for sedenions and 32 for the larger Cayley–Dickson mode; the masked matrix experiment had rank 8 from its chosen initial basis vector. The latter can reflect the chosen initial matrix's rank, not the dimension of the ambient algebra.

Six new regression test bodies executed in an isolated JS runtime. Node, Python, SWI, browser and VPS runtime checks still need verification. No deployment performed.
