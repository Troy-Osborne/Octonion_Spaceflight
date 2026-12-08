# Update 11

Open Geometry atlas in orbital flight to explore six new forms; see [the Geometry Atlas guide](../docs/GEOMETRY_ATLAS.md).

# Update 10 — Fleet and local crew

See [Fleet and Crew](../docs/FLEET_CREW.md) for the current graphics, phone sensors and local hosting. Standalone PLAY.html contains the exact original six low-poly models; the hosted launcher supplies all three LODs. Older notes below are historical.

# Update 09A — Living Dimensions

See [Living Dimensions](../docs/LIVING_DIMENSIONS.md) for the restored immersive orbital renderer, new traffic, projections and controls. The previous guide below still applies.

# Update 08 game notes

See ../docs/OBSERVATORY.md and ../docs/CONTACT_CONTRACT.md for the new optional instruments and radar. Run RUN_TESTS.bat for gameplay and observatory checks. The following is the retained Update 06 gameplay guide.

# Octonion Spaceflight 06 — Ground to Orbit

A small, offline, character-first reimplementation. Start on foot on Aster, not in a flying ship. Open **PLAY.html**, or double-click **START_WINDOWS.bat**. No server, libraries or installation required for play. The entire game is bundled into PLAY.html; source files are provided separately. The previous fleet and multiplayer releases are independent builds, not overwritten.

## First expedition

1. Walk with W/A/S/D. Try the observatory's ramp/stairs: the elevation rises to 2 m. You cannot step directly onto the raised platform from its edge.
2. Walk left and slightly up to the parked VTOL courier. Press E near it or select Board. Use the Runway button before boarding if you want the conventional aircraft instead.
3. Inside the ship, walk right to the pilot seat and press E. Hold Q for about five seconds for vertical takeoff. For a runway craft, hold W along the runway; lift is enabled at 7 m/s. Orbit begins at altitude 32 m (a deliberately compressed simulation scale, not a real atmosphere).
4. Leave the pilot station. Walk to the scanner (upper right of the deck), press E. Select e3 + / ana. If you used the default VTOL launch with no lateral motion, the Ana relay is straight ahead. Click its image to log its eight native coordinates. Use Add to chart, Align or Autopilot. M opens the known chart; change vertical axis to e3 to see the hidden displacement. The map pauses the single-player simulation. Close it to resume. Autopilot closes the chart automatically.
5. Try the port or starboard window stations. The ship-local z/e2 axis is drawn vertically while the ordinary top-down view omits elevation. Optical rays are restricted to the local 3D subspace; contacts outside it cannot appear just because their projected screen positions coincide. Scanner presets change ray direction into hidden axes, and the offset slider changes the scan direction by up to ±60°.
6. To return, select Aster homeworld on the chart, engage autopilot, return to the pilot seat and choose Land at Aster once stopped nearby. The last descent is assisted. Walk to the airlock and press E to disembark.

## Controls

| Context | Controls |
|---|---|
| Walking | WASD, E interact/board/disembark |
| Surface pilot | W/S throttle, A/D turn, B brake, Q/Z climb/descend (VTOL); runway lift via forward speed and Z to descend |
| Orbital pilot | W/S speed, A/D yaw, Q/Z pitch, E/R turn towards/away from selectable hidden axis, B brake |
| Observation | Click native raycast contact; mouse wheel or +/- zoom; Ctrl +/- faster zoom; angle slider and direction menu at scanner |
| Global | M chart, Esc close chart/cancel guidance/leave instrument; click buttons to log, chart, align, navigate |

## Simplification and scope

Walking, surface flight, orbit and instruments share one state. There is one scene canvas with one contextual control area. Altitude and walking elevation are actual simulation values. The eight-coordinate vessel frame is a transported orthonormal basis; the old octonion algebra, projection and universe generators are retained as a separate tested core. This version uses plane rotations of that frame (not a full octonion rigid-body model). An 8D ray intersects idealized ambient hyperspheres around catalogue objects; rendering is deliberately schematic. Coordinate selection logs the object's native center rather than the apparent 2D screen location. The angle slider varies one plane at a time, not every possible direction simultaneously. Charted objects and logged coordinates remain for this session. Alignment holds position while turning, with simplified kinematic speed/braking; no realistic atmospheric aerodynamics, collision physics or obstacle avoidance. Surface buildings other than the stairs/raised platform are visual landmarks. No missile or weapon system. The crew deck is a small illustrative interior, not a mesh-derived walkable version of the Courtyard. No imported meshes, multiplayer, gamepad mapping, fleet jobs, harbour economy, or persistent save support in this branch yet. Those features remain in previous releases. Returning to the planet is assisted, not a continuous orbital descent. Do not confuse the test scale with real-world flight.

## Tests and source

Run RUN_TESTS.bat (requires Node.js), or `node test.cjs`. 45/45 checks passed on Node 22: 27 legacy and 18 new core tests. The Chromium smoke test also passed for the full ground → orbit → scanner → chart → autopilot loop, using HTML set_content. `test_browser.py` requires Python Playwright and Chromium; change executable_path for your platform. The direct Windows/file launch and low-end performance are unverified. No external resources required by PLAY.html.

- shell.html: layout and styles
- flight-core.js: original mathematical functions and seeded catalogue
- core.js: new simulation and ray queries
- ui.js: canvas scenes and controls
- bundle.py: regenerate standalone PLAY.html
- test.cjs / test_browser.py: reproducible tests
- TEST_RESULTS.txt: measured results

## Next development

1. Refine taxi, flight, landing, braking and transitions before adding combat.
2. Define general observation equipment as a pose, aperture, ray policy and output; add full frame presets.
3. Connect crew movement and instruments to the existing authoritative local/host model; make each screen player-owned. Preserve real controls and fixed-step simulation.
4. Stream the original mesh fleet where useful, and derive interiors from assembly graphs. Keep surface and interior layouts lightweight.
5. Introduce native-coordinate interactions and collision only after manoeuvrability is dependable. No missiles yet.
