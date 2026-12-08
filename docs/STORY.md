# The Two Paths — first story chapter

Start at Aster, read the optional story panel and choose a response. Collapse the panel to explore freely. The journal gives walking, boarding and takeoff hints. Use the existing pilot seat and hold Q to climb in VTOL mode. Mark a story location, use guided flight or manually fly. You must reach the native eight-dimensional coordinate within 0.35 units at a speed no greater than 0.12 to record a visit. The dialogue then becomes available.

Fast travel is fictional story transit: aboard, in orbit, stopped (at most 0.08 units/s), no active route, and the destination must be previously visited and unlocked. It preserves the spatial frame. Manual navigation is always available. No combat.

## Rule architecture
Data-only nodes specify prerequisites (conjunctions of facts), choices and effects. Facts are monotonic within a chapter; choices are mutually exclusive in ordinary play. Arrival is a separately validated event. The first eligible uncompleted node is selected. Visit events are idempotent. Curiosity, caution, sharing and personal motivation are recorded for later authored responses; they are not an emotion model. No arbitrary code executes inside dialogue.

The offline browser interpreter follows Prolog adventure-game techniques: explicit world facts, guarded actions and logical consequences. It does not require SWI-Prolog. The existing dedicated universe.pl remains the actual procedural Prolog generator and induction service. A later integration can expose story rules to Prolog and put shared decisions and events under server authority using stable node/choice IDs and validated observations.

## Persistence
Journal data uses a versioned localStorage key. It does not save flight position, inventory, geometry settings or dedicated worlds. Export journal and copy JSON into a file; Import journal restores it. New expedition resets flight, not the journal; Restart story resets only the journal. Private browsing and file URLs may restrict storage; export before moving installations.

## Expansion and verification
Add nodes with unique IDs, prerequisites and choices. Never make a required conversation depend on an unreachable coordinate. Add secret branches with testable clue predicates, multiple characters with scoped relationship facts, and tutorial hints. For generated havens, scope story facts by seed and stable destination ID. Do not accept client-supplied facts in multiplayer.

Run node game/test_story.cjs. Manual: start solo, choose a response, board and reach orbit, guide to Ana, record transmission, guide to Rift, choose a response, return to Anchorage, fast travel back to Ana. Refresh and verify journal. Confirm the story panel is absent on the dedicated flight page.
