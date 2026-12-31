# Fight Klub • Review checklist

[Start here](HANDOVER.md) · [Task board](TASKS.md)

Use a current feature checkout. Record the base SHA, feature SHA, settings, seeds, platform and failures. Confirm the current README still lists the following tests before running them.

## Simulation and multiplayer

```sh
for suite in defence specials combos chains steal rounds smooth sides ratings online next
do
  node "tools/$suite.mjs" || exit 1
done
```

Read the output as well as the exit code. Rounds reports duration and win rates. For relevant changes, run the plus rules and group checks.

```sh
PLUS=1 node tools/online.mjs
PLUS=1 node tools/smooth.mjs
node tools/many.mjs 4 tag
node tools/many.mjs 4 cup
```

Repeat seeded inputs and compare both peers. Keep presentation timing, wall clocks and unseeded randomness out of shared rules. Check that solo CPU logic cannot take over a human or a network peer.

## Feature checks

| Area | Check |
| --- | --- |
| CPU | Use equal settings and a fixed seed range. Compare both directions of the pairing. Look for passive stalls and repeated forced counters. |
| Sets | Exercise 3–0 and 3–2, a comeback, timeout, quit, rematch, reload and restricted browser storage. No duplicate result from a replay. |
| Presentation | Check impact timing, throw layering, landing, replay skip, reduced motion and return to play. |
| Devices | Record desktop and physical phone results separately. Include touch input, first audio unlock, pause/resume and cold load. |
| Regression | Check solo, training, local versus, group fights and online reconnect according to affected scope. |

A simulated canvas test checks logic only. Record browser, audio, hardware and human playtest results separately. Put findings and remaining gaps in HANDOVER.md.
