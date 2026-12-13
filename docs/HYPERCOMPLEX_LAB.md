# Hypercomplex Space Laboratory v1
This is a separate private simulation in the browser or a headless process. It is not a live alternate multiplayer world or a replacement for the existing 8D flight physics. The existing dedicated ship, invitations, survey archive, Nginx configuration and Windows launcher remain untouched. The new standalone page can also be opened directly from game/hypercomplex-lab.html in a checkout. The dedicated server serves /geometry-lab and the two explicit JavaScript assets, with no remote simulation or external controller endpoint.
## Geometry registry
| ID | Real dimension | Dynamics and phenomena |
|---|---:|---|
| quaternion | 4 | Hamilton product, unit right rotations, product orbits |
| octonion | 8 | Cayley–Dickson product, unit right rotations, nonassociative product orbits |
| sedenion | 16 | Cayley–Dickson product, normalized steering, near-zero-divisor product clouds |
| cd-32 | 32 | further Cayley–Dickson doubling, embedded 16D zero-divisor pairs |
| split-quaternion | 4 | quadratic form (+,+,-,-), circular and hyperbolic generators, null-cone ribbons |
| matrix-quaternion | 16 | row-major 2x2 quaternion matrices, normalized right product, Hermitian projector curves |
| clifford-3 | 8 | Cl(3,0) bitmask basis, geometric product, rotations/boosts with normalized heading |
| euclidean-8 | 8 | coordinate-plane steering control; octonion product shapes reused |
All navigation uses Euclidean coefficient distance, unit coefficient heading, and a fixed 0.2 simulation-second action interval, so controller performance is comparable under a declared operational task. Algebra-native steering multiplies the heading on the right by a generator factor; split/Clifford positive-square generators use cosh/sinh, others use cos/sin. Heading normalization deliberately prevents divergent speeds. This is **not** geodesic motion in an indefinite metric, nor a claim that sedenion/matrix products preserve norms. Native steering can restrict reachability, particularly the positive split cone. Coordinate-plane steering is a control condition. Sedenions have zero divisors: (e3+e10)(e6-e15)=0 with this convention. Matrix projector curves use P=uu*, P²=P. Shapes are finite procedural samples, not exact fractal boundary reconstructions. A cell has one deterministic recipe; only the current cell and 2n face neighbors are held (max 65). Local geometry is regenerated on reentry; no persistent or infinite world database. Finite per-episode steps cap exploration; the grid extends beyond the immediate neighborhood.
## Interoperability
1. JS: require('./game/hypercomplex.js'), create({geometry:'sedenion',seed:42,limit:512,steering:'native',task:'navigate'}), describe(), observe(), step(action), world(). Browser global Hypercomplex exports the same API. Math helpers multiply(id,a,b), turn, shape and cellRecipe are separate.
2. JSONL: node tools/geometry-lab.cjs, one UTF-8 JSON object per line. Send {"op":"describe"} for dimension, ordered actions, generator vectors, coordinate order and dt. Then {"op":"reset","configuration":{"geometry":"sedenion","seed":42,"limit":512}}, {"op":"step","action":"turn-15+"}, {"op":"world"} or {"op":"observe"}. No arbitrary code, network listener or credentials. Max 8192 requests and 4096 actions per episode; reset starts a fresh episode. All errors are explicit. World recipes are returned only on request.
3. Python: from tools/geometry_client.py import GeometryClient and run_episode (add tools to Python path). With GeometryClient(root=...) as client, reset and step by action string or manifest index. run_episode accepts a policy(inputs,observation,actions) callback. It supplies 2n+5 features: heading, normalized target delta, clipped distance/8, speed/3, heading alignment, clipped range-to-goal and brake margin. Bind networks to geometry and action manifest, or use explicitly padded tensors and masks for multi-geometry training. Missing coordinates must not be silently interpreted as observed zeros.
4. SWI-Prolog: from repo root swipl -q -s tools/geometry_prolog.pl -g geometry_demo -t halt. A local subprocess example, not a public Prolog execution endpoint.
5. Browser: choose mode/seed/steering/task, inspect three selected axes and hidden-coordinate fade/slice, step or run selected action, export episode JSON. Trace includes configuration and actions with resulting observations.
Observation schema octo.geometry.observation/1: geometry, seed, steering, task, step, position, heading, target, delta (all n real coefficients), distance, speed, heading_alignment, quadratic (mode's heading form), done, success. Reward on step: distance decrease minus .002*speed and +5 on entering goal. Success within .18 coordinate units at speed <=.2. Navigate stops on success/limit; explore ignores goal completion and stops at limit. World task is independent of existing multiplayer.
## Baselines and evidence
Run node tools/geometry-benchmark.cjs sedenion sedenion-native.json native (new output file), and repeat with plane and other modes. Fixed dev seeds 11,23,41; eval 101,103,107; 256 actions; teacher uses analytic action previews, learned baseline is a per-mode multiclass linear ANN fitted by imitation on development trajectories, neutral coasts. All evaluation policies frozen. Public seeds are not blind. Compare success, terminal distance, steps and reward, including failures. Geometry-specific targets are generated from the same seed but differ in dimensionality; these are matched protocol comparisons, not identical reachable tasks or proof of general intelligence. Native RF/SNN/NSR integration can use the policy callback or a JSONL bridge, and must report actual training and calibration separately.
## Tests
From repo root:
```sh
node --test tools/test_geometry_lab.cjs tools/test_geometry_benchmark.cjs
python3 -m unittest discover -s tools -p test_geometry_client.py
```
Run these on a trusted checkout with Node 18+ and Python 3.10+. For low-end PCs use the low point count, no rendering on worker runs. No measured VPS resource benchmark yet. A real release should verify browser and dedicated HTTP paths, run existing dedicated tests with SWI-Prolog, and regenerate the installer manifest if shipping a Windows installer.
Math references: Oregon State, Geometry of the Octonions, Sedenions (https://sites.science.oregonstate.edu/coursewikis/GO/book/go/sedenions.html); recursive Cayley–Dickson convention matches existing flight-core.js. No external library code copied.

### Initial executed reference check
A single fixed evaluation seed (101), 256 actions, reference policy only, run in a JavaScript isolate (not Node CI). Native vs plane terminal distances, including failures:

| Mode | Native distance | Native success | Plane distance | Plane success |
|---|---:|---|---:|---|
| quaternion | 0.156 | true | 0.168 | true |
| octonion | 0.168 | true | 0.176 | true |
| sedenion | 0.174 | true | 0.154 | true |
| cd-32 | 0.179 | true | 0.518 | false |
| clifford-3 | 2.150 | false | 0.176 | true |
| split-quaternion | 5.000 | false | 0.168 | true |
| matrix-quaternion | 0.179 | true | 0.144 | true |
| euclidean-8 | 0.176 | true | 0.176 | true |
This is a diagnostic for a specific policy, not evidence that a geometry is impossible to navigate. The full learned-policy suite should be run separately.

### Full fixed-panel initial comparison
[Machine-readable baseline summary](hypercomplex_baseline_v1.json). Actual JS execution of the teacher, trained linear imitation ANN and neutral policies on the full three-seed evaluation panel (not Node CI or a native spiking organism).

| Mode | Reference success /3 | Learned success /3 | Learned mean terminal distance |
|---|---:|---:|---:|
| quaternion | 3 | 0 | 39.428 |
| octonion | 3 | 0 | 10.120 |
| sedenion | 3 | 0 | 5.029 |
| cd-32 | 2 | 0 | 5.000 |
| clifford-3 | 1 | 0 | 31.184 |
| split-quaternion | 2 | 0 | 9.778 |
| matrix-quaternion | 3 | 0 | 6.579 |
| euclidean-8 | 3 | 0 | 5.000 |
Do not generalize from this small public panel. Full development/evaluation traces can be generated locally by the benchmark.

## Geometry acquisition extension
See [Geometry discovery and measured piloting](GEOMETRY_DISCOVERY.md) for masked-basis probes, fitted multiplication tensors, sampled basis induction, cancellation witnesses and the measured actuator-model pilot. This is a separate experimental layer; v1 results above remain intact.
