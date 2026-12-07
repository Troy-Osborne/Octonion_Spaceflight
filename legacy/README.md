# Earlier development snapshots

Root is the active Update 08 (Shared Observatory) game. These are independent development snapshots, not interchangeable runtime components.

| Update | Location | How to run / status |
|---|---|---|
| 01–02 | Git commit history | Original Sevenfold Expanse and autopilot |
| 03 | [update03](update03/) | Open index.html; dimensional bridge, harbour and HUD |
| 04 | [update04](update04/) | Run RESTORE_FLEET.bat or python restore_fleet.py once, then open PLAY.html; all six ship designs, eighteen mesh levels, renderer, importer, original tests |
| 05 | [update05](update05/) | Open LOCAL_CREW.html for couch co-op, or run START_HOST_PRIVATE.bat / START_HOST.bat with Node.js for the separate trusted-LAN prototype |
| 06 | [update06](update06/) | Original standalone Ground to Orbit and core source |
| 07 | [update07](update07/) | Historical launcher UI and documentation; use the root Update 08 launcher for current complete host functionality |
| 08 | Repository root | Current playable single-player baseline with launcher, phone input, stations, chart and observatory |

The Update 04 mesh is stored as 17 exact, ordered Git-tracked parts because a single 8.7 MB upload failed. restore_fleet.py verifies the complete SHA-256 of the asset and original standalone before writing either. It refuses to overwrite modified output. No online download, NumPy or original Ship Forge archive is required to restore the bundled fleet. The original importer needs the original Ship Forge archive and NumPy if regenerating meshes from scratch.

Update 05 previously included a duplicate SOLO_FLEET.html; that is identical to the restored Update 04 PLAY.html and is not stored twice. Use the Update 04 restoration instructions. Update 06/07 are superseded by Update 08; the root contains the complete current host, game, controller adapters, documentation and tests. Screenshots and duplicate historical bundles are omitted. Older versions do not inherit the current game's verification or security claims. No public-internet hosting is supported.

Next: [The Living Dimensions](../ROADMAP.md).
