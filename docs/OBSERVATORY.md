# Digital observatory and shared radar — 0.8.0

## Play the small interface first

Start with `START_WINDOWS.bat`, choose Single player, or open `game/PLAY.html` directly. Walk to the courier, board, walk to the pilot station, press E, then hold Q with the VTOL courier until orbital flight. The normal surface, interior, windows, scanner and chart work as before. No extra instruments are shown on the surface.

At an occupied ship station select **Digital viewports**. The normal scene is temporarily replaced by two compact panels. The flight simulation continues, but manual flight inputs are suppressed while the observatory is open. Existing speed and active guidance can continue: this is not a pause menu. Close the observatory or press Escape to return. M opens the existing paused star chart instead. The panel configuration remains available as long as the expedition continues; New expedition clears it. Up to four panels can coexist. Each can be removed and recreated. Every occupied station can open the console; physical window and scanner modes remain available separately.

## Instruments

| Mode | What it means | Useful for |
|---|---|---|
| Local slice | A pair of selected axes, a bounded full 8D range, and a maximum hidden-coordinate distance (contact radius included) | Nearby traffic, monitoring a selected plane |
| Survey grid | A pair of selected axes and a bounded full 8D range, regardless of hidden depth | Broad awareness; projected overlap can be misleading |
| Ray scope | Axis A is the signed forward direction, axis B is the image horizontal direction; the first remaining axis is vertical. Centre-bearing rays must intersect the contact before another contact. | Directional searches and line-of-sight checks |

Each panel has its own axis pair, world/ship-local basis, range, slice width (slice only), and ray sign and zoom (ray only). Changing one does not change the others or the physical vessel. In grid modes the axes are horizontal and vertical. In ray mode the axis semantics are different, as described in the table. For the ray scope, scroll to change zoom; Ctrl-scroll changes two steps. Ray scope uses a marker-based sparse search, not a raster image. The existing optical windows and scanner retain their pixel-ray rendering. Survey mode is an abstract sensor capability with a full-distance cutoff, not a claim that objects are optically visible or physically reachable.

## First discovery

1. At initial orbital position open the digital viewports. The first pane uses e0/e1 and the second e0/e3. The hidden Ana and Kata relays appear in the second plane but not the first local slice.
2. Click a marker, or its named contact button (recommended when markers overlap). The full eight-coordinate contact is logged and a radar mark is created. A hollow outline and diamond identify a marked object.
3. Switch the first pane to Survey grid. Select the same relay again: the radar retains one record with both source descriptions.
4. Close the observatory. The radar is available on the ordinary pilot sidebar. Click the contact there to select it, then Align or Autopilot. Guidance always uses the full original coordinates, not the two plotted coordinates.
5. Add to chart explicitly if you wish to retain the discovery in the session's known atlas. Removing a radar mark does not erase the contact history or known atlas. The global chart remains separate from the live radar.

## Perpendicular preview

Select a contact in orbit and press **Perpendicular preview**. This shows an eight-component unit tangent; in the pilot projection a violet segment depicts its projected direction. It is a read-only preview: it does not change heading, speed or guidance. Let r be the unit displacement to the contact and h the current heading. Project h into the perpendicular hyperplane: t = normalize(h - (h·r)r). If h is parallel to r, choose a least-aligned ship basis vector and project that instead. If the distance is zero, no tangent exists.

Perpendicular alignment alone will not create a stable orbit. The future controller needs a chosen orbital plane, radius, tangential speed, radial feedback, acceleration limits and abort conditions. In 8D a perpendicular hyperplane has seven dimensions, so a policy must choose which tangent to follow. A later side-port tracking controller can independently aim a parcel transfer or tractor beam while the pilot maintains the manoeuvre. No delivery, tractor beam, combat or autonomous circling is implemented here.

## Limitations

Static spherical contact volumes, no sensor occlusion for grid modes, no persistence beyond the expedition, no remote multiplayer integration. The two/four panels are different instruments in the same local process, not independent players. The existing phone/gamepad adapter continues to drive ordinary actions; configuring and selecting the new panels requires mouse/touch or standard browser focus. Full controller-only menus are still pending. Display refresh is throttled by animation frames (every eighth frame for the observatory); actual FPS varies by device.
