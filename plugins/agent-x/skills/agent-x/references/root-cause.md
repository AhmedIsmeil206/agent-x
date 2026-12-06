# Root-cause policy

Applies to every blocking review finding, failing lint/type/test, QA bug, audit finding, integration
regression, reported bug card, and any "it works but I don't know why" moment.

1. No fix before diagnosis. The orchestrator dispatches `root-cause-analyst` first; `implementer` only
   receives a fix spec that names the root cause.
2. Fix the class, not the instance: every occurrence the analyst listed is fixed in the same phase, or
   explicitly deferred with a follow-up (new run or Jira issue) the human approves.
3. Every fix ships with a regression test that failed before the fix.
4. Forbidden as fixes: suppressing an error, `any`/`# type: ignore`/`eslint-disable` to get green, skipping
   or weakening a test, try/catch that swallows, retry-until-pass, hard-coding the observed value, special-
   casing the failing input.
5. Each root cause becomes a line in `.agent-x/lessons.md` (via doc-writer) so the planner avoids it next time.
6. Caps still apply: RCA → fix → verify counts as one back-edge. At the cap, escalate with the analyst's report.

## RCA document (production incidents, rollbacks, escaped bugs → `.agent-x/rca/YYYY-MM-DD-<slug>.md`)
```
Summary · impact (who, how many, how long) · timeline (detected → mitigated → fixed, with times)
Root cause (cited file:line / config / commit) · why it escaped (which gate or test missed it)
Ruled out (hypotheses tested and the evidence that killed each) · fix (PR) · regression test id
Prevention (gate/test/hook/lesson added) · won't do (options rejected and why)
```
Labels: anything unproven is `HYPOTHESIS:`; the document is cite-or-unknown (`evidence.md` §3).

Quick mode exception: a trivial, fully explained failure (a typo, a missing import the error names) may go
straight to implementer, but the implementer must state the cause in one line and grep for siblings.
