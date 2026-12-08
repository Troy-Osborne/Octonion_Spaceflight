# Update 10 LAN crew extension

See [FLEET_CREW.md](FLEET_CREW.md) for the current `/api/crew` and `/sensor` endpoints, validation, pilot authority and trust boundary. Older protocol description below remains useful for remote input.

# Phone controller protocol v1

## Boundaries

The desktop launcher/game serves fixed allowlisted files and a local management API on 127.0.0.1:8765. A separate HTTP listener binds all IPv4 interfaces on port 8766 only after explicit Enable LAN controller. It serves the controller page and input.js, plus POST /pair and /input. The phone listener cannot read local settings, game files or admin endpoints. No TLS or strong network isolation: use trusted private LAN only. Anyone monitoring traffic could capture pairing/device credentials, so do not use public Wi-Fi or expose the ports to the internet. This is a development prototype, not hardened against network denial of service.

The local API accepts Host matching the configured loopback hostname/port and requires a random per-host `X-Octo-Key` for management requests. The local browser gets the key from GET /api/session. Non-browser local processes can also access it: not a defense against malicious software on the same computer. No CORS is granted. Phone JSON POSTs check Origin if supplied; requests from non-browser clients may omit it. A code expires after 5 minutes; at most 20 attempts per code. Refresh issues a new code without revoking already paired devices. A maximum of 8 sessions is supported. Host approval selects one active controller. Credentials live in memory and disappear when the listener stops or the host exits. Re-pair after refreshing the phone page.

## Messages

- POST /pair JSON `{ "name":"Phone", "code":"12345678" }` → `{ "id":"...", "secret":"..." }`. Denied if expired, invalid, too many attempts or at capacity.
- POST /input JSON `{ "id":"...", "secret":"...", "seq":12, "keys":["w","a"] }` → `{ "active":true }`. Keys are an allowlisted snapshot, not events. Sequence must strictly increase; the server rejects replays. Allowed keys: w,a,s,d,q,z,e,r,b,m,escape,+,-,interact. Unknown keys discarded. Max 35 accepted requests per one-second window per device; JSON bodies bounded to 4096 bytes. Use ~13 Hz. The host retains latest snapshot and timestamp. No source may send game object positions, arbitrary code, or game authority mutations.
- Local GET /api/remote → `{ "active":true, "keys":["w"] }`. Stale (>450 ms since last accepted input) or unassigned returns neutral. The game also neutralizes its last response after 450 ms without a successful poll; with an in-flight delayed response, elapsed network time may add to release latency. Existing momentum is not removed by a neutral input.
- Local GET /api/status shows paired devices and address list. POST /api/controller accepts actions start, stop, refresh, activate (id), release, remove (id). Activate clears the assigned snapshot. Stop clears all sessions; removal revokes a session.

## Future multiplayer

Phone controllers remain input sources, not multiplayer peers. Future dedicated game server will accept typed, authenticated player intents and maintain authoritative fixed-step world state. An input router will map each local keyboard, pad or phone session to a player slot. Only that player's permissions and station state determine effects. Separate network game protocol, authentication, disconnect handling, rate limits and snapshot interpolation must be designed/tested before enabling multiplayer menus. Never route public traffic to this phone-controller listener as a substitute.
