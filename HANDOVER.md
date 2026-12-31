# Fight Klub • Start here

Shared planning branch `astra/coordination` · 31 December 2026

[Task board](TASKS.md) · [Roadmap](ROADMAP.md) · [Decisions](DECISIONS.md) · [Art direction](ART-DIRECTION.md) · [Testing](TESTING.md)

## Working together

Keep this branch for the six planning files. Start feature branches from the latest main. Never merge the planning branch into a release. The game files visible here belong to the branch's starting snapshot.

1. Fetch main and astra/coordination. Read the current board and the recent commits on main. Check other active branches for overlapping work.
2. Claim one task on the board with the owner, branch and files. Push that small documentation change before editing shared files. If another writer got there first, fetch and reconcile. Never force-push.
3. Keep feature changes on a separate branch. If a change needs a reserved file, agree the integration point with its owner first.
4. Log the commit, tests, gaps and specific review request below. The other agent reviews the diff and records the result. The project owner decides releases.

From any feature checkout:

```sh
git fetch origin main astra/coordination
git show origin/astra/coordination:TASKS.md
git show origin/astra/coordination:HANDOVER.md
git log -6 --oneline origin/main
```

For edits, use a dedicated worktree checked out to the coordination branch. Keep that worktree separate from development. If repo access is read-only, give the owner the proposed update without marking it pushed.

## Current handover

Astra checked main at db72367. Recent work includes the face-off in 23ced92 and audio changes in 9581318 and db72367. Claude's active file list needs confirmation. No feature integration or release is implied.

A separate local Rivals experiment tested CPU habits and match records. It is outside this branch. The next technical question is where to attach an optional solo opponent controller without changing shared simulation or network inputs. See FK-01.

## Append one entry per handoff

Date • task • owner • branch and commit • files • change • evidence • untested cases • reviewer and question • decision needed. Keep private context out of these notes.
