---
name: qc
description: >-
  Produce QC hand-off artifacts from the source, for any kind of project: a regression pack for a set of changes
  (PR, range, release) with a NOT VERIFIED column, and screen/route/endpoint/job manifests where every fact is cited
  or marked unknown with an owner. Read-only except the output files. Trigger on "/agent-x:qc", "regression pack",
  "QC manifest", "test scope for this release", "what should QC test".
---

# agent-x:qc

Rules: `<AGENTX_HOME>/references/evidence.md` §3 (cite or mark unknown) and `<AGENTX_HOME>/references/testing-strategy.md`
(AGENTX_HOME = the agent-x skill folder). Read narrowly (`<AGENTX_HOME>/references/token-economy.md`).

**`/agent-x:qc release <range|PR>` → `.agent-x/qc/regression-<label>.md`**
1. List the changes in the range (commits + `Refs:` keys + files). Map each to the user-facing areas it can
   affect: direct (files changed), shared modules (who imports them — graphify/grep), contracts consumed, config
   and flags. Write **Why these areas and no others**: one line per change → areas.
2. Per area, a table: `ID · scenario · type (Regression / Verify fix / Perf / Migration / Infra smoke) · priority
   (Critical / High / Medium) · ⚠️ NOT VERIFIED · steps · expected`. Expected comes from the spec/design/ticket,
   cited, never from reading what the code does now.
3. ⚠️ NOT VERIFIED = scenarios the engine's own verification did not reach (from run evidence: `unmeasured`
   rows, waived checks, devices/browsers not covered). QC starts there.
4. Header: commit/build under test, environments, test accounts by label, data prerequisites, feature flags,
   known issues not to re-file.

**`/agent-x:qc manifest <screen|route|endpoint|job>` → `.agent-x/qc/manifests/<slug>.manifest.json`**
```
meta: { app_commit, generated_at, source_paths[] }        app_commit must be on the integration branch
entry: how to reach it (route/deep link/menu path/HTTP method+path/CLI/schedule), auth/role required
elements[] | params[]: id, label/name, type, states, validation rules, enabled_when, cite
actions[]: trigger → effect, requests made (method, path, payload shape), navigation, cite
side_effects[]: what changes (data, notifications, emails, billing), irreversible: bool, undo, cite
copy[]: user-visible strings per locale with keys, cite
analytics[]: event name + payload, cite
gaps[]: { field, why, resolve_by: frontend|backend|running-build|design|PM|infra|data-owner }
critical_unknowns[]: disabled-really-disabled, rate limits, irreversible effects, retention — flagged first
```
Every value cites `file:line` (or URL/node/test id); otherwise `unknown-from-source` + a `gaps[]` row. Validate
before writing: JSON parses, every non-gap value has a cite, every irreversible side effect has `undo` or "none".
A batch of manifests shares one `app_commit`.
