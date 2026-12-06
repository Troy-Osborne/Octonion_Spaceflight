# Octonion Spaceflight — The Sevenfold Expanse

A dependency-free browser expedition through an eight-coordinate universe. Download the repository ZIP, extract it, and double-click **index.html**. No installation or internet connection is required.

## First flight
- Click **Self-test** (expected 15/15).
- Select Silk Cathedral, then Visit / reset motion and Show: selected site.
- Rotate the lens, change projection, zoom, or enable Auto tour (destination jumps every 13 seconds).
- Choose Low detail on older PCs.

## Controls
W/S accelerate/decelerate, B brakes. I/K pitch, J/L yaw, U/O roll in quaternion 3D flight. In 8D navigation use A/D, Q/E, Z/C, R/F, G/H, Y/T, V/N for the seven imaginary units. Arrow keys orbit the camera; Space pauses. Choose any of 28 SO(8) planes or a unit-octonion right-multiplication lens.

## Atlas
3,410 samples and 41 curves: Silk Cathedral (2D corrugated toroidal sheet), Aurora Nursery (3D Gaussian cloud), Fourfold Choir (T4), Pentachoral Bloom (S5), Hexahedral Sanctuary (S6), Sevenfold Crown (S7), and Fano Rosettes (decorative 1D curves).

## Mathematical scope
3D attitude uses quaternion exponential updates; independent 8D position is additive and heading updates are ordered octonion right multiplications. The lens composes linear orthogonal maps, not regrouped octonion products. Five views: orthogonal, hidden-axis perspective, local hyperslab, quaternionic Hopf S7→S4 followed by a 3-coordinate projection, and stereographic S7→R7→R3. Nonlinear views discard radius and clip near singularities; the linear heading visibility is not a nonlinear Jacobian. Forecast holds controls and current lens fixed for 1.5 seconds; trails retain native coordinates. Projections are lossy and are not collision maps.

## Verification and scope
15/15 browser-core checks passed; Chromium smoke test passed for both modes, controls and projection switching with no JavaScript errors. The test environment blocked file URLs so the HTML was loaded directly with set_content. Windows and low-end performance are not verified. This is a portable browser alternative to the original Python/VPython prototype, not a full integration with it. Ship is a simple wireframe with kinematic motion; no collision, crew, recipe editing, damage or tech tree yet.

Future work: preserve the Prolog recipe/appearance distinction and connect the original simulation through a documented contract; add richer geometry and station-specific projection instruments.
