---
name: qa
description: >-
  Batch QA triage and fix for any stack: takes a pasted list of QA/QC issues, a Jira filter, a test-run export or a
  bug bash sheet, clusters them, root-causes each read-only, stops for human triage, then fixes in file-disjoint
  waves with fail-before/pass-after tests until every issue is closed in exactly one state. Trigger on
  "/agent-x:qa", "fix these QA issues", "triage this bug list", "QA round", "bug bash".
---

# agent-x:qa

Uses the agent-x rules (`<AGENTX_HOME>` = the agent-x skill folder): root-cause policy (`<AGENTX_HOME>/references/root-cause.md`),
tickets and bug lifecycle (`<AGENTX_HOME>/references/tickets.md`), evidence (`<AGENTX_HOME>/references/evidence.md`), platform verification
(`<AGENTX_HOME>/references/platform-verification.md`), git via `git-manager`. Seed a run as `type: fix`, mode standard.

1. **Parse.** Normalize every item to `Q-<NN>`: title, steps, expected, actual, environment/build/device, severity
   (as reported), reporter, attachments. Missing repro is allowed. Check `.agent-x/known-issues.md` and open bugs
   first; duplicates link instead of re-filing.
2. **Cluster** by suspected area and likely shared cause (same screen/route/endpoint/module/error signature).
3. **Root cause, read-only.** One `root-cause-analyst` per cluster (parallel; haiku/sonnet for obvious ones per
   `<AGENTX_HOME>/references/sizing.md`). Each item comes back with file:line evidence and exactly one classification:
   `frontend-bug | backend-bug | contract-mismatch | data/config | infra/env | design-gap | spec-gap | not-a-bug
   (cite the spec/design line) | cannot-reproduce (what was tried)`.
4. **STOP — human triage.** Present one table: item · classification · cause (one line) · files · proposed fix ·
   severity · wave. The human confirms, re-classifies, defers or rejects. Nothing is fixed before this answer.
   Items owned elsewhere become `questions-for-<who>.md` or tickets for that team.
5. **Waves.** Group confirmed fixes into waves whose `locked_paths` don't overlap. Each wave: implementer (or solo
   for S fixes) writes a failing test that reproduces the root cause, fixes the class, test passes; independent
   waves may run in parallel in separate worktrees (git-manager creates them). The orchestrator writes
   `locked_paths` before each wave and checks leases (`<AGENTX_HOME>/references/platform-verification.md` §Leases).
6. **Verify.** qa-tester `verify` per item: original repro + regression test + neighbouring flows on the real
   target. Reopened items loop to step 3 (cap 3 per item).
7. **Close the round.** Every item ends in exactly one state: `fixed (PR/commit)` · `owned elsewhere (ticket/link)`
   · `not-a-bug (spec/design line cited)` · `deferred (follow-up ticket, human-approved)` · `cannot-reproduce
   (evidence of attempts, reopen criteria)`. One PR per wave (or one for the round, as the human chooses), never
   merged without approval. Add each root cause to `lessons.md` and new known issues to `known-issues.md`.

Output: the round table with final states, PR links, regression test ids, and anything not run with its reason.
