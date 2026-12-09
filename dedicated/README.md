# Dedicated expansion: Sevenfold helm and manifold worlds

In orbit, in Flight view, hold **Shift + 1–7** to rotate the complete eight-axis frame by right octonion multiplication. Add **Alt** (or **Ctrl**) to reverse; release the digit or Shift to stop. Most recent digit wins. Browser/OS shortcuts can intercept modifier combinations: the Navigation & rotation menu also offers Octonion multiplication, e1–e7 and held Tilt +/− on touch. The old plane rotation modes remain available. Rotation is server-owned, expires after 500 ms, and is ignored for nonpilots, scenic viewers and personal walking. It cancels an active guided approach in orbit.

Prolog generates the original 48 havens unchanged plus 24 seed-stable wonder destinations. Eight wonders are visible initially; each three distinct wonder surveys unlock the next eight, up to 24. Existing survey archives reconstruct the unlocked batches on restart. This is bounded progressive discovery, not an infinite world generator. Facility predictions still learn from all recorded observations; geometry does not change when a prediction changes. Each wonder has a symbolic role, recipe, scale, native axis permutation and batch chosen by Prolog. Clients sample the geometry locally with a bounded cache and low-detail option.

- Braided Commonwealth: a lifted trefoil station spine and sampled tube.
- Woven Planet: a thicker lifted trefoil ringworld surface.
- Linked Harbour: sampled Hopf fibres in S3 in R4.
- Quaternionic Moon: sampled circles on an S3 shell in R4.

All are embedded in R8. Trefoil recipes are classical knots in a distinguished R3 projection with a smooth fourth-coordinate lift; no claim of nontrivial knot type in unrestricted R8. The ringworld and moon currently use abstract dock/crew maps, not walkable native manifold surfaces. The dock beacon is offset from the structure. Approach & dock, then **Fly around this wonder** to take an eight-leg native-coordinate circuit and return to the berth. Manual input or Cancel circuit interrupts it. The circuit clears the sampled structure's bounding sphere; there is no general hull collision or docking-frame physics yet. Passengers can choose private views during the trip.

Upgrade using the existing checkout and deployment instructions below. Preserve the survey volume and private configuration. Run `node --test dedicated/test_wonders.cjs dedicated/test_scenic.cjs dedicated/test.cjs` on a host with Node and SWI-Prolog. This increment targets the dedicated service, not the standalone HTML.

# Scenic expedition (Update 13.1)

Use your existing Docker deployment. From the captain page, choose **Start scenic cruise** and confirm after releasing controls. The shared ship launches, approaches Aster Anchorage and two nearby seeded havens, pauses for twelve seconds at each berth, then stays at the final berth. Current pilot can stop the cruise; manual flight input, a valid route command or a new approach supersedes it. Guests who went ashore are gathered aboard at the next automatic departure, just like assisted docking.

**Copy scenic link** creates a guest invitation that opens straight into a passenger window. Share that link, never the private captain link. It uses the existing crew seat (up to eight guests), not a video stream or a new independent universe. Each passenger chooses forward, port, starboard, above or aft; Survey, Local slice or Ana–kata lens; full screen; and Save view (PNG). Their camera does not turn the ship. Crew controls switches back to walking, instruments and existing role assignment. Scenic-mode polls ignore movement and actions even if the seat has pilot authority; the link is an initial UI preference, not a restricted spectator credential. A normal **Copy crew link** still opens the full interface. Guests need only a browser.

Aster's deterministic expanded terrain and orbital assemblies are included in the authoritative server snapshot. Haven interiors and surface avatars still use the existing abstract deck maps; the regional rover, airfield controls and full surface exploration have not been ported to multiplayer. Views are generated on each browser. The server remains CPU-only. Real mobile performance, HTTPS and deployment require verification on the actual host.

## Upgrade without replacing the existing proxy

Use the existing repository checkout and branch. Preserve dedicated/.env, compose.override.yaml, any custom Caddyfile and the persistent volumes. Inspect git status before pulling. Do not run docker compose down -v. Run the same dedicated/start.sh DOMAIN command you used before; it rebuilds the flight container and starts a fresh expedition, rotates the guest invitation and preserves surveys. Do not share the terminal's private captain link. Copy a fresh scenic link from the captain UI.

```sh
git status --short
git pull --ff-only origin feature/dedicated-flight
sh dedicated/start.sh YOUR_EXISTING_DOMAIN
```

Check with `cd dedicated && docker compose ps && docker compose logs --tail=50 flight`. Run `node --test dedicated/test_scenic.cjs` with Node on the host (uses fixed haven fixtures, no SWI-Prolog requirement). For the full procedural and HTTP regression suite, run `node --test dedicated/test.cjs` with SWI-Prolog installed.

# Host a shared expedition on a Linux VPS

The VPS flies one shared ship at 60 simulation steps per second. Each browser renders its own view from snapshots. The captain and up to eight guests share the ship, traffic and radar. Each person can inspect fleet models, change camera settings and configure dimensional instruments independently. The game starts aboard a landed VTOL with the pilot seat occupied.

## First voyage with a phone crew

Phone guests begin on the courier's deck. Drag the round pad to walk and watch the other crew markers. **Flight view** watches the shared cockpit. **Walk deck** returns to your own position. The captain assigns pilot authority from the crew selector. Manual forward and reverse acceleration in shared flight are 45% of the solo setting. Yaw and pitch run at 70% and VTOL climb at 72% of solo rates. Braking retains full authority.

1. At the Aster pad, try **Go ashore**, walk around, then **Board ship**.
2. As pilot, open **Navigation & rotation**, choose **Aster Anchorage** or a named haven, then **Approach & dock**. The ship gathers the crew, launches if needed, aligns in eight dimensions, brakes and docks. **Cancel approach** returns to manual flight. **Depart with crew** leaves the berth for free flight.
3. In orbit, hold **Tilt +** or **Tilt −**. **Whole 3D frame** turns forward, side and up together into three distinct hidden axes. For example, targeting e3 turns them towards e3, e4 and e5. Choose an individual axis for a single rotation plane. The server keeps the axes orthonormal.
4. At a generated haven, go ashore and choose **Survey this port** in Navigation. The survey is shared. Read the steward's activity, the confirmed facility and how many similar reports support the current prediction. The expedition is friendly to players.

## Universe and survey records

SWI-Prolog generates 48 havens with seeded 8D coordinates, materials, stewards, local activities and winding gardens. The Aster pad and Anchorage remain available. The default universe seed is 74021. An optional OCTO_UNIVERSE_SEED in dedicated/.env selects another universe (one to nine digits). Public predictions start from twelve authored survey examples. Prolog groups reports by material, counts the candidate facilities and selects the best-supported facility. Each newly surveyed haven contributes one observation, even if several guests visit it. The server retains counterexamples in the denominator. The Docker surveys volume keeps discoveries per seed across restarts. The active ship and passengers start fresh on restart.

## Record and render an orbital fly-by

Open **Cinematic studio** in orbit and press **Record orbital fly-by**. Fly and move the camera, then press **Finish take**, or let capture finish after ten seconds. **Save take** downloads the native camera path and generated scene catalogue. To render on another computer, open the game page there, expand Cinematic studio and use **Open take**. A saved take can render without joining the flight. Keep that browser tab open until the download finishes.

Choose **Recorded pilot view** to replay your framing, or **Track ship from a fixed fly-by camera** to film the courier from beside its path. **Preview** exports 960 × 600. **Film** and **Archive** export 1920 × 1200 with eight and 64 spatial/temporal samples per frame respectively. The renderer interpolates the captured ship position, frame and camera, reconstructs traffic from simulation ticks and projects the native 8D geometry at high detail. Export is a silent, 24 fps VP8 WebM. Rendering runs on the viewing computer. Archive can be slow on integrated graphics. Desktop Chrome or Edge with WebCodecs VP8 encoding over HTTPS is recommended. **Cancel render** keeps the take. The live HUD and walking scenes are excluded.

## Upgrade an existing dedicated flight

From the checkout on feature/dedicated-flight, run `git pull --ff-only`, then run the same `sh dedicated/start.sh YOUR_HOSTNAME` command used during installation. Keep the existing dedicated/.env and any compose.override.yaml for an Nginx installation. Rebuilding restarts the flight and rotates the guest link. Open the captain link and copy a fresh crew invitation.

## Start a server

Use a VPS with Git, OpenSSL, Docker Engine and Docker Compose v2. Point a DNS A record (and an AAAA record only if IPv6 works) at the VPS. Allow inbound TCP 80 and 443 in the VPS and provider firewalls. The bundled Caddy proxy needs those ports free for HTTPS. No display, GPU or desktop game process is required on the server.

From the repository root, substitute your real domain:

```sh
sh dedicated/start.sh flight.example.com
```

Open the **private captain link** printed in the terminal. Press **Copy crew link** and send that second link to your friend. They open it in their phone browser. The link grants access to this expedition. The captain link grants control over pilot assignment. For a first flight, hold **Climb** for about seven seconds to reach orbit. Your friend can open **Digital viewports**, switch to a survey grid and tap a contact. Its mark appears on your radar. Select their displayed crew ID and choose **Assign pilot** to hand them the helm. Assign **Captain** to take it back.

The chart and instrument menus are local to each browser. The ship continues on its current trajectory when someone opens a menu or disconnects. Held controls expire after half a second without input. Idle seats expire after 90 seconds. Reloading the same tab normally resumes the same seat. Tap **Rejoin flight** if your seat expired. A new captain login takes the helm. Use one captain tab.

## Operate the service

```sh
cd dedicated
docker compose ps
docker compose logs --tail=60
docker compose stop
docker compose up -d
```

Flight state is in memory. Restarting the flight service starts a new expedition and rotates the crew invitation. Copy a fresh crew link after restarting. The captain key is kept in the private dedicated/.env file. To rotate it, replace OCTO_HOST_KEY with a new random value and run the start script again.

If HTTPS fails, check DNS, both firewalls and the Caddy logs. For a VPS with an existing reverse proxy, install SWI-Prolog (swi-prolog-nox on Debian) and run Node 22+ directly with OCTO_HOST_KEY set to a random secret (32 characters minimum). Run `node dedicated/server.cjs` from the project root. It binds to 127.0.0.1:8780 by default. Proxy the full origin to that address over HTTPS, preserving the public Host header. Open the origin with /# followed by your host key. Public hosting uses this dedicated entry point. The Windows launcher and LAN pairing service have their own local workflow.

With swipl on PATH, run `node --test dedicated/test.cjs` to exercise the server, alongside the existing repository tests.
