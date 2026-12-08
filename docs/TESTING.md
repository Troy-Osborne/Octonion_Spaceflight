# Update 10 tests

`node test_crew.cjs` covers the new phone sensor relay, input authority, snapshot validation, expiry, mesh asset verification and endpoint isolation. `python test_browser.py` now also exercises two phone contexts and full-resolution model inspection. See [FLEET_CREW.md](FLEET_CREW.md).

# Update 08 regression checks

Run `node game/test_observatory.cjs` from the release folder (or root `RUN_TESTS.bat`). This suite checks independent slices, native distance filtering, occlusion and signs, world/ship frames, canonical marks, deduplication and source provenance, chart separation, guidance and tangent geometry. Optional `python game/test_observatory_browser.py` walks the character from the planet into orbit and checks the actual UI. Chromium path can be set with CHROMIUM. Hardware tests still needed: Windows launcher, controllers, phones, low-end performance, keyboard-only terminal navigation.

# Testing and troubleshooting

## Automated checks

From release root run `node game/test.cjs` (original 45 checks), `node test.cjs` (input and actual HTTP host checks). No external packages. `RUN_TESTS.bat` runs both. See TEST_RESULTS.txt for current results.

Optional browser tests require Python Playwright and Chromium. `python test_browser.py` tests launcher UI, phone UI, real HTTP requests relayed through the test harness, and simulated gamepad movement. Chromium in the development sandbox blocked direct localhost and file navigation. The test loads page HTML directly, substitutes localStorage/fetch in the harness (HTTP relayed to real Node host) and forces the hosted-mode flag for the game; it does not verify browser navigation, native storage, actual LAN phones, real controllers or Windows execution. `python game/test_browser.py` runs the previous gameplay UI journey with bundled HTML (uses Chromium path /usr/bin/chromium; adapt path as needed). For real browser end-to-end tests follow the manual checklist below.

## Manual Windows / device checklist

1. Run START_WINDOWS.bat. If Node is unavailable, verify the standalone game opens. Install a supported Node LTS if you want the launcher. If launcher fails to open, read terminal and open displayed URL yourself. If 8765 is busy, use `set OCTO_PORT=8767` then `node host.cjs` in Command Prompt.
2. Choose video low, disable audio, start single player. Check the interface and walking. Exit to launcher, set balanced and test sound. Settings are loaded on new game; reload starts a new expedition.
3. Connect an Xbox controller and a generic joystick. Press a button. Inspect raw axes/buttons, test deadzone and inversion. Walk, interact, climb, brake, open map, close map. Verify disconnect stops held inputs. Physical devices are not yet tested here; not all browsers expose every device.
4. On trusted home Wi-Fi, enable phone service. Open LAN URL in a phone browser. Enter code, assign phone on PC. Test multi-touch movement, release, chart toggle, board and brake. Put phone to sleep while holding movement; verify input stops. In flight, inertia can continue until brake. Pair a second phone, leave it unassigned, verify it does nothing; assign it, verify previous phone no longer controls. Stop service and verify both stop.
5. If phone can't connect, check same subnet, Wi-Fi client isolation, VPN, private Windows Firewall permission, and correct address. Do not disable firewall or open public ports. If 8766 occupied, stop the competing service or use keyboard/gamepad; no user-facing phone port selector yet.
6. Stage an update using docs/LOCAL_CONTENT.md. Verify newer release is listed. Alter a payload file and verify invalid hash. Ensure no installation occurs. Inspect client and server mod examples; only metadata appears.
7. Run original ground-to-orbit loop: board, take off, scanner, log Ana relay, chart, autopilot. No regressions expected.

## Reporting bugs

Record release number, OS/browser, Node version, controller ID and mapping, relevant launcher/game mode and exact steps. Send terminal output, tests and screenshots. Avoid sharing live pairing code, device secrets or personal LAN addresses if publishing publicly. Existing simulation remains playable offline even if phone service cannot start.

## Update 11
Run `node game/test_geometry.cjs` and optionally `python game/test_geometry_browser.py`. See [GEOMETRY_ATLAS.md](GEOMETRY_ATLAS.md) for the exact mathematical scope.
