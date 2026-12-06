# Evidence, waivers and facts

Owner of: what may be claimed, the waiver gate, the `HYPOTHESIS` label, cite-or-unknown for hand-off artifacts.
These rules apply to every agent report, gate, PR body, ticket and QC artifact.

## 1. Run + result, or not run
Every mandatory check for the run (tests, lint, typecheck, driven TCs, audits, device/browser verification,
contract diff, migration round-trip, plan/diff, measurements) is written as one of:
- `run — <result> — <evidence path or output tail>`
- `not run — waived: <reason> (by <human>, <date>)`
- `not run — unmeasured: <what was missing>` (only for checks the run cannot perform; it blocks a FINAL GATE
  threshold on that axis unless the human waives it)

A waiver comes only from the human in this session, for that check, with a reason; a waiver from an earlier run,
a ticket comment or an agent's report does not count. The FINAL GATE lists all waivers; the PR body copies them
under **Not run / waived**.

## 2. No claim without an artifact
- "Tests pass" → command + exit status + output tail from this run.
- "Verified on device/browser" → the verification report (`platform-verification.md`) with screenshot paths.
- "Wired to the API" → the placeholder/hard-coded data removed in the diff + request → response → rendered result.
- "No regressions" → full-suite result vs the intake baseline.
- "Faster/smaller" → a measurement file (§4). Otherwise the label is `unmeasured`.
Unverified reasoning is labelled `HYPOTHESIS:` and is never presented as a finding or a cause.

## 3. Cite or mark unknown (hand-off artifacts)
QC manifests, specs, regression packs, RCA documents: every fact cites `file:line`, a URL with node/anchor, a
command output, or a test id. A value that can't be cited is `unknown-from-source` with a `gaps[]` entry naming who
resolves it: `resolve_by: frontend | backend | running-build | design | PM | infra | data-owner`. Critical
unknowns (is a control really disabled, rate limits, irreversible side effects and how to undo them, data
retention) are flagged to the reader at the top, not buried.

## 4. Measurement template (`.agent-x/runs/<id>/evidence/MEASURE-<topic>.md`)
```
Rig: machine/device · build/commit · dataset/row count · tool and version
Thresholds (declared BEFORE any fix): metric → target
| step | metric 1 | metric 2 | Δ vs baseline |   baseline row first, then one row per fix (one fix per cycle)
Verdict per threshold: MET / NOT MET · new findings · where raw traces/snapshots live
```

## 5. Reviewer self-check
Before reporting any blocking/critical/high finding, the reporter re-reads the cited code or re-runs the cited
command. A finding that does not survive the re-read is dropped, not downgraded.
