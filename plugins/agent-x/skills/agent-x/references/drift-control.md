# Drift control — sealed sources of truth

Owner of: Definition of Ready per source, seals, the drift protocol, open questions with defaults and expiry.

## 1. Definition of Ready (checked at intake, before Phase A ends)
Hard fails stop the run; everything else becomes an open question (§3).
| Source | Hard fail | Becomes a question |
|---|---|---|
| Spec / ticket | no testable AC | non-goals, edge cases, worked examples, success metric |
| Design (UI work with a design target) | node/URL doesn't resolve when called live | missing states (empty/error/loading/disabled), missing breakpoints/devices, RTL/dark variants |
| Contract (API, event, schema, IPC) | an endpoint the ACs need has no shape at all (no doc, no example, no running service) | error shapes, pagination, limits, auth scopes, versioning |
| Data / DB | target table/collection unknown | row counts, PII class, retention |
| Infra | target environment/account unknown | quotas, budgets, maintenance windows |
A three-way contract review (product + consumer + provider) is required when the run introduces a new contract that
another team owns; until then the dependent tickets are `blocked`.

## 2. Seals
At intake, `ax seal <runDir> <name> <path-or-url>` records a fingerprint in run-state `seals[]`:
- spec/ticket text → sha256 of the source file or the fetched card description
- Figma → file `lastModified` + node ids used; live URL → captured DOM hash per breakpoint
- contract → sha256 of the OpenAPI/GraphQL/proto/JSON-schema file, or of a saved real response (`contracts/<name>.json`)
- legacy source (migrations) → per-file hashes in MAPPING.md
- schema → sha256 of the schema dump; infra → hash of the plan output
`ax seal --check <runDir>` recomputes every seal; it runs at every gate, on `/agent-x:resume`, and before the PR.

## 3. Open questions — default and expiry
Every question that is not a hard fail is a row in `.agent-x/runs/<id>/OPEN_QUESTIONS.md`:
```
| id | question | for (PM/design/backend/infra/human) | default (what we build if unanswered) | reversal cost (cheap/costly) | expiry (date) | status |
```
- Cheap-to-reverse rows get a 1–3 working-day expiry; the build proceeds on the default and the default is visible
  in the plan, the PR body and the ticket.
- Costly-to-reverse rows (contracts, data, money, auth, irreversible UX) have no default: dependent tickets are
  `blocked` until answered (autonomy never lowers this).
- On resume and at every gate, expired rows are executed: the default becomes a decision (run-state `decisions`,
  with "expired default" as the reason) and the row closes.
- Answers that change a sealed source trigger §4.

## 4. Drift protocol
When `ax seal --check` reports a change, or a human/agent reports the source moved:
1. **Diff** old vs new (text diff, Figma node diff, schema diff, plan diff).
2. **Impact note** (3 lines max): what changed · which tickets/ACs/TCs/files it touches · cost to absorb.
3. **Re-sign-off**: in-scope change → the human approves absorbing it (counts as one human change, cap in
   gates.md); out-of-scope → follow-up run (`Descoped` for that part).
4. **Re-seal** and re-run only the nodes whose inputs changed.
Never silently absorb drift. A contract response that no longer matches its type is never fixed by widening the
type (`any`, optional-everything, `unknown` without narrowing): it is a contract bug for its owner and blocks the
ticket.
