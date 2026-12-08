# Update 13 — Aster Horizons

## Play
The solo/shared-screen flight opens with a regional 2.5D terrain renderer. Aster's original outpost, stairs and ship are retained. The surrounding chart is 192 by 144 local units, approximately 39 times the original map area. It is a bounded local tangent-chart prototype, not a planet-scale geodetic simulation. Use WASD to walk; follow roads/causeways through wetlands. At the rover (near the initial player), use E or Enter rover. WASD drives at 15 units/s; E or Park rover exits. Water and buildings block both walking and driving. Use the mouse wheel to change the view scale; the small minimap shows the regional layout.

Five airfields link Aster, Reedwater Reserve, Meridian Aerodrome, Lumen Works and Silver Ridge Observatory. Select VTOL or runway craft at an airfield near your parked ship. Board, enter pilot seat. Q climbs in VTOL; W accelerates a runway craft to lift speed when aligned with its runway. Runway spawn headings face into the region. Z descends; B brakes. Airborne craft require a suitable landing surface; runway craft require an aligned runway. At orbital altitude, normal eight-dimensional flight resumes. Open Aster region, select an airfield, Fly to airfield, wait for arrival and choose Land here. This is a guarded assisted landing, not a full atmospheric descent model.

Three native-coordinate orbital assemblies (Meridian spindle, Lumen shipyard and Reedwater conservatory) are marked on the chart. Their ring/rib graphs are projected into the current ship frame. Their beacons support navigation, not full structure collision, docking or walkable interiors.

## Presets and Prolog
Balanced, wetland and industrial profiles vary deterministic noise thresholds and building density. Roads and airfields remain functional regardless of terrain. Rebuild only near Aster with the ship landed and rover parked. Rebuilding clears the old regional chart and resets the rover, not the story.

With Node and SWI-Prolog installed:
```
node tools/plan_region.cjs 74021 conservation region-profile.json
```
Goals: conservation, logistics, exploration. SWI-Prolog selects a preset by a rule and varies wetness by seed. The Node adapter bounds execution, validates output and refuses to overwrite an existing file. Import the JSON under World recipe. Offline players can select presets without SWI-Prolog. The planner is an authored rule system, not machine learning; no arbitrary code is imported.

## Implementation boundaries
The new state is opt-in at core level and enabled by default in solo/local main-screen UI. The dedicated server retains its existing authoritative expedition, haven generation and cinematic workflow. It does not yet support the expanded terrain/rover or regional recipes. No server deployment is performed by this change. The current map does not model tidal hydrology, vehicle suspension, aerodynamic dynamics, exact collisions or free-scale global planets. The original journal saves only story facts; full-world persistence remains a completion requirement.

## Acceptance
Run node game/test_region.cjs. Test the regional UI, actual Windows installation, phone controller, manual flying, each airfield, and recipe import with SWI-Prolog. No hardware or browser performance guarantee until tested.
