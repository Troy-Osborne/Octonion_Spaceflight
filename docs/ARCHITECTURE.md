# Update 10 architecture extension

The main-screen simulation remains the sole authority in this local co-op prototype. `crew.cjs` validates pose snapshots and instrument queries using the existing contact registry; `game/fleet-scene.js` maps imported mesh geometry into the current 8D projection without changing physical state. The local server provides exact archived assets, standalone embeds low detail. [Contract and limitations](FLEET_CREW.md).

# Update 08 extension

`observatory.js` contains the pure instrument geometry, radar merge and tangent preview; `observatory-ui.js` owns per-pane settings, rendering and local UI. `ui.js` integrates the optional console with the existing contact log and guidance. See [CONTACT_CONTRACT.md](CONTACT_CONTRACT.md) for the proposed network authority boundary, and [OBSERVATORY.md](OBSERVATORY.md) for semantics. Existing core flight state remains the only source of vessel pose. The launcher is still local-first.

# Architecture / decision record

## Update 07 choices

1. Preserve the tested Update 06 simulation in `game/core.js` and mathematical catalogue in `game/flight-core.js`; modify only UI input and rendering/audio preferences. Preserve a bundled `game/PLAY.html` fallback.
2. Use a dependency-free Node HTTP host for the launcher and separate optional phone service. Existing Node tests and earlier crew prototype make this a minimal dependency. No npm packages, no external asset/CDN.
3. Normalize keyboard, gamepad and remote phone inputs before fixed-step simulation. `input.js` implements preference validation, axis thresholds, mappings, set merging and edge detection. The game bundle includes an identical copy at `game/input.js`; edit the root file then copy it before bundling. The simulation continues to accept its legacy digital actions; no analogue physics yet.
4. Keep video/audio preferences local to browser origin. No system-wide settings edits. Fixed simulation step stays 1/60 s. Low reduces ordinary redraw rate and raycast size; balanced uses original 112×70 raycast; high uses 160×100 with a slower optical redraw cadence. These are simple quality budgets, not measured FPS promises. Audio is only optional short Web Audio UI feedback.
5. Stage local updates and catalogue mod manifests without executing them. Do not automatically apply updates, load scripts, or mutate the installed build.
6. Disable multiplayer functionality in launcher until merged with a properly authorized shared state model. The Update 05 crew prototype and Update 04 detailed fleet remain separate preserved releases.

## Data flow

```
keyboard / mouse ──────> contextual UI + held keys
browser gamepad ───────> mapping + deadzone ───┐
phone touch -> LAN host -> assigned snapshot ─┤
                                               v
                                  merge / edge actions
                                               |
                                  existing game.step()
                                               |
                          surface / deck / orbit / optics
```

Launcher owns settings and controller registration, not game state. Host owns ephemeral controller sessions, not flight physics. Game owns player/ship state for single player. This boundary allows moving state ownership to a dedicated authoritative game host later.

## File map

- `launcher.html` main menu, preferences, device diagnostics, phone registration, content checker UI.
- `host.cjs` loopback server, separate controller listener, staging checks and manifest catalogues.
- `phone.html` responsive touch controller, pairing, held snapshots.
- `input.js` common adapter, no I/O except optional browser preference storage.
- `game/` prior game core, math, UI, bundle, original manual and regression tests.
- `test.cjs` pure input + real HTTP host tests.
- `test_browser.py` UI integration harness.
- `stage_manifest.cjs` optional local release manifest generator.

## Next updates (proposed)

- 08: input action vocabulary, analogue input and per-context mapping, controller-only UI navigation, device calibration, pause/resume policies and reproducible save/load. Test real controllers and phones on Windows.
- 09: refine planet taxi/landing/orbit and periscope/scanner orientation presets. Preserve simple context-sensitive HUD.
- 10: connect detailed fleet meshes and original station graphs behind a resource budget. Separate local vessel frames, projection and native collisions.
- 11: re-integrate multiple local characters and per-player views; assign several controllers independently, including phones. Test disconnect/rejoin and contention.
- 12: authoritative multiplayer host/join, LAN authentication, explicit authority checks and reconnect. Keep phone listener separate. Do not offer internet hosting until security review.
- Later: configurable mod API, persistent universe, alliances, jobs, docking, construction and additional tools. Combat remains deferred until maneuverability and native-coordinate interaction are robust.
