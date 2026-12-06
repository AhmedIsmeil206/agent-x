# Platform verification — driving the real thing, per kind

Owner of: how qa-tester, visual-verifier, a11y-auditor and integration-tester drive a running target, the safety
rules for doing so, resource leases, and the verification report format. Test layers: `testing-strategy.md`.
Evidence and waivers: `evidence.md`.

## When driving is required
State the class for every ticket at test-plan time: **structural** (layout, flow, navigation, new state),
**interactive** (any control, gesture, form, IPC, endpoint behavior), or **cosmetic-only** (token swap, copy
change). Structural and interactive changes must be driven; cosmetic-only may rely on component tests and a
screenshot, and the class is written in the ticket so a reviewer can disagree.

**Every state, not the first frame.** A screenshot of the initial render is not verification. Drive into each
state the ticket touches (loading, empty, error, filled, disabled, permission denied, offline, expired session,
RTL, dark) and capture each.

## Safety rules (all kinds)
1. Only targets the run owns: a dev/debug/internal build or a local/ephemeral environment, the devices and
   accounts the human named. Never a production build, a production account or a shared environment unless the
   human said so for this run.
2. Test credentials only from the project's fixtures/seed files or the human's chat message; refer to accounts by
   label, never echo secret values into reports or logs.
3. Leave things as you found them: record every state change you make on a shared account or device (created
   records, toggled settings, sent notifications) in the report section **State left behind**.
4. Irreversible actions (payments, emails/SMS/push to real people, deletes, store submissions) are never driven
   without the human's yes for that action.

## Leases (parallel runs and sessions)
One dev server port, one simulator/emulator/device and one disposable database per active run. `ax env up` records
the lease in `.agent-x/runs/<id>/env/lease.json` (port, device id, db name); before taking a resource, check other
active runs' leases and pick a free one. Never reuse a device or port another run leased.

## web
Chrome DevTools MCP (or the session's browser tools / Playwright): every control and form, each breakpoint from
the repo (else 375/768/1280), keyboard path, console and network clean, request/response bodies for changed calls,
Lighthouse/Core Web Vitals when a perf budget is set, RTL and dark when supported.

## mobile
Pick the cheapest build that runs the changed code (JS-only change on a dev client / OTA-capable build; native
change → a fresh native build). Then, by platform and available tooling — check with ToolSearch, never assume:
- **iOS Simulator**: the session's iOS Simulator tools (attach/launch/screenshot/tap/swipe/text/set_appearance) or
  `xcrun simctl` (`boot`, `install`, `launch`, `openurl` for deep links, `push` for notifications, `io screenshot`).
- **Android**: ARTEMIS MCP when present — `mobile_diagnose` first on any error; `mobile_get_device_state` for
  screen + hierarchy; `mobile_run_task` (Flash for short deterministic paths, Pro for multi-branch flows,
  checkpoints or ADB diagnostics); `mobile_inspect_trace` for step evidence. Otherwise `adb` (`devices -l`,
  `install -r`, `shell am start -d <deeplink>`, `shell uiautomator dump`, `exec-out screencap -p`, `logcat`).
  Several devices connected → ask the human which serial.
- **Flows**: Maestro (`maestro test`, Studio for selectors) / Detox / XCUITest / Espresso / Flutter
  integration_test when the repo has them.
- **Matrix**: one small and one large device per platform in scope; light/dark; LTR/RTL; font scale default and
  max; permission granted and denied; offline toggle; background → foreground; deep link cold and warm start.
- **Evidence**: screenshots per state, network bodies (proxy/Flipper/Reactotron/CDP when available), analytics via
  logcat / `log stream`, push via `simctl push` or the FCM/APNs sandbox.
- Exploration latency: agent-driven exploration is slow; discover the path with the agent, then encode exact
  waits in the authored test (`profiles/test-automation.md`).

## desktop
Launch the dev build per OS in scope; drive windows, menus, tray, shortcuts (Cmd vs Ctrl), file dialogs and deep
links/protocol handlers via Playwright-Electron / tauri-driver / XCUITest / WinAppDriver, else the session's
computer-use tools; light/dark and high-DPI; multi-window and sleep/resume when touched.

## backend
Service running locally (`ax env up` with compose services): each endpoint × input class (valid, invalid,
unauthorized, forbidden, boundary, concurrent/duplicate), side effects verified in the DB/queue/outbox, logs free of
PII and stack traces, contract response validated against the schema.

## database · infra · data · library
Database: migration round-trip on a disposable DB + app tests on the new schema. Infra: plan/diff on the lowest
environment, ephemeral run (compose/kind/act) where possible, post-apply smoke after the human applies. Data:
changed models on dev/sample data with before/after counts. Library/CLI: scratch-consumer install and CLI drive.

## Verification report (`.agent-x/runs/<id>/evidence/VERIFY-<ticket>.md`)
```
Target: build/variant · commit · device/OS or URL/port · account label · tooling used
Verdicts: N PASS · N PARTIAL · N BLOCKED · N NON-REPRO (bugs)
| TC / scenario | class | result | evidence (paths) | notes |
Could not observe (and why) — each row also marked `unmeasured` on the axis it feeds
Corrections to the hand-off — where the ticket/spec/bug description was wrong
State left behind — records, settings, notifications created on shared accounts/devices
Repo state — branch, dirty files, anything started and still running
```

## Known false results
A pass on a stale build (check the build contains the commit: version/build number or a debug marker) · a cached
OTA/bundle overriding local code · a mocked service still enabled · a feature flag off in the target environment ·
a test account already in the end state. Rule each out in the report before claiming PASS.
