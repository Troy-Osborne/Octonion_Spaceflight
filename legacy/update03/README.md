# Update 03 — The Dimensional Bridge

Open index.html or START_WINDOWS.bat. Start in the ordinary 3D neighbourhood of Aster Harbour in 8D navigation mode. Aster Anchorage is within docking range and initially selected. Click Dock, then Gossip four times to discover Vesper Gate. Undock; select Cinder Salvage and Fly to, stop within 0.75 native units and dock. Salvage yields scrap and costs 3 hull points. Aster trades scrap for 15 credits and repairs for 10. Lantern Cantina recruits a crew member for 25. Crew and economy are session-only counters.

Click any visible site marker or rendered sample in the main display or mirrors to inspect its native eight coordinates. Align forward rotates gradually; Fly to uses autopilot. Marker hits take priority over sample hits. B brakes, Escape cancels guidance. Use harbour selector when markers overlap.

The mirrors show L0 against a selected hidden L3–L7 axis in the current orthogonal lens frame. Keys 7/8 and 9/0 turn by signed 0.35-radian increments in the corresponding plane, captured when pressed. The heading turns gradually. These remain linear projections even when the main view uses a nonlinear map. 1 selects standard lens; 2 selects ana–kata spectrum (L3 within ±4, remaining hidden norm ≤2.5, blue negative and amber positive samples; wire geometry retains normal colours). Existing modifier presets and star chart remain available.

The shaded hull mesh and integrity schematic are preliminary; only salvage abrasion changes hull integrity. The previous separate 3D mode remains; mirrors and harbour refer to the navigator's 8D origin. Align/Fly switches to navigation. Docking locks motion. No collision physics, persistent economy, autonomous crew or multiplayer yet.

27/27 core checks passed in Node; Chromium UI smoke and harbour round-trip checks passed with no page errors (mirror targeting, alignment, autopilot, salvage, repair, trade, recruitment, gossip, hotbar, chart). Direct file URLs blocked by test environment; set_content used instead. Windows and low-spec performance remain unverified.

---

# Update 02 — Navigation Console

Press **M** or **Star chart** to pause. Select any two visible axes and adjust six hidden-coordinate sliders (all eight also accept numeric entries). Click an arbitrary coordinate or choose a known destination and Set exact site coordinates. Engage autopilot resumes play in 8D navigation, aligns, accelerates, brakes and stops at the target. Escape, manual flight input or Brake cancels guidance. Close restores the previous pause state. The old Visit / Auto tour remain teleporting sightseeing aids.

Save current active-mode orientation or the fixed 8D heading towards the plotted target with a digit plus Ctrl/Shift/Alt. Recall smoothly turns the ship; it does not initiate destination travel. It may switch to the preset's saved control mode; a mode switch stops movement. Local storage is best-effort, session-only when unavailable. Shift+digit recommended because browsers reserve some other chords. The full SO(8) lens frame is not yet bookmarked.

**Verification:** 22/22 core checks and Chromium set_content smoke checks (map, axes, sliders, known location, preset recall, arrival, cancel and pause restore) passed. File URL navigation blocked in test environment; Windows launch and persistent storage across launches remain unverified. Guidance is kinematic with no collision avoidance. See [ROADMAP.md](ROADMAP.md) for the next ten updates.

---

# Octonion Spaceflight — The Sevenfold Expanse

A dependency-free browser expedition through an eight-coordinate universe. Download the repository ZIP, extract it, and double-click **index.html**. No installation or internet connection is required.

## First flight
- Click **Self-test** (expected 27/27).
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
