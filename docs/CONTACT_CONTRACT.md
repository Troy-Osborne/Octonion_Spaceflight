# Contact and terminal contract — proposal for future multiplayer

## Implemented local model

`game/observatory.js` is a pure geometry and registry module (CommonJS or browser global). `profile(raw)` normalizes each independent instrument configuration; `observe(ship, profile, objects)` returns observation candidates with immutable-by-copy native coordinates, projected x/y, full distance and hidden plane depth. `markObserved(state,id,profile,source)` recomputes the observation before marking. `mark(state,id,source)` resolves the ID against the authoritative local catalogue, delegates to the existing `Game.select`, then merges provenance into `state.radar`. This latter path is intended for already selected contacts in the single-player UI. `list`, `unmark` and `tangent` are independent utilities. `game/observatory-ui.js` owns only presentation/configuration; it has no direct flight integrator. UI calls into the existing `Game.startRoute` for commands.

Example radar record:

```json
{"id":"ana","name":"Ana relay","p":[-8.55,0.75,1.6,4,0,0,0,0],"kind":"relay","color":"#86aaff","firstTick":270,"lastTick":300,"sources":["Viewport 2 / slice / ship e0 e3"]}
```

Ticks are simulation ticks, not wall-clock time. Marks merge by stable object ID, with up to twelve distinct source strings. Coordinate arrays are copied, never inferred from screen coordinates. Present contacts are static. No identity claims based on overlapping geometry. `state.log`, `state.radar`, and `state.known` are separate: observation history, operational marks, and atlas membership respectively. Removing a mark does not destroy either other record. The shared selected contact is still single-player UI state; do not copy that design into networked crew views.

## Proposed server boundary (not implemented)

- `Vessel`: authoritative native position, heading and orthonormal frame, guidance, sensor inventory and common radar.
- `Player`: actor ID, vessel membership, station occupancy, permissions, personal selected contact, input assignment.
- `Instrument`: stable equipment ID, modes, capability limits, mounting frame, range and calibration. A station terminal can subscribe to authorized instruments without owning their physical pose.
- `Viewport`: player-local profile and rendering preferences; multiple viewports can subscribe to one instrument, independently of physical sensor steering where supported.
- `ContactObservation`: object/track ID, observer/instrument IDs, authoritative tick, measurement coordinates and uncertainty. The authoritative server derives coordinates; the client cannot assert them.
- `RadarMark`: vessel-scoped object/track ID, validated observations, timestamps, provenance and optional crew label. Distinguish stale last-known positions from live tracks. Deduplicate by track ID, not position.

Suggested messages (names illustrative): `instrument.subscribe`, `instrument.configure`, `contact.mark`, `contact.unmark`, `guidance.request`, `guidance.cancel`, `radar.snapshot`. A mark request references an authorized observation token or recomputed sensor eligibility; it must not accept arbitrary client coordinates. Validate station access, rate limits, sensor range and visibility server-side. Route commands require pilot or explicit navigation authority; other crew can propose targets, not silently commandeer flight. Use versioned snapshots/deltas and stable IDs; reject stale authority and invalid axes. Do not expose undiscovered objects or the full server catalogue to remote clients. Retain local mode as the same simulation with a local authority adapter.

## Future cooperative manoeuvre and interaction

A tangential guidance controller needs a selected centre, radius and plane. It should preserve radius and bounded tangential velocity under fixed-step integration, with measured error, clearance, cancellation and actuator limits. The future equipment port owns its own orientation and aiming, separate from the pilot and observer's projection. A parcel handoff requires agreement on world coordinates and relative speed; towing a damaged vessel additionally needs attachment/force and docking constraints. Those are useful first scenarios for side-port tracking without weapon systems. Current preview is geometry only. Do not infer collision, attachment, line of fire or successful transfer from a screen overlap.

## Acceptance tests before multiplayer

1. Two clients subscribe to different frames; each can mark only authorized contacts. Both receive the same deduplicated vessel radar.
2. Player A changes projection; B's camera, selected contact and flight state remain unchanged.
3. Non-pilot can propose alignment; only authorized pilot accepts or cancels it. Conflicting commands resolve deterministically.
4. Moving/stale targets cannot silently use outdated position as a live fix; re-acquisition and explicit last-known navigation are separate.
5. Disconnect/reconnect preserves vessel radar but releases actor authority and resets stale input. LAN security tests remain required.
