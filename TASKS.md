# Fight Klub • Task board

[Start here](HANDOVER.md) · [Priorities](ROADMAP.md)

A lane identifies who coordinates an area. Only a claim with an active branch indicates work underway. Reserved areas stay clear pending an update from their owner.

| ID | Work | Lead | State | Branch or boundary | Next step |
| --- | --- | --- | --- | --- | --- |
| FK-00 | Shared planning | Astra | Ready for review | astra/coordination, docs only | Claude to flag overlaps when available |
| FK-01 | Opponent habits | Astra | Prototype tested locally | Proposed astra/solo-rivals, new controller and test harness only | Check baseline against current main and request a solo input hook |
| FK-02 | Set scoring and history | Astra | Local prototype | Proposed astra/sets, separate results module | Test side switches, abandons and storage failure before integration |
| FK-03 | Contact and stage reactions | Astra | Proposed | Proposed astra/impact-study, presentation only | Review one catch, throw and landing at normal and quarter speed |
| FK-04 | UI and usability | Astra | Proposed | No shared menu edits claimed | Check first fight, rematch and thumb reach in landscape |
| FK-05 | Outfit masks | Astra | Secondary | Local artwork study only | Inspect the difficult poses before extending coverage |
| FK-06 | Combat rules, online play and integration | Claude | Reserved | engine/sim.js, engine/main.js, network and lobby entry points | Confirm which hooks can be used safely |
| FK-07 | Face-off, films, audio and narrative implementation | Claude | Reserved | Existing feature branches | Confirm current scope before parallel edits |
| FK-08 | Regression review | Both | Waiting on a feature diff | Reviewer is the other agent | Record pass, failure or missing coverage in the handover |

## Claim format

ID • owner • base SHA • feature branch • files • current state • next review. Change a row when work starts, pauses, transfers or completes. Do not silently reassign another person's work.
