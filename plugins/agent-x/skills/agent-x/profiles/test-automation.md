# Profile: test-automation
kind: testing

Use when the task itself is tests: building or extending a suite, e2e/device automation, API/contract tests,
load/performance tests, visual-regression baselines, flaky-test fixes, coverage gaps, regression packs. Covers
Jest/Vitest/pytest/JUnit/XCTest/etc., Playwright/Cypress/WebdriverIO, Maestro/Detox/Appium/Espresso/XCUITest,
Postman/Newman/REST-assured/Pact, k6/Gatling/Locust/JMeter. Project.md overrides any default; the product code's
own profile still decides placement and naming of tests.

## Principles
- **Explore before you author.** Drive the real target first (browser, simulator/device, HTTP, CLI) and record the
  actual states, transitions, selectors and timings. Never write steps from assumptions about how the UI behaves.
  Mobile: ARTEMIS / iOS Simulator tools / `adb` / Maestro Studio per `references/platform-verification.md`.
- **Deliverable is runnable code** in the framework the repo already uses, executed green locally (and red when
  the behavior is broken — prove each new test can fail by mutating the input or the code under test).
- **Locators: dynamic first, coordinates last.** Test ids / accessibility ids / roles + names / text first;
  XPath only when nothing else exists; absolute coordinates only as a documented fallback (try-dynamic →
  catch → coordinate) in frameworks that support both, parameterized relative to the screen where possible.
- **Deterministic waits.** Wait on a condition (element visible, network idle, request finished, animation done),
  never a bare sleep; a fixed sleep is allowed only for a timer the product defines, with the duration named.
- **Isolation.** Each test sets up and cleans its own data (factories, API seeding, test accounts from fixtures);
  no order dependence; no shared mutable state; no production data.
- **Stable assertions** on user-visible behavior and contracts, not implementation details; snapshot/visual
  baselines only with an explicit threshold and a reviewed baseline image.
- **Flake policy.** A flaky test is a bug: root-cause it (timing, data, environment, real race) before any retry;
  retries/quarantine only as a labeled, ticketed, time-boxed measure.
- **Pyramid per kind** from `references/testing-strategy.md`; new e2e tests only for flows lower layers can't cover.

## Commands (defaults if project.md is silent)
From the repo's scripts; else `languages.md` plus: `npx playwright test <spec>` · `npx cypress run --spec` ·
`maestro test <flow.yaml>` · `detox test -c <config>` · `newman run <collection>` · `k6 run <script>`.

## Verification
- New/changed tests pass N=3 consecutive local runs (flake check) and fail when the behavior is broken.
- Each test maps to an AC, inventory item, bug or risk (the TC id in its name or annotation).
- CI wiring: the test runs in the pipeline the repo uses (or the gap is written down as a follow-up).
- Load tests: target, ramp, duration, thresholds (p95/p99, error rate) declared in the script; results attached;
  never run against production or a shared environment without the human's go-ahead.

## Structure checklist
- [ ] Explored the real target before writing; steps match observed behavior
- [ ] Framework, folder and naming match the repo's existing tests
- [ ] Dynamic locators first; coordinate fallback documented
- [ ] Condition-based waits; no unexplained sleeps
- [ ] Self-contained data setup/teardown; no order dependence
- [ ] Each test traced to an AC/bug/risk; proven able to fail
- [ ] 3× green locally; runs in CI
- [ ] Flaky tests root-caused, not retried away
