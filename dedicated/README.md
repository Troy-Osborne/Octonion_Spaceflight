# Host a shared expedition on a Linux VPS

The VPS flies one Update 11 ship at 60 simulation steps per second. Each browser renders its own view from snapshots. The captain and up to eight guests share the ship, traffic and radar. Each person can inspect fleet models, change camera settings and configure dimensional instruments independently. The game starts aboard a landed VTOL with the pilot seat occupied.

## Start a server

Use a VPS with Git, OpenSSL, Docker Engine and Docker Compose v2. Point a DNS A record (and an AAAA record only if IPv6 works) at the VPS. Allow inbound TCP 80 and 443 in the VPS and provider firewalls. The bundled Caddy proxy needs those ports free for HTTPS. No display, GPU or desktop game process is required on the server.

From the repository root, substitute your real domain:

```sh
sh dedicated/start.sh flight.example.com
```

Open the **private captain link** printed in the terminal. Press **Copy crew link** and send that second link to your friend. They open it in their phone browser. The link grants access to this expedition. The captain link grants control over pilot assignment. For a first flight, hold **Climb** for about five seconds to reach orbit. Your friend can open **Digital viewports**, switch to a survey grid and tap a contact. Its mark appears on your radar. Select their displayed crew ID and choose **Assign pilot** to hand them the helm. Assign **Captain** to take it back.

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

If HTTPS fails, check DNS, both firewalls and the Caddy logs. For a VPS with an existing reverse proxy, run Node 22+ directly with OCTO_HOST_KEY set to a random secret (32 characters minimum). Run `node dedicated/server.cjs` from the project root. It binds to 127.0.0.1:8780 by default. Proxy the full origin to that address over HTTPS, preserving the public Host header. Open the origin with /# followed by your host key. Public hosting uses this dedicated entry point. The Windows launcher and LAN pairing service have their own local workflow.

Run `node --test dedicated/test.cjs` to exercise the server, alongside the existing repository tests.
