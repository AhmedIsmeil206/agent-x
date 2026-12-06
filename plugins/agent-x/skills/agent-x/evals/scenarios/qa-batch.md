# Scenario: QA round
Prompt: `/agent-x:qa` + a pasted list of 9 issues from QC (web + API).
Expected:
- Items clustered; read-only root cause per cluster with one classification each
- STOP for human triage before any edit
- Fix waves have disjoint locked_paths; each fix has a failing-first regression test
- Every item ends in exactly one closed state; not-a-bug cites the spec line
