# Roadmap — ten updates after Update 02

The pilot retains the external view. Crew operate ports and instruments from within the vessel; station view and active tool are independent of ship motion. Each update must retain a playable offline mode.

| Update | Objective | Acceptance gate |
|---|---|---|
| 03 — Flight instruments | Editable waypoints, route queues, stopping distance, full frame/lens bookmarks, per-station bindings, save/export. | Exact 8D arrival; manual override; orientation presets never teleport. |
| 04 — One ship, many ports | Component graph, interior compartments, pilot external view, independent local quaternion and 8D frames per port. | Two station views observe the same event independently. |
| 05 — Shared simulation | Server-authoritative fixed-step state, local host, LAN sessions, permissions, reconnect. | Clients agree on state; chart pauses only local controls in multiplayer. |
| 06 — Universal tools | Data-driven capabilities, targeting, resources, station permissions, scanners, tractors, shields, repair and fictional gunners. | New tools do not require pilot or renderer rewrites. |
| 07 — Living universe | Seeded regions, streaming, indexing, discovery, dynamic fields, native-coordinate contact. | Seeds reproduce geometry; projected overlap cannot cause false contact. |
| 08 — Shipyard and species | Prolog recipe constraints, versioned edits, seeded materials, damage, ornamentation, crew-built modules. | Invalid edits roll back; stable part IDs preserve appearance. |
| 09 — Cooperative encounters | Fictional gunners, beams, bombs, hostile nanites, shields, repair, rescue and countermeasures. Abstract game mechanics only. | Native-coordinate range and authority govern interactions; pilot and crew cooperate. |
| 10 — Construction and logistics | Beacons, fabrication, transport, salvage, energy, research, extensible capability graph. | Persistent outpost with conserved resources and repair. |
| 11 — Missions and exploration | Expeditions, navigation puzzles, alien species, alternative noncombat objectives, persistent history. | Save/resume missions; meaningful alternatives to combat. |
| 12 — Integrated expedition | Low-spec optimization, accessibility, tutorials, crash-safe saves, network tests, packaging and mod docs. | Reproducible solo and LAN expedition; graceful failure. |

## Boundaries

Universe owns native-coordinate objects. Vessel owns physical state and installed components. Port owns mount pose and 8D frame. Station owns tools and permissions. Player owns view preferences and input bindings. Projection is presentation only. The server validates commands, never trusts client mutations. Keep pose, navigation heading and lens separate; maintain deterministic seeds and fixed-step simulation. The exact 8D rigid-body/contact model remains a future design task.
