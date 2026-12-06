# Testing strategy — which tests, per kind

Owner of: the test layers each profile `kind` needs, what counts as evidence, flake policy for runs. qa-tester's
test-plan picks from this table; the planner sizes tickets with it; the FINAL GATE checks the required layers ran.
Project tests and frameworks always win; this table says what to cover, not which tool to install.

## Layers by kind
| kind | Required on every ticket | Add when the ticket touches it | Drive (qa-tester execute) |
|---|---|---|---|
| web | unit (logic, mappers) · component test per state (empty/loading/error/filled) | e2e for a changed critical flow · visual baseline with design target · a11y scan | Chrome DevTools MCP: every control, form, breakpoint, console + network clean |
| mobile | unit (view model / hooks / mappers) · component/widget test per screen state | Maestro/Detox/XCUITest/Espresso flow for a changed critical flow · device verification matrix | `platform-verification.md` §mobile |
| desktop | unit (core) · IPC contract tests (both sides) | Playwright-Electron / tauri-driver e2e · packaging smoke | launch dev build, drive changed windows/menus/shortcuts per OS |
| backend | unit (services) · API test per endpoint × input class (valid/invalid/unauthorized/boundary) | contract tests (Pact/schema) · concurrency/idempotency · load script for perf claims | HTTP calls against the running service, side effects checked in the DB/queue |
| database | migration round-trip up/down/up on a disposable DB · constraint tests | backfill dry-run + verification query · `EXPLAIN` for hot queries | run the app's tests on the migrated schema |
| infra | fmt/validate/lint/policy scan · plan/diff review | ephemeral env (compose/kind/act) · post-apply smoke on the lowest env (human applies) | health/probe checks, rollback rehearsal where cheap |
| data | transform unit tests · data-quality tests on outputs | before/after row counts + key metric diff · backfill estimate | run changed models on dev/sample data |
| library | unit · public-API tests from a scratch consumer | API-surface diff vs version bump · cross-platform matrix | pack → install → import/call; CLI with flags, pipes, exit codes |
| testing | the new tests themselves, 3× green, proven able to fail | CI wiring | run against the real target |

## Every kind, every run
- Regression: the full suite (or affected packages) before the FINAL GATE, delta vs the baseline recorded at intake.
- Bugs: a failing-first regression test at the lowest layer that reproduces the root cause.
- Negative paths: one invalid, one boundary, one permission/auth case per input surface.
- Locale/RTL, a11y, dark mode, offline — only where the project supports them (project.md), then they are required.

## Evidence (what "verified" means)
A row is verified only with an artifact: test id + pass output, drive log with screenshot paths, plan/diff file,
query output, or a measurement file. Everything else is `unmeasured` with the reason (no device, no credentials,
no environment). Evidence lives in `.agent-x/runs/<id>/evidence/` and is linked from tickets, never pasted.

## Flake policy
A test that passes and fails on the same code is a bug ticket (severity by the flow it guards). root-cause-analyst
classifies it (timing/wait, data/order, environment, real race in product code). Retries or quarantine only as a
labeled, ticketed, time-boxed measure the human approves.
