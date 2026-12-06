# Update 02 — Navigation Console

Press **M** or **Star chart** to pause. Select any two visible axes and adjust six hidden-coordinate sliders (all eight also accept numeric entries). Click an arbitrary coordinate or choose a known destination and Set exact site coordinates. Engage autopilot resumes play in 8D navigation, aligns, accelerates, brakes and stops at the target. Escape, manual flight input or Brake cancels guidance. Close restores the previous pause state. The old Visit / Auto tour remain teleporting sightseeing aids.

Save current active-mode orientation or the fixed 8D heading towards the plotted target with a digit plus Ctrl/Shift/Alt. Recall smoothly turns the ship; it does not initiate destination travel. It may switch to the preset's saved control mode; a mode switch stops movement. Local storage is best-effort, session-only when unavailable. Shift+digit recommended because browsers reserve some other chords. The full SO(8) lens frame is not yet bookmarked.

**Verification:** 22/22 core checks and Chromium set_content smoke checks (map, axes, sliders, known location, preset recall, arrival, cancel and pause restore) passed. File URL navigation blocked in test environment; Windows launch and persistent storage across launches remain unverified. Guidance is kinematic with no collision avoidance. See [ROADMAP.md](ROADMAP.md) for the next ten updates.

---

# Octonion Spaceflight — The Sevenfold Expanse

A dependency-free browser expedition through an eight-coordinate universe. Download the repository ZIP, extract it, and double-click **index.html**. No installation or internet connection is required.

## First flight
- Click **Self-test** (expected 22/22).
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
