# Matched-budget steering transfer

Use the isolated eight-dimensional native navigation lab. A wrapper reverses all seven rotational commands together; the policies cannot read the intervention. This is a synthetic interface fault, not a change to the live multiplayer flight code. All policies have the same ceiling of 256 native actions, with one observation initially and after each action. Each diagnostic action is charged to that ceiling. Episodes end on success, distance cutoff or budget exhaustion. Cost is actual consumed steps, diagnostic actions, process CPU microseconds and elapsed nanoseconds, not equal realised work.

- Reuse: assume the source's normal actuator mapping.
- Recalibrate: execute two opposing diagnostic turns at rest; require agreeing polarity estimates.
- Selective: use the initial task-directed turn as a diagnostic, then apply the inferred mapping if the measurement is consistent with the known rotation model. This is a simple compatibility test, not learned generalisation. It does not handle independent axis reversals or noise.

Frozen evaluation: seeds 100–131, both polarities, all three strategies (192 episodes). The goal controller is common. Negative transfer is defined as reuse failing where recalibration succeeds in the matched cell. A correction step marks first inference of reversed polarity, not necessarily task recovery. Wrong-mapping turns include diagnostic turns before correction. Compare final distances, successes, consumed observations and costs; retain failures. The held-out seeds differ from regression seeds 42, 8, 9; they do not represent held-out dynamics.

Run from repository root: `node --test dedicated/test_transfer_lab.cjs` then `node dedicated/transfer-lab.cjs transfer-results.json` (new output path). CI retains the full JSON as an artifact. No network, live flight, or NSR required. Timing depends on machine and run order. Do not interpret this as proof of neural learning or a general optimum.
