# Controllers and accessibility

All input is translated into the existing game's logical key actions. A device can be disconnected or disabled without changing the simulation model. Keyboard and mouse remain usable even with an assigned phone or gamepad. Inputs merge as sets; simultaneous opposite directions cancel in the simulation. Only the first browser-visible gamepad (or the explicitly selected browser index) contributes at any time. Device indices can change after unplugging/reconnecting.

## Keyboard / mouse

| Context | Controls |
|---|---|
| Walk | W/A/S/D, E interact |
| Atmospheric pilot | W/S accelerate/decelerate, A/D yaw, Q/Z vertical command, B brake |
| Orbital pilot | W/S speed, A/D yaw, Q/Z pitch, E/R turn along selected hidden axis, B brake |
| Any | M chart, Escape close/cancel/leave station |
| Instruments | Mouse selects contacts/presets, wheel or +/- zoom, Ctrl +/- fast zoom |

## Xbox-style pad / generic joystick

The browser Gamepad API exposes a standardized layout for many Xbox-compatible controllers, and raw indexed axes/buttons for some other devices. Connect via USB/Bluetooth, press a button, then open Preferences → controllers. The live readout identifies devices, axis indices/values and currently pressed button indices. Select device slot or auto. Set axes and invert flags, and set a button index for each action. -1 disables an axis/button. Values are validated (0–127, or -1). Save happens immediately in browser storage. Default mapping assumes standard Gamepad API layout:

| Control | Input action | Walking / piloting |
|---|---|---|
| Left stick or D-pad | WASD | Walk / throttle and yaw |
| RT / LT | Q / Z | Climb/descend; orbital pitch |
| A | interact | Board/use station/disembark |
| B | brake | Brake |
| LB / RB | E / R | Hidden axis positive / negative in orbit (E also interacts on foot) |
| Y | M | Star chart toggle |
| Menu | Escape | Leave station / cancel |
| X | + | Zoom in |
| View | - | Zoom out |

All axes/buttons currently become digital held actions at the configured deadzone/threshold (button analogue value >0.55). This is not full proportional flight-stick control yet; the existing game accepts sets of held keys. This approach keeps previous physics unchanged. For a joystick use the live axis readout to map axes, and pick physical buttons for each action. HOTAS, racing wheels, accessibility switches and unusual HID devices only work insofar as their browser exposes usable axes/buttons. Xbox Game Bar itself is not a controller API; Xbox-compatible pads are the supported intent. There is no direct OS HID/XInput driver in this release.

## Phone

Use Controller page pairing described in README. The phone buttons are multi-touch held inputs; Interact, Chart, Back and Zoom are edge-triggered. Short taps are held for at least ~160 ms so normal polling can detect them. Release all controls button and background/blur clear phone inputs. The game polls the host about 12.5 times per second, and the phone sends snapshots about 13 times per second while paired. Actual rates depend on browser scheduling and network latency. A phone with a stale input snapshot becomes neutral; existing spacecraft momentum may continue because neutral throttle does not brake. Use brake before leaving a moving ship. A phone is a remote input device, not a game-rendering client. For contact selection, advanced settings and menus use a mouse. There is no phone pointer/touchpad emulation yet.

## Next input work

Define action intents independent of legacy keys, continuous analogue axes, per-context remapping and calibration profiles, assign multiple devices to separate player slots, gamepad navigation for all menus, phone analogue sticks/pointer, hybrid network/split-screen play. Preserve input edge/hold semantics and neutralize stale inputs. Never directly allow input devices to edit world state.
