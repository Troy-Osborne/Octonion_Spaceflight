# Update 11 — Geometry of the Impossible

The six wonders are built in native R8 coordinates and located near Aster. No new packages or dependencies are required. This is mathematical exploration, not a claim about real astrophysical structures.

## First expedition

1. Open START_WINDOWS.bat or game/PLAY.html, walk to the VTOL courier, board, use the pilot seat, and hold Q until orbit.
2. Under Dimensional flight, expand **Geometry atlas · six new wonders**. Select a phenomenon and click **Study shape**. The laboratory is a separate model viewer, not a teleport or a second flight simulation. Manual flight input is suppressed during study; existing momentum and guidance continue. Brake before studying if you want to stay put.
3. Choose a plane, change the rotation angle, or toggle Auto rotate. Toggle Slice and vary its thickness. A slab selects displayed sample vertices; it does not compute exact polytope cross-sections. Lines are drawn only between retained samples. Check Full detail to draw all E8 edges in the lab. Uncheck it for fewer edges.
4. Try Octonion right multiplication: the selector now chooses an imaginary basis unit. This rotates the complete frame via right multiplication by cos(theta)+e_j sin(theta). The composition of resulting linear maps remains associative; the octonion product itself need not be.
5. Close the lab, mark coordinates, then use the normal radar Align or Autopilot buttons. Add to chart makes the location known permanently for this session. Focus geometry displays only the selected new wonder (legacy geometry, ships and background remain); All geometry restores the six, Hide new forms removes only their geometry. Contact beacons remain visible. The phone sensor consoles can also mark these native-coordinate beacons.
6. In the Associator Rift, use the comparison slider to inspect (ab)c and a(bc) with the same a,b,c. Pink and cyan points and a dashed line indicate the two results; native separation is independent of projection. Some phases agree, others differ. Clipped points can disappear in slice mode.

## Exact geometry and approximations

| Name | Construction |
|---|---|
| Crystal of 240 | The E8 root polytope. 112 vectors with two ±1 entries, plus 128 half-integer vectors with an even number of minus signs. Squared norm 2. Nearest-neighbour squared distance 2 gives 6,720 edges, degree 56. |
| Eightfold Labyrinth | All sign vectors in R8; squared-distance-4 adjacency gives 256 vertices and 1,024 edges. |
| 24-Cell Observatory | D4 roots, padded to R8, rotated isometrically and scaled; 24 vertices, 96 edges. The finite graph is the 1-skeleton of a 4D polytope. |
| Hopf Choir | Nine sampled quaternionic S3 fibres of S7→S4, three great circles per fibre, produced by (aq,bq) for unit quaternion q. The full fibre is not rendered; this is a 27-curve sample. |
| Associator Rift | Seven pairs of closed parameter curves of unit octonion products with distinct parenthesisations. Their ambient coordinates differ even at the same parameter value. |
| Impossible Loom | A two-parameter embedded torus in the Clifford T4, with angles u,v,u+v,2u−v and equal radius 1/2. 28 sampled parameter lines. |

The objects are rotated by deterministic orthogonal plane rotations before translation into the world. Their contact beacons are tiny idealized spheres, not exact geometry collision volumes. Rendering detail does not modify native geometry or radar targets. The base simulation is still eight-dimensional; no sedenionic mechanics are introduced here.

## Resource budget

The world uses at most 180/500/1,800 edges per polytope for low/balanced/high settings, and fewer curve samples on low. The laboratory shows up to 2,400 edges (normal) or 8,000 (full detail); the latter is enough for every E8 edge. Geometry is generated once, world vertices cached, and the laboratory redraws on demand or about 11 times per second during automatic rotation. In the laboratory, the normal game canvas is not redrawn, but the game continues stepping. No low-end performance guarantee is made. Existing fleet, local launcher, crew phone service and observatory are preserved.

## Development tests

`node game/test_geometry.cjs` verifies graph sizes, degree and edge lengths, unit-octonion products, Hopf invariance, torus radius, isometric embedding, bounded detail, contact marking and hidden-frame projection. `python game/test_geometry_browser.py` runs the complete standalone browser route to orbit, all six lab models, view modes, radar, atlas and autopilot initiation. Requires Python Playwright and Chromium for the optional browser test. The test loads the HTML directly. Windows, real LAN phones and graphics hardware are not retested in this update.
