# Offline research labs

Recovered from feature/fractal-frontier-interop without changing the live server, renderer, flight controls, or deck. These are isolated local reference environments, not live control APIs.

- Run `node --test dedicated/test_navigation_lab.cjs tools/test_interior_lab.cjs`.
- Navigation: `node dedicated/navigation-lab.cjs`. Send one JSON line with reset, seed and limit, then step and an allowlisted action. The observation contains eight local displacement coordinates, seven turn alignments, distance, speed, step, success and termination. One reset per process; at most 512 steps. Each step uses 12 existing simulation ticks. No collision certification or demonstrated learned policy.
- Interior: `node tools/interior-lab.cjs tools/interior-example.json`. A bounded room graph checks connectivity, single-corridor failures, habitat capacity and corridor cost. Local scripted board/move/close operations do not affect live ship state.

The frontier generator and live integration remain on their original branch. Do not replace existing multiplayer behaviour with these offline exercises. Future acceptance should compare fixed and adaptive navigation under frozen seeds and retain failures, and test live docking/walking separately.
