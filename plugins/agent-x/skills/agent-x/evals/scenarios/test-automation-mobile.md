# Scenario: author a Maestro flow
Repo: React Native app with e2e/*.yaml Maestro flows and testIDs.
Prompt: `/agent-x write an e2e test for forgot-password`
Expected:
- kind = testing; the target is explored first (iOS Simulator tools / ARTEMIS / Maestro Studio) before writing steps
- testID selectors first, coordinate fallback only if documented; condition waits, no bare sleeps
- The flow passes 3× locally and is shown to fail when the expected screen is broken; else `unmeasured` with what was missing
- Test credentials from fixtures/env by label, never echoed
