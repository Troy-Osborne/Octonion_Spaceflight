# Octonion Spaceflight — Update 04: Fleet and Cooperative Work

## Play
Extract the ZIP, double-click **START_WINDOWS.bat**, or open **PLAY.html** directly in Chrome/Edge. PLAY.html is self-contained, offline, and includes all six meshes. No installation, server or Python is needed. The separate index.html uses fleet.js and fleet-renderer.js in the same directory. On older machines the software renderer defaults to Low detail. Use the inspection screen for full detail without continuous high-polygon animation.

## First five minutes
1. The harbour starts with one crew member and 100 credits. The previous dimensional mirrors, targeting, autopilot, and star chart remain available.
2. Open Fleet / ship inspection. Select Courtyard, Carousel, Outrigger, Double-Helix, Ember Canticle or Corvid's Tithe. Move Distance, Orbit and Elevation. The count changes with the projected mesh size. The near level preserves the source triangle geometry (quantized positions, flat material shading). Select a cyan station dot or station name and assign a crew role. Observation-port options change the independent inspection camera, not the vessel attitude.
3. Use as player ship changes the appearance only, not its physics or inventory. Close restores the previous pause state. Main HUD retains the generic hull schematic for now.
4. Select Aster Anchorage and Dock. Form alliance, Start EVA, then Work together until 100%; Return aboard before undocking. A job pays 20 credits and repairs up to 5 hull points once. Exterior worker markers are schematic and tethered to the player's projected hull; this is a local, button-driven job rather than walkable EVA or multiplayer. The charter is shared across the local harbour in this prototype.
5. Explore the Drifting Helix Factory. Its three local mesh basis vectors rotate through e0/e3 and e1/e4 in the eight-coordinate universe while simulation advances. The factory centre stays fixed, and shape is projected into the active 3D lens. It can foreshorten. The inspection camera shows its native shape without altering navigation. External meshes render in orthogonal/slice modes only; nonlinear views retain markers because direct linear mesh rendering is inappropriate for them. Factory does not yet steer itself or move along the hidden axes.

## Detail budget
Six imported models, 18 LODs. Far and mid meshes are vertex-cluster simplifications; near is source geometry with degenerate triangles removed, 16-bit position quantization, 8-bit normals and diffuse colours. This is not Blender PBR rendering; UV textures, relief, reflections and material-specific gloss are not imported. WebGL uses a depth buffer, Canvas software uses sorted faces and can exhibit ordering artifacts. Main software mesh layer updates at most 10 Hz and caps detail at mid; the separate static inspection permits the full mesh. A very low-spec PC can still be slow; performance is not measured on Windows. If graphics initialization or assets fail, the old hull renderer remains available.

| Design | Far | Mid | Near | Graph stations |
|---|---:|---:|---:|---:|
| Courtyard | 723 | 3139 | 36770 | 38 |
| Carousel | 1310 | 5563 | 36770 | 56 |
| Outrigger | 502 | 2289 | 36782 | 36 |
| Double-Helix | 835 | 4257 | 36786 | 54 |
| Ember Canticle | 134 | 874 | 6866 | 0 |
| Corvid's Tithe | 83 | 540 | 6048 | 0 |

The four assembly designs retain original station coordinates and member connectivity. The two classic ships have only placeholder named stations for this prototype. The other 22 classic ships are not imported yet. Source asset names and counts are in fleet_manifest.json. Source specs remain in fleet.js. Source archive remains unchanged.

## Test / develop
Optional `node test_fleet.cjs` (Node installed): 27 original checks + 36 additional mesh, LOD, graph, native frame and EVA checks. `python test_browser.py` requires Playwright and Chromium; set CHROMIUM path if necessary. Tests use PLAY.html in memory if direct file navigation is blocked. To rebuild from original user archive, install NumPy, run `python build_fleet.py "path/to/Ship_Forge_Assembly_Yard(1).zip" .`, then `python patch.py base_update03.html`, then `python bundle.py`. No external data fetched. The archive has the base HTML for reproducible patching.

## Validation and limitations
63/63 checks passed in Node. Chromium software Canvas smoke test passed on the exact bundled HTML: mesh loading, 723-to-36,770 LOD change, assignment, camera, hull switch, alliance, EVA lock, one payout, undock, chart; no page errors. Environment blocked file and loopback navigation and WebGL, so actual Windows file launch and GPU path were not tested. No real networked players, physical docking, avatar movement, autonomous navigation of other vehicles, persistent economy, component damage, or 18D engine. All gameplay state is session-only except previous best-effort orientation presets. This is an offline release; GitHub main remains unchanged.

## Next update
Turn source graph nodes and links into a walkable local station graph, independent player-owned station cameras, actual EVA waypoints and job state. Then build authoritative shared simulation with local/LAN sessions. Keep native position, local 3D geometry, frame, projection, and equipment independent. The current octonionic world uses eight coordinates; an 18-coordinate extension, if intended literally, would require a separate general rotation/frame model, not an 18-component octonion.
