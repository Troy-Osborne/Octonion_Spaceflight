# Preview startup and process diagnostics
The showcase is now a single self-contained HTML file: game/split-showcase.html. Open it directly (even if copied out of the game folder), or open /split-showcase?autoplay=1 on a server built from this branch. No Node, Python, Prolog, graphics driver installation or video codec is needed for playback itself beyond a browser with JavaScript and Canvas 2D. Recording is optional and requires a compatible WebM MediaRecorder.
The built-in panel starts with NOT STARTED, then checks modules, deterministic trajectory replay, Canvas 2D, codec availability and the first actual draw/pixel read. READY means those essential checks passed; PLAYING shows the rendered-frame count, timeline time and seconds since last frame. PAUSED and COMPLETE are distinct from a stall or error. A visible tab that receives no frames for three seconds while playing is marked STALLED; an entirely blocked browser cannot update its own watchdog until execution resumes. Hidden tabs pause automatically. Encoded byte counts are separate from rendered frames; a download request is not proof of a saved file. Copy diagnostics to report the error; no invite token, browser URL or multiplayer identity is included by design (avoid adding them when sharing).
## Local terminal checks
From the repository root:
```sh
node tools/check-preview.cjs
node --test tools/test_preview_health.cjs tools/test_preview_routes.cjs
```
For the running server (without a captain key):
```sh
curl -fsS http://127.0.0.1:8780/preview-health
node tools/check-preview.cjs http://127.0.0.1:8780
```
HTTP health checks the static bundle's presence and SHA-256, not client playback, recording or multiplayer state. The Node command replays the selected trajectory locally, verifies the generated HTML against sources and optionally compares the served HTML byte-for-byte. If it differs, check the deployed branch and rebuild the game service only. The browser is the final rendering check.
## Build and test
Edit game/split-showcase-shell.html and its module sources; run node tools/build_split_showcase.cjs to regenerate the standalone page. CI runs the exact-bundle check, Node tests and Playwright smoke test (actual browser playback). The browser test does not claim to validate WebM encoding or physical hardware. Never paste captain or guest keys into diagnostics.
