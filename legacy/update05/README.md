# Octonion Spaceflight — Update 05: Crew Deck prototype

This is a separate multiplayer foundation alongside the unchanged Update 04 solo fleet game. It shares the extracted octonion flight and autopilot code and the Courtyard's actual 38-node, 68-link assembly graph. It does not yet integrate the full fleet renderer, mirrors, atlas, harbour economy or existing solo save state. Crew panels are lightweight schematic instruments, not first-person walkable interiors.

## Local co-op (no installs)
Extract the ZIP. Double-click START_LOCAL.bat or LOCAL_CREW.html. Choose Local co-op: two players appear. Add local player for up to four. Choose a distinct input assignment per pane. Each pane also has mouse controls. Open SOLO_FLEET.html to play the unchanged Update 04 game.

- Keyboard 1: W/S thrust, B brakes, A/D and Q/E turn (other original octonion turning keys also work). Click the pilot canvas before using keys.
- Keyboard 2: arrow keys choose an adjacent station; Enter moves; P switches the view axis; O contributes work. If Keyboard 2 holds the pilot role, arrows control thrust/brake/turn. Click that player's canvas first.
- Xbox-style controller: connect by USB or Bluetooth, press a button so the browser discovers it, assign Gamepad 1 etc. Standard Gamepad API mapping: pilot left stick turns, RT thrust, LT brake. D-pad left/right selects route; A moves, Y changes port axis, X contributes work. A nonstandard mapping may not behave as described. Physical controllers have not been tested. Do not assign the same pad to multiple panes.
- The pilot can release control; a crew player at the starting bridge node can claim it. First player is pilot by default. Camera axes are independent.
- For the shared job, add a third player, brake the ship, and navigate both non-pilot crew through linked stations to the orange service node utility_18. Each accepted work action adds 25%; four actions pay 20 credits and repair 10 hull points once. This is schematic exterior work, not a physics-based EVA. A station edge indicates source connectivity, not verified traversable interior geometry.

## Dedicated host (trusted LAN only)
Install Node.js 22 or newer on the host computer (nodejs.org); clients need only a browser. START_HOST_PRIVATE.bat listens on 127.0.0.1 for testing on one machine. Open http://127.0.0.1:8080 in two browser windows and join with the invite printed in the terminal. START_HOST.bat explicitly opens the listener to your network; it prints available LAN IPv4 addresses. On another device connected to the same trusted LAN, open the printed address, enter the invite and choose Join dedicated host. Up to 12 sessions, not a performance guarantee. One network player per browser tab; each can use a controller or keyboard. Windows Firewall may require permission on private networks. Stop with Ctrl+C. Do not port-forward or expose this prototype to the public internet. It uses HTTP, not TLS; the invite and session token are not encrypted, and it is not hardened against untrusted users or denial of service. A trusted VPN/reverse proxy and proper authentication/TLS and rate limits would need a separate security review before wider deployment.

## Shared authority
The same Crew core runs local and host modes. The host advances the simulation at a nominal fixed 30 Hz. Clients send bounded commands and receive snapshots about 10 Hz. Only the current pilot can steer, brake or issue courses. The host checks graph adjacency, ownership, job preconditions and one-time payouts. Input expires after 0.5 s and brakes; sessions expire after 15 s without successful contact. Pilot departure stops motion and cancels courses. No client-side prediction, persistent accounts, saved games, automatic reconnect or cross-device split-screen yet. LAN capacity is intentionally capped at 12 sessions. Session state is in memory. No telemetry or external assets are fetched.

## Verification
`node test.cjs`: 67 passing checks, including previous flight checks, graph connectivity, movement, pilot permission, per-player axis independence, eight-dimensional arrival, cooperative work, and actual loopback HTTP join/sync/leave/authentication/rate-limit/expiry. `python test_browser.py` (optional Playwright + Chromium) passed for three local panes, independent axis, movement, keyboard flight and brake using set_content on the standalone HTML. Direct Windows launch, physical gamepads, real LAN client browser connectivity and 12-client performance remain unverified. The dedicated host's real HTTP endpoints were tested using Node clients, not cross-machine browsers.

## Next gates
1. Merge crew session state into the existing fleet game rather than maintaining separate flight and crew front ends; preserve split-screen with a strict rendering budget.
2. Turn the assembly graph into traversable compartments and airlocks, with explicit port mounts and independent camera pose; improve pilot exterior view using imported mesh renderer.
3. Add physical EVA, vessel-frame docking and job assignment with server authority.
4. Add moving allied factories and fleet missions; persistence and reconnection.
5. Harden dedicated hosting, test real LAN sessions and controller hardware, then consider internet hosting. A public server is not part of this release.
