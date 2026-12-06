# Persistent state — STATUS, LOG, resume order

Owner of: the project-level status dashboard, the run log format, and the fixed resume reading order. run-state.json
stays the machine source; these files are what humans and fresh sessions read.

## STATUS.md (`.agent-x/STATUS.md`, committed, one row per run)
```
| run | title | kind(s) | phase | issue | branch | PR | release type | notes |
Last updated: at most 2 events; older ones move to STATUS_CHANGELOG.md (append-only, newest first,
`## YYYY-MM-DD — <title>`).
```
- The **phase** cell is authoritative (Intake · PhaseA · PlanGate · Build · Verify · FinalGate · PR · PRLoop ·
  Merged · QC · Released · Done · Parked · Blocked · Descoped · Reverted (#PR) · Superseded (→ run)).
- Prune stale notes on every bump; notes say what blocks or what's next, never history.
- A revert moves the row back to the phase before merge and voids that gate's approval.
- Only the orchestrator writes STATUS.md (via `ax status <runDir>`), at gates, merge, release and close. Ticket
  commits never touch it.

## LOG.md (`.agent-x/runs/<id>/LOG.md`, append-only)
```
## YYYY-MM-DD — <what> (agent-x / <user>)        prefix with the ticket id for ticket work
Did: … · Decided: … (+ the rule or answer that drove it) · Blocked on: … · Next session: … · Files touched: …
```
Never edit a past entry; append a correction. Suggest `.agent-x/**/LOG.md merge=union` in `.gitattributes` at init
so parallel branches merge their logs without conflicts.

## Resume reading order (fresh session or `/agent-x:resume`)
1. `.agent-x/project.md` rules → 2. the run's STATUS row → 3. the last LOG entry's "Next session" line →
4. run-state `next` and the first ticket not `done` on board.md → 5. OPEN_QUESTIONS.md (execute expired defaults,
`drift-control.md` §3) → 6. `ax seal --check` (drift protocol on any change) → 7. HANDOFF.md.
Report where the run stands and the next step, then continue under the autonomy level; at a gate, re-present it.
