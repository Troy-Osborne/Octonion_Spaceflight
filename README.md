# Update 13.1 — Scenic expedition

Dedicated browser passengers can join a live voyage using **Copy scenic link**, enjoy independent camera directions and dimensional lenses, save PNG views, or switch to crew controls. The pilot can launch a three-stop cruise through Aster Anchorage and two nearby generated havens. The authoritative host includes the Aster regional landscape. See [scenic voyage and existing VPS upgrade](dedicated/README.md). No public server has been deployed by this repository change.

# Update 13 — Aster Horizons (0.13.0)

Explore a deterministic 192 × 144 local surface region with wetlands, causeways, settlements, a drivable rover and five linked airfields. The original Aster outpost and story route remain. Fly manually, guide to an airport approach beacon, land and walk at another settlement. Three modular orbital ring assemblies enrich the native 8D landscape. Select a terrain preset in the game or use the optional SWI-Prolog recipe planner and import its JSON output.

[Regional player and developer guide](docs/ASTER_HORIZONS.md) · [Project completion contract](docs/COMPLETION.md).

The expanded region is available in solo and local shared-screen mode. The dedicated internet expedition retains its previous gameplay and persistent survey archive; regional server authority and full world saves remain planned. Core tests were executed in a JavaScript isolate; physical hardware, browser performance, Windows installation and SWI-Prolog execution were not verified for this milestone.

# Update 12 — The Two Paths (0.12.0)

Optional, character-first narrative adventure in the solo game. Meet Tavi on Aster, investigate the hidden Ana relay, study the Associator Rift and return to the Anchorage. Choices affect journal facts and subsequent conversations. Guided flight is available for unlocked story destinations; fast travel is restricted to previously visited destinations, in orbit and at rest. Collapse the story panel to play freely. Journal export/import and explicit restart are included. Dedicated multiplayer keeps its existing procedural SWI-Prolog expedition and is not affected by local story progress.

[Story guide and rule architecture](docs/STORY.md) · [Windows installation and rollback](docs/INSTALLATION.md).

# Shared expedition upgrade

Walk with friends on the ship or ashore, approach a friendly haven, tilt the flight frame across hidden dimensions and render an orbital fly-by as a WebM. The dedicated server runs SWI-Prolog to generate destinations and revise predictions as crews survey them. [First voyage, cinema and VPS upgrade](dedicated/README.md).

# Dedicated multiplayer flight

Host the Update 11 expedition on a VPS, open the captain link and choose **Copy crew link** to invite up to eight phone browsers. Fly together, share radar contacts and hand the helm to a guest. [VPS setup and first flight](dedicated/README.md).

# Update 11 — Geometry of the Impossible (0.11.0)

Six new native 8D wonders: E8, 8-cube, 24-cell, quaternionic Hopf fibres, octonion associator curves and a winding torus. Open Geometry atlas in orbital flight, study the models independently, then mark their beacons and fly to them. The full fleet and shared-screen phone crew remain available. See [Geometry atlas guide](docs/GEOMETRY_ATLAS.md).

# Update 10 — Fleet and shared crew (0.10.0)

Run `START_WINDOWS.bat` (Node.js required for LAN). Select Multiplayer (host), enable the LAN controller service, then Open shared game. Pair up to eight phones with the displayed private network address and code. Assign one as pilot; the others can independently configure sensor consoles and relay observed contacts to the shared radar. Standalone `game/PLAY.html` remains available for solo play with original low-poly fleet meshes. Hosted mode automatically verifies and loads the full original six models, with adaptive LOD and an inspection screen. [Fleet and crew guide](docs/FLEET_CREW.md). No full remote game clients yet.

> **Repository status:** Update 13.1 (v0.13.1) is the current development milestone. Earlier offline-release wording below is historical. See [Living Dimensions](docs/LIVING_DIMENSIONS.md) for immersive flight, procedural scenery and moving traffic, [ROADMAP.md](ROADMAP.md) for the programme and [legacy/README.md](legacy/README.md) for preserved prototypes.

# Update 09A — Living Dimensions

Open `game/PLAY.html` or use `START_WINDOWS.bat` and select Single player. Reach orbit from Aster to see the restored ship-relative perspective, moving patrols and other vessels, debris, nebular dust and original dimensional manifolds. Switch between survey, local slice, ana–kata spectrum and classic grid. Choose plane or octonion steering, and expand advanced camera controls as needed. The star chart and digital observatory remain available. See the guide above for controls, math, limitations and tests.

# Update 08 — Shared Observatory (0.8.0)

The character-first single-player game and launcher remain the default. New optional digital terminals expose 2–4 independent viewports (local slices, full-range survey grids, directional ray scopes) and a shared vessel radar. Click a contact from any instrument to mark it and preserve native 8D coordinates. Select it on radar, then Align or Autopilot. The global chart remains a separate explicit discovery action. A perpendicular-heading preview is provided; autonomous circling is not implemented.

## Start here

Extract into a new folder, double-click `START_WINDOWS.bat`, choose **Single player**. If Node.js is unavailable the standalone `game/PLAY.html` fallback is still available. Walk, board, use a station, open **Digital viewports**. Start with the two default slice panels. See [OBSERVATORY](docs/OBSERVATORY.md) for a step-by-step first discovery, and [CONTACT_CONTRACT](docs/CONTACT_CONTRACT.md) for the local module and proposed multiplayer contracts.

The ordinary controls, launcher, local-only update checker, phone pairing and gamepad mapping are retained. Configuration uses the existing preference storage key to preserve user settings. Multiplayer remains disabled. The new viewport settings and radar are session-only. No weapons, tractor physics or package transfer have been implemented. Close the observatory to resume manual flight; opening it does not pause momentum or autopilot.

Run `RUN_TESTS.bat` for the 45 legacy gameplay checks, 13 observatory checks and 24 launcher/host/input checks. Optional Chromium test: `python game/test_observatory_browser.py`. See `TEST_RESULTS.txt` for actual run results.

---

## Retained Update 07 documentation

# Octonion Spaceflight — Update 07: The Expedition Launcher

Original launcher version 0.7.0 (retained documentation). Character-first single-player, built on the complete Update 06 source. This release introduces a local launcher and a unified digital input adapter. The older fleet and crew builds are not overwritten or merged. Multiplayer host/join menus are intentionally informational; the network controller service is not a multiplayer game server.

## Start on Windows

1. Extract the entire ZIP to its own writable folder. Do not run from inside the ZIP.
2. Double-click **START_WINDOWS.bat**. Install Node.js (a supported LTS release; tested with 22.16.0) if the launcher is unavailable. The host uses only Node's built-in modules: no npm install, downloads or dependencies.
3. The launcher opens at `http://127.0.0.1:8765/`. Keep the terminal open. If it does not open automatically, enter that address into a browser. Select **Single player**.
4. To stop, close the host with Ctrl+C. If Node is missing the batch opens `game/PLAY.html` instead. You can also open that file yourself for offline keyboard/mouse play without a local host; browser gamepad access from file URLs varies. The standalone game does not have launcher preferences or phone networking.

On Linux/macOS run `node host.cjs` and open the displayed URL. To use an alternate launcher port set OCTO_PORT before launching. Phone service defaults to 8766; disable it if another service uses that port. No public-internet hosting is supported. No need to install Python for play.

## Launcher

| Menu | Current behavior |
|---|---|
| Single player | Starts a new Ground to Orbit expedition on Aster |
| Multiplayer (host) / (join) | Clearly labelled planned features; no game session started |
| Preferences / options → video | Low / balanced / high raycast resolution and render cadence |
| Audio | Interface button tones and volume; test sound; no music/engine audio |
| Client_mods / server_mods | Local JSON metadata catalogue; no executable mod loading |
| Controllers (options tab) | Raw device discovery, button and axis mapping, deadzone, inversion |
| Controllers (main menu) | Opt-in phone LAN pairing, device assignment/revocation |
| Check for update | Reads staged local `updates/` directories and verifies listed file hashes; no internet or installation |

Preferences are browser-local to the launcher origin, loaded when starting an expedition. Using a different browser/port or private window gives a separate preference store. The Launcher button in the game opens a separate tab for administration, not a saved game. Return to the original game tab after adjustments; input/video changes take effect on the next expedition. Use only one running game tab; there is no saved expedition yet.

## Phone controllers

Use only on a trusted private network. Connect phone and PC to the same Wi-Fi/LAN. In launcher Controllers choose Enable LAN controller, open a listed `http://<PC-LAN-IP>:8766/` address on the phone, enter the eight-digit code and pair. Back on PC, assign that device to Player 1, then enter or return to the game. Up to eight paired phones can be registered; just one controls the single-player character at a time. Remove unused devices, or Stop LAN controller when finished. If Windows prompts, permit private networks only. Do not forward ports or enable public access. See [CONTROLLERS](docs/CONTROLLERS.md) and [NETWORK](docs/NETWORK.md).

## First expedition

Original Update 06 gameplay remains: walk WASD to the VTOL ship, E board, walk to the pilot seat, E use, hold Q to launch; later use the scanner and chart to explore. The full original manual is in [game/README.md](game/README.md). No new missiles, realistic collision or multiplayer in this release.

## Documentation

- [Controls and device mapping](docs/CONTROLLERS.md)
- [Local updates and mod manifests](docs/LOCAL_CONTENT.md)
- [Controller protocol and security](docs/NETWORK.md)
- [Architecture and future development](docs/ARCHITECTURE.md)
- [Test and troubleshooting procedure](docs/TESTING.md)
- [Original Update 06 game manual](game/README.md)
- [Measured test output](TEST_RESULTS.txt)

Run **RUN_TESTS.bat** or `node game/test.cjs` and `node test.cjs`. Optional browser harness: `python test_browser.py`; see testing notes for environment limitations. No automatic downloads or executable mods. All code is included. Keep previous releases as backups; this is an offline release and does not modify GitHub.

## Experimental hypercomplex navigation laboratory
Open [game/hypercomplex-lab.html](game/hypercomplex-lab.html) locally, or /geometry-lab on a dedicated server built from this branch. Eight separate algebra/control modes, deterministic procedural worlds, manual navigation and local neural-policy interfaces. [Research protocol and run commands](docs/HYPERCOMPLEX_LAB.md). This is an isolated experimental simulation, not a change to the shared ship.
