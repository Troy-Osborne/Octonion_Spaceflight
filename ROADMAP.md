# The Living Dimensions — development programme (Update 09)

Status: plan only. Update 08 is the current playable baseline. Do not replace the character-first game with another disconnected prototype.

## North star

Make ordinary 3D piloting inside an n-dimensional universe the central experience. Restore the immersive rendering and native-coordinate 2D–7D phenomena of the early versions; retain the planetary start, stations, windows, independent digital observatory, radar, launcher and controller support. Use the earlier fleet meshes and crew architecture as reintegration sources.

## Mathematical contract

- World position and velocity are in R^n. A ship-local 3D frame B is an n-by-3 orthonormal matrix (B^T B = I); local quaternion attitude Q maps a local point x to p + B Q(x). Keep a complete orthogonal reference frame for dimensional rotations. Local attitude, physical dimensional orientation and observer frame are separate. Projection is not physics.
- Preserve Euclidean distances under rigid frame transformations. Ordinary rotations can be noncommutative; octonionic multiplication is specifically non-associative. Compare grouped products, not merely reversed turn order. Use the project's Cayley–Dickson convention and test the associator.
- Distinguish arbitrary Euclidean R^n (including 18D) from quaternionic H (4 coordinates), octonionic O (8) and sedenionic S (16). Sedenion multiplication is not generally norm-preserving and admits zero divisors. Keep physical frame rotations orthogonal even in experimental algebraic environments.
- Every structure records intrinsic and ambient dimensionality. Preserve source coordinates through rendering, detection, shared contact marking and navigation.

## Milestones

| Stage | Scope | Acceptance |
|---|---|---|
| 09A Reunify | Restore immersive orbital renderer and original geometry; retain Update 08 walking, controls, instruments and launcher | Fly from Aster into a populated scene without using only the map |
| 09B Frame architecture | Local quaternion, physical nD frame, velocity and independent observation | Orthonormality and distance invariants; understandable manoeuvring |
| 09C Living geometry | Native-coordinate particles, membranes, knots, hyperspheres, tori, hypercube ruins, fractal reefs and dimensional wakes | Several distinct phenomena visible during flight; rotate to reveal hidden structure |
| 09D Traffic | Import fleet, autonomous freighters, patrol craft, shuttles, salvage and research vessels | Station traffic continues without player input; warnings precede enforcement |
| 09E Regions | Deterministic sparse procedural world, bounded streaming, persistent deltas | Seeded revisits reproduce geometry; modifications persist |
| 09F Composites | Typed connection ports, nested assemblies, validation and reversible rewrites | Player and generated components share one recipe format; reject invalid edits without damage |
| 09G Algebraic exploration | Comparable Euclidean and octonionic laboratories, associator puzzles, quaternionic subalgebras, G2 experiments | Demonstrate non-associative grouping with verified examples |
| 09H Cooperation | Perpendicular guidance, relative velocity, controlled docking, cargo, rescue and tractor interactions | Two vessels carry out a noncombat operation |
| 09I Multiplayer | Local independent characters/controllers and dedicated host with shared authoritative world | Independent instruments and shared radar across real clients |
| 09J Experimental dimensions | Arbitrary finite-dimensional frames and optional sedenion laboratories | Experimental operators do not destabilise normal flight |

## Design constraints

- Keep the default controls simple; optional tools can expose hidden axes, projection modes, ana/kata depth, Hopf, stereographic and slice views.
- Use the same validated component graph for ships, stations, factories and player-built modules. Separate functional complexity, structural complexity and visual detail; stable IDs and seeded appearance; typed resource, structural and docking ports; collision and connectivity checks; nested composites expose interfaces rather than their internals.
- Procedural population should include trade, salvage, traffic rules, conversations, rumours and jobs. Later use an optional SWI-Prolog reasoning service for generation/validation from declarative facts; keep authoritative runtime state outside Prolog.
- Compatibility renderer first; adaptive LOD, bounded particle budgets, sparse indexing and deterministic seeds. Initial targets (not benchmarks): low 1,000 visible samples / 6 nearby ships; balanced 5,000 / 12; high 20,000 / 30. Test on low-spec Windows before claiming performance.
- No weapons until manoeuvring and native-coordinate contact mechanics are dependable. No public network hosting until security and authority are verified.

## Release gates

Retain the existing 82 regression checks. Add frame/geometry invariants, projection clipping, native-distance contacts, procedural reproducibility, traffic cycles, assembly rollback, low-spec performance measurements, and multiplayer authority tests as stages land. Each stage ships a runnable standalone, source, documentation, test recipes, results and limitations. Update 09 is not implemented by this sync.
